import { Router, type Request, type Response } from 'express'
import pool from '../db.js'

const router = Router()

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      res.status(400).json({ code: -1, message: 'Username and password are required', data: null })
      return
    }

    const [rows] = await pool.execute(
      'SELECT id, username, display_name, role FROM users WHERE username = ? AND password = ?',
      [username, password],
    )

    const user = (rows as any[])[0]
    if (!user) {
      res.status(401).json({ code: -1, message: 'Invalid username or password', data: null })
      return
    }

    res.json({
      code: 0,
      message: 'success',
      data: {
        id: user.id,
        username: user.username,
        displayName: user.display_name,
        role: user.role,
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: -1, message: 'Server error', data: null })
  }
})

export default router
