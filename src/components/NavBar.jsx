import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { getToken, clearToken, getUserName } from '../utils/auth'

function NavBar() {
    const navigate = useNavigate()
    useLocation()

    const isLoggedIn = !!getToken()
    const userName = getUserName()

    function handleLogout() {
        clearToken()
        navigate('/login')
    }

    return (<nav className="navbar navbar-expand navbar-dark bg-dark px-3">
        <span className="navbar-brand">Aurora CS Course Scheduler</span>
        <div className="navbar-nav ms-auto">
            <NavLink className="nav-link" to="/" end>Home</NavLink>
            <NavLink className="nav-link" to="/about" end>About</NavLink>

            {isLoggedIn && userName && (
                <span className="navbar-text mx-2">Hi, {userName}</span>
            )}

            {isLoggedIn
                ? <button className="nav-link btn btn-link" onClick={handleLogout}>Logout</button>
                : <NavLink className="nav-link" to="/login" end>Login</NavLink>}
            <NavLink className="nav-link" to="/register" end>Register</NavLink>

        </div>
    </nav>
    )
}

export default NavBar