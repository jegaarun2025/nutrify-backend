import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <span className="brand">Nutrify</span>
      <nav>
        {user ? (
          <>
            <NavLink to="/foods">Foods</NavLink>
            <NavLink to="/diary">My diary</NavLink>
            {user.role === "admin" && (
              <>
                <NavLink to="/add-food">Add food</NavLink>
                <NavLink to="/users">Users</NavLink>
              </>
            )}
            <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
