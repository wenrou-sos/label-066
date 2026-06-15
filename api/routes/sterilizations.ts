import { Router, type Request, type Response } from 'express'
import pool from '../db.js'

const router = Router()

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { animalId, surgeryDate, veterinarian, notes } = req.body

    const [existing] = await pool.execute(
      'SELECT id FROM sterilizations WHERE animal_id = ?',
      [animalId],
    )
    if ((existing as any[]).length) {
      res.status(400).json({ code: -1, message: 'Sterilization record already exists for this animal', data: null })
      return
    }

    const [result] = await pool.execute(
      `INSERT INTO sterilizations (animal_id, surgery_date, veterinarian, notes)
       VALUES (?, ?, ?, ?)`,
      [animalId, surgeryDate, veterinarian || null, notes || null],
    )

    const insertId = (result as any).insertId
    const [rows] = await pool.execute('SELECT * FROM sterilizations WHERE id = ?', [insertId])
    const s = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: s.id,
        animalId: s.animal_id,
        surgeryDate: s.surgery_date,
        veterinarian: s.veterinarian,
        notes: s.notes,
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
    const { surgeryDate, veterinarian, notes } = req.body

    const [existing] = await pool.execute('SELECT id FROM sterilizations WHERE id = ?', [id])
    if (!(existing as any[]).length) {
      res.status(404).json({ code: -1, message: 'Sterilization not found', data: null })
      return
    }

    const fields: string[] = []
    const params: any[] = []

    if (surgeryDate !== undefined) { fields.push('surgery_date = ?'); params.push(surgeryDate) }
    if (veterinarian !== undefined) { fields.push('veterinarian = ?'); params.push(veterinarian) }
    if (notes !== undefined) { fields.push('notes = ?'); params.push(notes) }

    if (fields.length === 0) {
      res.status(400).json({ code: -1, message: 'No fields to update', data: null })
      return
    }

    await pool.execute(
      `UPDATE sterilizations SET ${fields.join(', ')} WHERE id = ?`,
      [...params, id],
    )

    const [rows] = await pool.execute('SELECT * FROM sterilizations WHERE id = ?', [id])
    const s = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: s.id,
        animalId: s.animal_id,
        surgeryDate: s.surgery_date,
        veterinarian: s.veterinarian,
        notes: s.notes,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
