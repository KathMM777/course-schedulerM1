import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Container, Form, Button, Alert, Card } from 'react-bootstrap'

const AUTH_URL = import.meta.env.VITE_AUTH_URL

function RegisterPage() {
    const [userName, setUserName] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        try {
            const res = await fetch(`${AUTH_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userName, password })
            })
            const data = await res.json()
            if (!res.ok) {
                setError(data.error || 'Registration failed')
                return
            }
            navigate('/login')
        } catch {
            setError('Cannot reach the login server. Is auth-server running on port 3001?')
        }
    }

    return (
        <Container className="mt-5" style={{ maxWidth: 420 }}>
            <Card>
                <Card.Body>
                    <h3 className="mb-3">Register</h3>
                    {error && <Alert variant="danger">{error}</Alert>}
                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3" controlId="regUser">
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                value={userName}
                                onChange={e => setUserName(e.target.value)}
                                autoComplete="username"
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3" controlId="regPassword">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                            />
                        </Form.Group>
                        <Button type="submit" className="w-100">Create account</Button>
                    </Form>
                    <p className="mt-3 mb-0 text-center">
                        Already have an account? <Link to="/login">Log in</Link>
                    </p>
                </Card.Body>
            </Card>
        </Container>
    )
}

export default RegisterPage