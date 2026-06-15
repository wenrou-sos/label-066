import { Router, type Request, type Response } from 'express'
import pool from '../db.js'

const router = Router()

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { animalId, vaccineName, vaccinateDate, nextDueDate, veterinarian, notes } = req.body

    const [result] = await pool.execute(
      `INSERT INTO vaccinations (animal_id, vaccine_name, vaccinate_date, next_due_date, veterinarian, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [animalId, vaccineName, vaccinateDate, nextDueDate, veterinarian || null, notes || null],
    )

    const insertId = (result as any).insertId
    const [rows] = await pool.execute('SELECT * FROM vaccinations WHERE id = ?', [insertId])
    const v = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: v.id,
        animalId: v.animal_id,
        vaccineName: v.vaccine_name,
        vaccinateDate: v.vaccinate_date,
        nextDueDate: v.next_due_date,
        veterinarian: v.veterinarian,
        notes: v.notes,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const { vaccineName, vaccinateDate, nextDueDate, veterinarian, notes } = req.body

    const [existing] = await pool.execute('SELECT id FROM vaccinations WHERE id = ?', [id])
    if (!(existing as any[]).length) {
      res.status(404).json({ code: -1, message: 'Vaccination not found', data: null })
      return
    }

    const fields: string[] = []
    const params: any[] = []

    if (vaccineName !== undefined) { fields.push('vaccine_name = ?'); params.push(vaccineName) }
    if (vaccinateDate !== undefined) { fields.push('vaccinate_date = ?'); params.push(vaccinateDate) }
    if (nextDueDate !== undefined) { fields.push('next_due_date = ?'); params.push(nextDueDate) }
    if (veterinarian !== undefined) { fields.push('veterinarian = ?'); params.push(veterinarian) }
    if (notes !== undefined) { fields.push('notes = ?'); params.push(notes) }

    if (fields.length === 0) {
      res.status(400).json({ code: -1, message: 'No fields to update', data: null })
      return
    }

    await pool.execute(
      `UPDATE vaccinations SET ${fields.join(', ')} WHERE id = ?`,
      [...params, id],
    )

    const [rows] = await pool.execute('SELECT * FROM vaccinations WHERE id = ?', [id])
    const v = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: v.id,
        animalId: v.animal_id,
        vaccineName: v.vaccine_name,
        vaccinateDate: v.vaccinate_date,
        nextDueDate: v.next_due_date,
        veterinarian: v.veterinarian,
        notes: v.notes,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.get('/reminders', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.execute(
      `SELECT v.*, a.name as animal_name, a.species as animal_species
       FROM vaccinations v
       JOIN animals a ON v.animal_id = a.id
       WHERE v.next_due_date <= DATE_ADD(NOW(), INTERVAL 14 DAY)
       ORDER BY v.next_due_date ASC`,
    )

    const list = (rows as any[]).map(v => ({
      id: v.id,
      animalId: v.animal_id,
      vaccineName: v.vaccine_name,
      vaccinateDate: v.vaccinate_date,
      nextDueDate: v.next_due_date,
      veterinarian: v.veterinarian,
      notes: v.notes,
      animalName: v.animal_name,
      animalSpecies: v.animal_species,
    }))

    res.json({ code: 0, message: 'success', data: list })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
