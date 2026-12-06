require('dotenv').config()                           // loads server/.env into process.env
const express = require('express')                   // the web framework
const cors = require('cors')                         // controls which sites may call the API
const completionsRouter = require('./routes/completions')  // Import the router for reading and saving course completions.



const app = express()                                // creates the app

app.use(cors({ origin: process.env.CLIENT_ORIGIN })) // only your React app (port 5173) may call this API
app.use(express.json())                              // lets req.body work for JSON requests

app.use('/api/courses', require('./routes/courses')) // sends /api/courses/... requests to routes/courses.js
app.use('/api/completions', completionsRouter)



const http = require('node:http')
const os = require('node:os')

app.post(['/auth/login', '/auth/register'], (req, res) => {
    const body = JSON.stringify(req.body)

    const upstream = http.request({
        socketPath: `${os.homedir()}/course-scheduler-auth.sock`,
        path: req.path.replace('/auth', ''),
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(body)
        }
    }, response => {
        res.status(response.statusCode)
        res.setHeader('Content-Type', 'application/json')
        response.on('error', () => res.destroy())
        response.pipe(res)
    })

    upstream.setTimeout(10000, () => upstream.destroy())

    upstream.on('error', () => {
        if (!res.headersSent) {
            res.status(502).json({
                error: 'Authentication service unavailable'
            })
        } else {
            res.destroy()
        }
    })

    upstream.end(body)
})






app.listen(process.env.PORT, () => {                 // starts the server; this keeps the program running
    console.log(`Server running on http://localhost:${process.env.PORT}`)
})
