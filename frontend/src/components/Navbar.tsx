import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, LogOut, ShieldCheck, Calendar, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-slate-900 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-slate-900">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 shadow-md shadow-orange-500/20">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight">EventHub</span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-slate-100/80 p-1">
          <NavLink to="/" end className={navLinkClass}>
            <Calendar className="h-4 w-4" />
            <span>Explore</span>
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass}>
            <BookmarkCheck className="h-4 w-4" />
            <span>My Tickets</span>
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              <span>Manage</span>
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2.5 sm:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-left leading-tight">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {user.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
