import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Container, Form, Button, Alert, Card } from 'react-bootstrap'
import { saveToken } from '../utils/auth'

const AUTH_URL = import.meta.env.VITE_AUTH_URL

function LoginPage() {
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        try {
            const res = await fetch(`${AUTH_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName, password })
            })
            const data = await res.json()
            if (!res.ok) {
                setError(data.error || 'Login failed')
                return
            }
            saveToken(data.accessToken)
            navigate('/')
        } catch {
            setError('Cannot reach the login server. Is auth-server running on port 3001?')
        }
    }

    return (
        <Container className="mt-5" style={{ maxWidth: 420 }}>
            <Card>
                <Card.Body>
                    <h3 className="mb-3">Log in</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3" controlId="loginUser">
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                value={userName}
                                onChange={e => setUserName(e.target.value)}
                                autoComplete="username"
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="loginPassword">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />
                        </Form.Group>
                        <Button type="submit" className="w-100">Log in</Button>
                    </Form>
                    <p className="mt-3 mb-0 text-center">
                        No account? <Link to="/register">Register</Link>
                    </p>
                </Card.Body>
            </Card>
        </Container>
    )
}

export default LoginPage