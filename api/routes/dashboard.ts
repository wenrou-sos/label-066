import { Router, type Request, type Response } from 'express'
import pool from '../db.js'

const router = Router()

router.get('/stats', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [shelteredResult] = await pool.execute(
      "SELECT COUNT(*) as count FROM animals WHERE status = 'sheltered'",
    )
    const totalSheltered = (shelteredResult as any[])[0].count

    const [adoptedResult] = await pool.execute(
      "SELECT COUNT(*) as count FROM animals WHERE status = 'adopted' AND updated_at >= DATE_FORMAT(NOW(), '%Y-%m-01')",
    )
    const monthlyAdopted = (adoptedResult as any[])[0].count

    const [pendingResult] = await pool.execute(
      "SELECT COUNT(*) as count FROM adoption_applications WHERE status = 'pending'",
    )
    const pendingApplications = (pendingResult as any[])[0].count

    const [overdueResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM animals WHERE is_overdue = TRUE AND status = \'sheltered\'',
    )
    const overdueAnimals = (overdueResult as any[])[0].count

    const [vaccinationResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM vaccinations WHERE next_due_date <= DATE_ADD(NOW(), INTERVAL 14 DAY)',
    )
    const upcomingVaccinations = (vaccinationResult as any[])[0].count

    res.json({
      code: 0,
      message: 'success',
      data: {
        totalSheltered,
        monthlyAdopted,
        pendingApplications,
        overdueAnimals,
        upcomingVaccinations,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
