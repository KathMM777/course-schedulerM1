const express = require('express')
const router = express.Router()
const pool = require('../util/database')
const { getCoursesWithPrereqs } = require('../util/courseData')
const validateCourse = require('../util/validateCourse')
const authenticateToken = require('../util/authenticateToken')

router.get('/', async (req, res) => {
    try {
        const courses = await getCoursesWithPrereqs(pool)
        res.json(courses)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.get('/:id', async (req, res) => {
    try {
        const course = await getCoursesWithPrereqs(pool, req.params.id)

        if (!course) {
            return res.status(404).json({ error: 'Course not found' })
        }

        res.json(course)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.post('/', authenticateToken, async (req, res) => {
    const error = validateCourse(req.body)

    if (error) {
        return res.status(400).json({ error })
    }

    const {
        number,
        title,
        credits,
        description,
        prerequisites = []
    } = req.body

    try {
        const [result] = await pool.query(
            'INSERT INTO courses (number, title, credits, description) VALUES (?, ?, ?, ?)',
            [number, title, credits, description]
        )

        const newId = result.insertId

        if (prerequisites.length > 0) {
            const rows = prerequisites.map(prereqId => [newId, prereqId])

            await pool.query(
                'INSERT INTO prerequisites (course_id, prereq_id) VALUES ?',
                [rows]
            )
        }

        const created = await getCoursesWithPrereqs(pool, newId)
        res.status(201).json(created)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.put('/:id', authenticateToken, async (req, res) => {
    const error = validateCourse(req.body)

    if (error) {
        return res.status(400).json({ error })
    }

    const {
        number,
        title,
        credits,
        description,
        prerequisites = []
    } = req.body

    const id = req.params.id

    try {
        const [result] = await pool.query(
            'UPDATE courses SET number = ?, title = ?, credits = ?, description = ? WHERE id = ?',
            [number, title, credits, description, id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Course not found' })
        }

        await pool.query(
            'DELETE FROM prerequisites WHERE course_id = ?',
            [id]
        )

        if (prerequisites.length > 0) {
            const rows = prerequisites.map(prereqId => [id, prereqId])

            await pool.query(
                'INSERT INTO prerequisites (course_id, prereq_id) VALUES ?',
                [rows]
            )
        }

        const updated = await getCoursesWithPrereqs(pool, id)
        res.json(updated)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const course = await getCoursesWithPrereqs(pool, req.params.id)

        if (!course) {
            return res.status(404).json({ error: 'Course not found' })
        }

        await pool.query(
            'DELETE FROM courses WHERE id = ?',
            [req.params.id]
        )

        res.json(course)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

module.exports = router