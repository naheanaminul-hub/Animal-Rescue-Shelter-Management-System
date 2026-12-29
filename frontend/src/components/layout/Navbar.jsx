import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ambulance, Building2, HeartHandshake, LayoutDashboard, LogOut, Menu, PawPrint, Plus, ShieldCheck, Stethoscope, Store, User, X } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingClaimsCount, setPendingClaimsCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setPendingClaimsCount(0);
      return;
    }

    let isMounted = true;
    api
      .get('/claims', { params: { scope: 'received', status: 'pending' } })
      .then((res) => {
        if (isMounted) {
          setPendingClaimsCount(res.data?.data?.summary?.received?.pending || 0);
        }
      })
      .catch(() => {
        if (isMounted) setPendingClaimsCount(0);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, user?.id]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-primary-50 text-primary-700'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
            <PawPrint className="h-5 w-5" />
          </span>
          <span className="tracking-tight">
            PawRescue <span className="text-primary-600">BD</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/lost-found" className={navLinkClass}>
            Lost &amp; Found
          </NavLink>
          <NavLink to="/adoptions" className={navLinkClass}>
            <HeartHandshake className="h-4 w-4" />
            <span>Adopt</span>
          </NavLink>
          <NavLink to="/marketplace" className={navLinkClass}>
            <Store className="h-4 w-4" />
            <span>Marketplace</span>
          </NavLink>
          <NavLink to="/rescues" className={navLinkClass}>
            <Ambulance className="h-4 w-4 text-rose-500" />
            <span>Rescue</span>
          </NavLink>
          <NavLink to="/shelters" className={navLinkClass}>
            <Building2 className="h-4 w-4" />
            <span>Shelters</span>
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/claims" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              <span>Claims</span>
              {pendingClaimsCount > 0 && (
                <span className="ml-0.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  {pendingClaimsCount}
                </span>
              )}
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/lost-found/new"
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-100"
          >
            <Plus className="h-4 w-4" />
            <span>Report Pet</span>
          </Link>

          {isAuthenticated ? (
            <>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                  <span>Admin</span>
                </Link>
              )}
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary-500/40 hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-primary-600" />
                <span className="max-w-[120px] truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-slate-200 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col space-y-1.5 text-sm font-semibold text-slate-700">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/lost-found" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Lost &amp; Found
            </NavLink>
            <NavLink to="/adoptions" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              <HeartHandshake className="h-4 w-4" />
              <span>Adopt a Pet</span>
            </NavLink>
            <NavLink to="/marketplace" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              <Store className="h-4 w-4" />
              <span>Pet Marketplace</span>
            </NavLink>
            <NavLink to="/rescues" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              <Ambulance className="h-4 w-4 text-rose-500" />
              <span>Emergency Rescue</span>
            </NavLink>
            <NavLink to="/shelters" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              <Building2 className="h-4 w-4" />
              <span>Shelters</span>
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/medical" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Stethoscope className="h-4 w-4" />
                <span>Medical Records</span>
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink
                to="/adoptions/my-requests"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <span>My Adoption Requests</span>
              </NavLink>
            )}
            {user && ['admin', 'shelter_staff'].includes(user.role) && (
              <NavLink
                to="/adoptions/manage"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <span>Manage Adoptions</span>
              </NavLink>
            )}
            {isAuthenticated && (
              <NavLink to="/claims" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" />
                <span>Ownership Claims</span>
                {pendingClaimsCount > 0 && (
                  <span className="ml-auto rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                    {pendingClaimsCount}
                  </span>
                )}
              </NavLink>
            )}
            <a
              href="/#services"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50"
            >
              Services
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-50"
            >
              How It Works
            </a>

            <Link
              to="/lost-found/new"
              onClick={() => setMobileOpen(false)}
              className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-primary-50 py-2.5 text-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Report Missing or Found Pet</span>
            </Link>

            <div className="mt-2 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 font-bold text-white"
                    >
                      <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 font-semibold text-slate-800"
                  >
                    <User className="h-4 w-4 text-primary-600" />
                    <span>{user?.name} (Profile)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 py-2.5 font-semibold text-rose-600"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl border border-slate-300 py-2.5 text-center font-semibold text-slate-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-primary-600 py-2.5 text-center font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
