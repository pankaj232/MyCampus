import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-primary-600' : 'text-gray-600 hover:text-primary-600'
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
            MC
          </div>
          <span className="text-lg font-bold text-gray-900">MyCampus</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <NavLink to="/events" className={linkClass}>Events</NavLink>
          <NavLink to="/campaigns" className={linkClass}>Funding</NavLink>
          {user && (
            <>
              <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
              {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link to="/profile" className="hidden text-sm font-medium text-gray-600 hover:text-primary-600 sm:block">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-xs sm:text-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-xs sm:text-sm">Login</Link>
              <Link to="/register" className="btn-primary text-xs sm:text-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
