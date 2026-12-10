import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/auth'); };

  const linkClass = ({ isActive }) =>
    `px-4 py-2 text-sm font-semibold transition ${
      isActive ? 'text-secondary border-b-2 border-secondary' : 'text-white hover:text-secondary'
    }`;

  return (
    <header className="bg-brand-600 text-white sticky top-0 z-50 shadow-md">
      <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex flex-col leading-none">
          <span className="text-xl font-black tracking-wider text-secondary">SHOPFLOW</span>
          <span className="text-[10px] tracking-widest uppercase text-slate-300">E-Commerce</span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/" className={linkClass}>Accueil</NavLink>
          <NavLink to="/catalogue" className={linkClass}>Catalogue</NavLink>
          {isAdmin && (
            <>
              <NavLink to="/admin/produits" className={linkClass}>Gérer</NavLink>
              <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-sm font-medium">{user.prenom}</span>
              <button onClick={handleLogout} className="text-sm font-bold text-secondary hover:text-white transition">
                Déconnexion
              </button>
            </>
          ) : (
            <Link to="/auth" className="bg-accent text-white px-4 py-2 rounded text-sm font-bold hover:bg-red-700 transition">
              Connexion
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}