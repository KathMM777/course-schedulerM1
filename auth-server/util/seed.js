require('dotenv').config()

const bcrypt = require('bcrypt')
const pool = require('./database')

async function seed() {
    try {
        const users = []

        for (const username of ['student1', 'student2', 'student3']) {
            const hash = await bcrypt.hash('password123', 10)
            users.push([username, hash])
        }

        for (const [username, hash] of users) {
            await pool.query(
                `INSERT INTO users (username, password_hash)
                 SELECT ?, ?
                 WHERE NOT EXISTS (
                     SELECT 1 FROM users WHERE username = ?
                 )`,
                [username, hash, username]
            )
        }

        console.log('Seed complete. Existing users were preserved.')
    } catch (err) {
        console.error('Seed failed:', err.message)
        process.exitCode = 1
    } finally {
        await pool.end()
    }
}

seed()