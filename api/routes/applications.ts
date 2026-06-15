import { Router, type Request, type Response } from 'express'
import pool from '../db.js'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, animalId } = req.query

    const conditions: string[] = []
    const params: any[] = []

    if (status) { conditions.push('app.status = ?'); params.push(status) }
    if (animalId) { conditions.push('app.animal_id = ?'); params.push(animalId) }

    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''

    const [rows] = await pool.execute(
      `SELECT app.*, a.name as animal_name, a.species as animal_species, a.breed as animal_breed
       FROM adoption_applications app
       LEFT JOIN animals a ON app.animal_id = a.id
       ${whereClause}
       ORDER BY app.created_at DESC`,
      params,
    )

    const list = (rows as any[]).map(app => ({
      id: app.id,
      animalId: app.animal_id,
      applicantName: app.applicant_name,
      applicantPhone: app.applicant_phone,
      applicantEmail: app.applicant_email,
      housingType: app.housing_type,
      hasBalcony: !!app.has_balcony,
      balconySealed: !!app.balcony_sealed,
      petExperience: app.pet_experience,
      familyOpinion: app.family_opinion,
      status: app.status,
      reviewNote: app.review_note,
      pickupDate: app.pickup_date,
      followUpDate: app.follow_up_date,
      createdAt: app.created_at,
      updatedAt: app.updated_at,
      animal: app.animal_name ? {
        id: app.animal_id,
        name: app.animal_name,
        species: app.animal_species,
        breed: app.animal_breed,
      } : null,
    }))

    res.json({ code: 0, message: 'success', data: list })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      animalId, applicantName, applicantPhone, applicantEmail,
      housingType, hasBalcony, balconySealed, petExperience, familyOpinion,
    } = req.body

    const [result] = await pool.execute(
      `INSERT INTO adoption_applications
       (animal_id, applicant_name, applicant_phone, applicant_email, housing_type, has_balcony, balcony_sealed, pet_experience, family_opinion)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [animalId, applicantName, applicantPhone, applicantEmail || null, housingType, hasBalcony ? 1 : 0, balconySealed ? 1 : 0, petExperience || null, familyOpinion || null],
    )

    const insertId = (result as any).insertId
    const [rows] = await pool.execute('SELECT * FROM adoption_applications WHERE id = ?', [insertId])
    const app = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: app.id,
        animalId: app.animal_id,
        applicantName: app.applicant_name,
        applicantPhone: app.applicant_phone,
        applicantEmail: app.applicant_email,
        housingType: app.housing_type,
        hasBalcony: !!app.has_balcony,
        balconySealed: !!app.balcony_sealed,
        petExperience: app.pet_experience,
        familyOpinion: app.family_opinion,
        status: app.status,
        reviewNote: app.review_note,
        pickupDate: app.pickup_date,
        followUpDate: app.follow_up_date,
        createdAt: app.created_at,
        updatedAt: app.updated_at,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.put('/:id/review', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { status, reviewNote, pickupDate } = req.body

    const [existing] = await pool.execute('SELECT * FROM adoption_applications WHERE id = ?', [id])
    const app = (existing as any[])[0]
    if (!app) {
      res.status(404).json({ code: -1, message: 'Application not found', data: null })
      return
    }

    const fields: string[] = ['status = ?']
    const params: any[] = [status]

    if (reviewNote !== undefined) { fields.push('review_note = ?'); params.push(reviewNote) }

    if (status === 'approved') {
      if (pickupDate) {
        fields.push('pickup_date = ?')
        params.push(pickupDate)
        fields.push('follow_up_date = DATE_ADD(?, INTERVAL 30 DAY)')
        params.push(pickupDate)
      }
    }

    await pool.execute(
      `UPDATE adoption_applications SET ${fields.join(', ')} WHERE id = ?`,
      [...params, id],
    )

    if (status === 'approved') {
      await pool.execute(
        "UPDATE animals SET status = 'adopted' WHERE id = ?",
        [app.animal_id],
      )
    }

    const [rows] = await pool.execute('SELECT * FROM adoption_applications WHERE id = ?', [id])
    const updated = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: updated.id,
        animalId: updated.animal_id,
        applicantName: updated.applicant_name,
        applicantPhone: updated.applicant_phone,
        applicantEmail: updated.applicant_email,
        housingType: updated.housing_type,
        hasBalcony: !!updated.has_balcony,
        balconySealed: !!updated.balcony_sealed,
        petExperience: updated.pet_experience,
        familyOpinion: updated.family_opinion,
        status: updated.status,
        reviewNote: updated.review_note,
        pickupDate: updated.pickup_date,
        followUpDate: updated.follow_up_date,
        createdAt: updated.created_at,
        updatedAt: updated.updated_at,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.post('/:id/visit', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { followUpDate } = req.body

    const [existing] = await pool.execute('SELECT * FROM adoption_applications WHERE id = ?', [id])
    if (!(existing as any[]).length) {
      res.status(404).json({ code: -1, message: 'Application not found', data: null })
      return
    }

    await pool.execute(
      'UPDATE adoption_applications SET follow_up_date = ? WHERE id = ?',
      [followUpDate, id],
    )

    const [rows] = await pool.execute('SELECT * FROM adoption_applications WHERE id = ?', [id])
    const updated = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: updated.id,
        animalId: updated.animal_id,
        followUpDate: updated.follow_up_date,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
