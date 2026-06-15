import { Router, type Request, type Response } from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import pool from '../db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads/animals'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) {
      cb(null, true)
    } else {
      cb(new Error('Only JPG/PNG/WebP images are allowed'))
    }
  },
})

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      species, breed, ageGroup, gender, size,
      healthStatus, status, isOverdue, keyword,
      page = '1', pageSize = '10',
    } = req.query

    const conditions: string[] = []
    const params: any[] = []

    if (species) { conditions.push('a.species = ?'); params.push(species) }
    if (breed) { conditions.push('a.breed LIKE ?'); params.push(`%${breed}%`) }
    if (ageGroup) { conditions.push('a.age_group = ?'); params.push(ageGroup) }
    if (gender) { conditions.push('a.gender = ?'); params.push(gender) }
    if (size) { conditions.push('a.size = ?'); params.push(size) }
    if (healthStatus) { conditions.push('a.health_status = ?'); params.push(healthStatus) }
    if (status) { conditions.push('a.status = ?'); params.push(status) }
    if (isOverdue !== undefined) { conditions.push('a.is_overdue = ?'); params.push(isOverdue === 'true' ? 1 : 0) }
    if (keyword) {
      conditions.push('(a.name LIKE ? OR a.breed LIKE ? OR a.found_location LIKE ?)')
      const kw = `%${keyword}%`
      params.push(kw, kw, kw)
    }

    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''

    const pageNum = Math.max(1, Number(page))
    const pageSizeNum = Math.max(1, Math.min(100, Number(pageSize)))
    const offset = (pageNum - 1) * pageSizeNum

    const countResult = await pool.execute(
      `SELECT COUNT(*) as total FROM animals a ${whereClause}`,
      params,
    )
    const total = (countResult[0] as any)[0].total

    const [rows] = await pool.execute(
      `SELECT a.* FROM animals a ${whereClause} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
      [...params, String(pageSizeNum), String(offset)],
    )

    const animals = rows as any[]

    if (animals.length > 0) {
      const animalIds = animals.map(a => a.id)
      const placeholders = animalIds.map(() => '?').join(',')
      const [photoRows] = await pool.execute(
        `SELECT * FROM animal_photos WHERE animal_id IN (${placeholders}) ORDER BY is_main DESC, created_at ASC`,
        animalIds,
      )
      const photoMap = new Map<number, any[]>()
      for (const p of photoRows as any[]) {
        if (!photoMap.has(p.animal_id)) photoMap.set(p.animal_id, [])
        photoMap.get(p.animal_id)!.push({
          id: p.id,
          animalId: p.animal_id,
          url: p.url,
          isMain: !!p.is_main,
        })
      }
      for (const a of animals) {
        (a as any).photos = photoMap.get(a.id) || []
      }
    }

    const list = animals.map(a => ({
      id: a.id,
      name: a.name,
      species: a.species,
      breed: a.breed,
      ageGroup: a.age_group,
      gender: a.gender,
      healthStatus: a.health_status,
      size: a.size,
      foundLocation: a.found_location,
      foundDate: a.found_date,
      description: a.description,
      status: a.status,
      intakeDate: a.intake_date,
      isOverdue: !!a.is_overdue,
      photos: a.photos || [],
      createdAt: a.created_at,
      updatedAt: a.updated_at,
    }))

    res.json({ code: 0, message: 'success', data: { list, total, page: pageNum, pageSize: pageSizeNum } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name, species, breed, ageGroup, gender,
      healthStatus, size, foundLocation, foundDate,
      description, status, intakeDate,
    } = req.body

    const [result] = await pool.execute(
      `INSERT INTO animals (name, species, breed, age_group, gender, health_status, size, found_location, found_date, description, status, intake_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, species, breed, ageGroup, gender, healthStatus || 'healthy', size || 'medium', foundLocation, foundDate, description || null, status || 'sheltered', intakeDate || null],
    )

    const insertId = (result as any).insertId
    const [rows] = await pool.execute('SELECT * FROM animals WHERE id = ?', [insertId])
    const animal = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: animal.id,
        name: animal.name,
        species: animal.species,
        breed: animal.breed,
        ageGroup: animal.age_group,
        gender: animal.gender,
        healthStatus: animal.health_status,
        size: animal.size,
        foundLocation: animal.found_location,
        foundDate: animal.found_date,
        description: animal.description,
        status: animal.status,
        intakeDate: animal.intake_date,
        isOverdue: !!animal.is_overdue,
        photos: [],
        vaccinations: [],
        sterilization: null,
        createdAt: animal.created_at,
        updatedAt: animal.updated_at,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.get('/overdue', async (_req: Request, res: Response): Promise<void> => {
  try {
    await pool.execute(
      `UPDATE animals SET is_overdue = TRUE WHERE status = 'sheltered' AND intake_date < DATE_SUB(NOW(), INTERVAL 30 DAY) AND is_overdue = FALSE`,
    )

    const [rows] = await pool.execute(
      `SELECT * FROM animals WHERE status = 'sheltered' AND is_overdue = TRUE ORDER BY intake_date ASC`,
    )

    const animals = (rows as any[]).map(a => ({
      id: a.id,
      name: a.name,
      species: a.species,
      breed: a.breed,
      ageGroup: a.age_group,
      gender: a.gender,
      healthStatus: a.health_status,
      size: a.size,
      foundLocation: a.found_location,
      foundDate: a.found_date,
      description: a.description,
      status: a.status,
      intakeDate: a.intake_date,
      isOverdue: !!a.is_overdue,
      createdAt: a.created_at,
      updatedAt: a.updated_at,
    }))

    res.json({ code: 0, message: 'success', data: animals })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params

    const [rows] = await pool.execute('SELECT * FROM animals WHERE id = ?', [id])
    const animal = (rows as any[])[0]
    if (!animal) {
      res.status(404).json({ code: -1, message: 'Animal not found', data: null })
      return
    }

    const [photoRows] = await pool.execute(
      'SELECT * FROM animal_photos WHERE animal_id = ? ORDER BY is_main DESC, created_at ASC',
      [id],
    )
    const photos = (photoRows as any[]).map(p => ({
      id: p.id,
      animalId: p.animal_id,
      url: p.url,
      isMain: !!p.is_main,
    }))

    const [vaccRows] = await pool.execute(
      'SELECT * FROM vaccinations WHERE animal_id = ? ORDER BY vaccinate_date DESC',
      [id],
    )
    const vaccinations = (vaccRows as any[]).map(v => ({
      id: v.id,
      animalId: v.animal_id,
      vaccineName: v.vaccine_name,
      vaccinateDate: v.vaccinate_date,
      nextDueDate: v.next_due_date,
      veterinarian: v.veterinarian,
      notes: v.notes,
    }))

    const [sterRows] = await pool.execute(
      'SELECT * FROM sterilizations WHERE animal_id = ?',
      [id],
    )
    const sterRow = (sterRows as any[])[0]
    const sterilization = sterRow ? {
      id: sterRow.id,
      animalId: sterRow.animal_id,
      surgeryDate: sterRow.surgery_date,
      veterinarian: sterRow.veterinarian,
      notes: sterRow.notes,
    } : null

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: animal.id,
        name: animal.name,
        species: animal.species,
        breed: animal.breed,
        ageGroup: animal.age_group,
        gender: animal.gender,
        healthStatus: animal.health_status,
        size: animal.size,
        foundLocation: animal.found_location,
        foundDate: animal.found_date,
        description: animal.description,
        status: animal.status,
        intakeDate: animal.intake_date,
        isOverdue: !!animal.is_overdue,
        photos,
        vaccinations,
        sterilization,
        createdAt: animal.created_at,
        updatedAt: animal.updated_at,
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
    const {
      name, species, breed, ageGroup, gender,
      healthStatus, size, foundLocation, foundDate,
      description, status, intakeDate, isOverdue,
    } = req.body

    const [existing] = await pool.execute('SELECT id FROM animals WHERE id = ?', [id])
    if (!(existing as any[]).length) {
      res.status(404).json({ code: -1, message: 'Animal not found', data: null })
      return
    }

    const fields: string[] = []
    const params: any[] = []

    if (name !== undefined) { fields.push('name = ?'); params.push(name) }
    if (species !== undefined) { fields.push('species = ?'); params.push(species) }
    if (breed !== undefined) { fields.push('breed = ?'); params.push(breed) }
    if (ageGroup !== undefined) { fields.push('age_group = ?'); params.push(ageGroup) }
    if (gender !== undefined) { fields.push('gender = ?'); params.push(gender) }
    if (healthStatus !== undefined) { fields.push('health_status = ?'); params.push(healthStatus) }
    if (size !== undefined) { fields.push('size = ?'); params.push(size) }
    if (foundLocation !== undefined) { fields.push('found_location = ?'); params.push(foundLocation) }
    if (foundDate !== undefined) { fields.push('found_date = ?'); params.push(foundDate) }
    if (description !== undefined) { fields.push('description = ?'); params.push(description) }
    if (status !== undefined) { fields.push('status = ?'); params.push(status) }
    if (intakeDate !== undefined) { fields.push('intake_date = ?'); params.push(intakeDate) }
    if (isOverdue !== undefined) { fields.push('is_overdue = ?'); params.push(isOverdue ? 1 : 0) }

    if (fields.length === 0) {
      res.status(400).json({ code: -1, message: 'No fields to update', data: null })
      return
    }

    await pool.execute(
      `UPDATE animals SET ${fields.join(', ')} WHERE id = ?`,
      [...params, id],
    )

    const [rows] = await pool.execute('SELECT * FROM animals WHERE id = ?', [id])
    const animal = (rows as any[])[0]

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: animal.id,
        name: animal.name,
        species: animal.species,
        breed: animal.breed,
        ageGroup: animal.age_group,
        gender: animal.gender,
        healthStatus: animal.health_status,
        size: animal.size,
        foundLocation: animal.found_location,
        foundDate: animal.found_date,
        description: animal.description,
        status: animal.status,
        intakeDate: animal.intake_date,
        isOverdue: !!animal.is_overdue,
        createdAt: animal.created_at,
        updatedAt: animal.updated_at,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.post('/:id/photos', upload.single('photo'), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params
    const file = req.file

    if (!file) {
      res.status(400).json({ code: -1, message: 'No file uploaded', data: null })
      return
    }

    const [existing] = await pool.execute('SELECT id FROM animals WHERE id = ?', [id])
    if (!(existing as any[]).length) {
      res.status(404).json({ code: -1, message: 'Animal not found', data: null })
      return
    }

    const url = `/uploads/animals/${file.filename}`
    const isMain = req.body.isMain === 'true' || req.body.isMain === true

    if (isMain) {
      await pool.execute('UPDATE animal_photos SET is_main = FALSE WHERE animal_id = ?', [id])
    }

    const [photoCount] = await pool.execute('SELECT COUNT(*) as cnt FROM animal_photos WHERE animal_id = ?', [id])
    const shouldSetMain = (photoCount as any[])[0].cnt === 0

    const [result] = await pool.execute(
      'INSERT INTO animal_photos (animal_id, url, is_main) VALUES (?, ?, ?)',
      [id, url, isMain || shouldSetMain],
    )

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: (result as any).insertId,
        animalId: Number(id),
        url,
        isMain: isMain || shouldSetMain,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

router.delete('/:id/photos/:photoId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id, photoId } = req.params

    const [rows] = await pool.execute(
      'SELECT * FROM animal_photos WHERE id = ? AND animal_id = ?',
      [photoId, id],
    )
    const photo = (rows as any[])[0]
    if (!photo) {
      res.status(404).json({ code: -1, message: 'Photo not found', data: null })
      return
    }

    await pool.execute('DELETE FROM animal_photos WHERE id = ?', [photoId])

    res.json({ code: 0, message: 'success', data: null })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
