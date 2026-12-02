const express = require('express')
const pool = require('../util/database')
const { getCoursesWithPrereqs, replaceCompletions } = require('../util/courseData')
const authenticateToken = require('../util/authenticateToken')

const router = express.Router()

// Check that every completed course exists and that all its prerequisites are included.
const isValidCompletionSet = (courses, completed) => {
    return completed.every(id => {
        const course = courses.find(c => c.id === id)
        return course && course.prerequisites.every(p => completed.includes(p))
    })
}

// GET /api/completions: return the saved course IDs for the logged-in user.
router.get('/', authenticateToken, async (req, res) => {
    const userId = req.user.id

    try {
        const [rows] = await pool.query(
            'SELECT course_id FROM completions WHERE user_id = ? ORDER BY course_id',
            [userId]
        )

        res.json(rows.map(row => row.course_id))
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

// PUT /api/completions: replace the saved list after checking prerequisites.
router.put('/', authenticateToken, async (req, res) => {
    const userId = req.user.id
    const completed = req.body

    // The request body must be an array of unique integer course IDs.
    if (
        !Array.isArray(completed) ||
        !completed.every(id => Number.isInteger(id)) ||
        new Set(completed).size !== completed.length
    ) {
        return res.status(400).json({
            error: 'Send an array of unique integer course IDs.'
        })
    }

    try {
        const courses = await getCoursesWithPrereqs(pool)

        // Reject invalid lists before changing anything in the database.
        if (!isValidCompletionSet(courses, completed)) {
            return res.status(400).json({
                error: 'Every completed course must exist and have all its prerequisites completed.'
            })
        }

        // Save the validated list for the logged-in user.
        const sortedIds = [...completed].sort((a, b) => a - b)
        await replaceCompletions(pool, userId, sortedIds)

        res.json(sortedIds)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
})

module.exports = router