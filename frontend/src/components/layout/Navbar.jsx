import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Ambulance,
  Building2,
  ChevronDown,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Store,
  User,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import PetHavenLogo from '../common/PetHavenLogo';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [pendingClaimsCount, setPendingClaimsCount] = useState(0);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    setOpenMenu(null);
    setMobileOpen(false);
    showToast('Signed out of PetHaven.', 'info');
    navigate('/');
  };

  const toggleMenu = (name) => {
    setOpenMenu((prev) => (prev === name ? null : name));
  };

  const isAdoptActive = location.pathname.startsWith('/adoptions');
  const isServicesActive = ['/lost-found', '/rescues', '/shelters', '/medical', '/marketplace', '/claims'].some(
    (prefix) => location.pathname.startsWith(prefix)
  );

  const topLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-primary-600' : 'text-slate-700 hover:text-primary-600'
    }`;

  const dropdownItemClass =
    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-primary-50 hover:text-primary-700';

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.03)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <Link to="/" className="shrink-0 transition hover:opacity-90">
          <PetHavenLogo size="md" />
        </Link>

        {/* Center: Clean, Organized Navigation Links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          <NavLink to="/" end className={topLinkClass}>
            Home
          </NavLink>

          {/* Adopt Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('adopt')}
              aria-expanded={openMenu === 'adopt'}
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                isAdoptActive || openMenu === 'adopt'
                  ? 'text-primary-600'
                  : 'text-slate-700 hover:text-primary-600'
              }`}
            >
              <span>Adopt</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'adopt' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'adopt' && (
              <div className="animate-fade-in absolute left-0 top-full mt-3 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                <Link to="/adoptions" className={dropdownItemClass}>
                  <HeartHandshake className="h-4 w-4 text-primary-600" />
                  <span>Browse Available Pets</span>
                </Link>
                {isAuthenticated && (
                  <Link to="/adoptions/my-requests" className={dropdownItemClass}>
                    <ClipboardList className="h-4 w-4 text-primary-600" />
                    <span>My Adoption Requests</span>
                  </Link>
                )}
                {user && ['admin', 'shelter_staff'].includes(user.role) && (
                  <Link to="/adoptions/manage" className={dropdownItemClass}>
                    <LayoutDashboard className="h-4 w-4 text-primary-600" />
                    <span>Manage Adoption Listings</span>
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('services')}
              aria-expanded={openMenu === 'services'}
              className={`inline-flex items-center gap-1 text-sm font-semibold transition-colors ${
                isServicesActive || openMenu === 'services'
                  ? 'text-primary-600'
                  : 'text-slate-700 hover:text-primary-600'
              }`}
            >
              <span>Services</span>
              {pendingClaimsCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {pendingClaimsCount}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  openMenu === 'services' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'services' && (
              <div className="animate-fade-in absolute left-0 top-full mt-3 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                <p className="px-3 pb-1 pt-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Rescue &amp; Recovery
                </p>
                <Link to="/lost-found" className={dropdownItemClass}>
                  <Search className="h-4 w-4 text-primary-600" />
                  <span>Lost &amp; Found (+ AI Match)</span>
                </Link>
                <Link to="/lost-found/new" className={dropdownItemClass}>
                  <Plus className="h-4 w-4 text-primary-600" />
                  <span>Report Missing or Found Pet</span>
                </Link>
                <Link to="/rescues" className={dropdownItemClass}>
                  <Ambulance className="h-4 w-4 text-rose-500" />
                  <span>Emergency Rescue Hub</span>
                </Link>
                <Link to="/rescues/new" className={dropdownItemClass}>
                  <Plus className="h-4 w-4 text-rose-500" />
                  <span>Report Emergency Rescue</span>
                </Link>

                <div className="my-1.5 border-t border-slate-100" />
                <p className="px-3 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Care &amp; Community
                </p>
                <Link to="/shelters" className={dropdownItemClass}>
                  <Building2 className="h-4 w-4 text-primary-600" />
                  <span>Partner Shelters</span>
                </Link>
                <Link to="/marketplace" className={dropdownItemClass}>
                  <Store className="h-4 w-4 text-primary-600" />
                  <span>Pet Marketplace</span>
                </Link>
                {isAuthenticated && (
                  <>
                    <Link to="/medical" className={dropdownItemClass}>
                      <Stethoscope className="h-4 w-4 text-primary-600" />
                      <span>Medical Records</span>
                    </Link>
                    <Link to="/claims" className={dropdownItemClass}>
                      <ShieldCheck className="h-4 w-4 text-primary-600" />
                      <span className="flex-1">Ownership Claims</span>
                      {pendingClaimsCount > 0 && (
                        <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {pendingClaimsCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <a
            href="/#how-it-works"
            className="text-sm font-semibold text-slate-700 transition-colors hover:text-primary-600"
          >
            How it works
          </a>
          <a
            href="/#testimonials"
            className="text-sm font-semibold text-slate-700 transition-colors hover:text-primary-600"
          >
            Testimonials
          </a>
          <a
            href="/#contact"
            className="text-sm font-semibold text-slate-700 transition-colors hover:text-primary-600"
          >
            Contact Us
          </a>
        </nav>

        {/* Right: Clean Auth / Account Buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                  <span>Admin</span>
                </Link>
              )}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleMenu('account')}
                  aria-expanded={openMenu === 'account'}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary-500/50 hover:bg-slate-50"
                >
                  <User className="h-4 w-4 text-primary-600" />
                  <span className="max-w-[120px] truncate">{user?.name}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-500 transition-transform ${
                      openMenu === 'account' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'account' && (
                  <div className="animate-fade-in absolute right-0 top-full mt-3 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <Link to="/profile" className={dropdownItemClass}>
                        <User className="h-4 w-4 text-primary-600" />
                        <span>My Profile</span>
                      </Link>
                      <Link to="/adoptions/my-requests" className={dropdownItemClass}>
                        <ClipboardList className="h-4 w-4 text-primary-600" />
                        <span>Adoption Requests</span>
                      </Link>
                      <Link to="/claims" className={dropdownItemClass}>
                        <ShieldCheck className="h-4 w-4 text-primary-600" />
                        <span className="flex-1">Ownership Claims</span>
                        {pendingClaimsCount > 0 && (
                          <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {pendingClaimsCount}
                          </span>
                        )}
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-primary-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-primary-600/20 transition hover:bg-primary-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Explore
              </p>
              <Link to="/" className={dropdownItemClass}>
                Home
              </Link>
              <Link to="/adoptions" className={dropdownItemClass}>
                <HeartHandshake className="h-4 w-4 text-primary-600" />
                <span>Browse Available Pets</span>
              </Link>
              <a href="/#how-it-works" onClick={() => setMobileOpen(false)} className={dropdownItemClass}>
                How it works
              </a>
              <a href="/#testimonials" onClick={() => setMobileOpen(false)} className={dropdownItemClass}>
                Testimonials
              </a>
              <a href="/#contact" onClick={() => setMobileOpen(false)} className={dropdownItemClass}>
                Contact Us
              </a>
            </div>

            <div className="space-y-1 border-t border-slate-100 pt-3">
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Services
              </p>
              <Link to="/lost-found" className={dropdownItemClass}>
                <Search className="h-4 w-4 text-primary-600" />
                <span>Lost &amp; Found (+ AI Match)</span>
              </Link>
              <Link to="/rescues" className={dropdownItemClass}>
                <Ambulance className="h-4 w-4 text-rose-500" />
                <span>Emergency Rescue</span>
              </Link>
              <Link to="/shelters" className={dropdownItemClass}>
                <Building2 className="h-4 w-4 text-primary-600" />
                <span>Partner Shelters</span>
              </Link>
              <Link to="/marketplace" className={dropdownItemClass}>
                <Store className="h-4 w-4 text-primary-600" />
                <span>Pet Marketplace</span>
              </Link>
              {isAuthenticated && (
                <>
                  <Link to="/medical" className={dropdownItemClass}>
                    <Stethoscope className="h-4 w-4 text-primary-600" />
                    <span>Medical Records</span>
                  </Link>
                  <Link to="/claims" className={dropdownItemClass}>
                    <ShieldCheck className="h-4 w-4 text-primary-600" />
                    <span className="flex-1">Ownership Claims</span>
                    {pendingClaimsCount > 0 && (
                      <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
                        {pendingClaimsCount}
                      </span>
                    )}
                  </Link>
                  <Link to="/adoptions/my-requests" className={dropdownItemClass}>
                    <ClipboardList className="h-4 w-4 text-primary-600" />
                    <span>My Adoption Requests</span>
                  </Link>
                </>
              )}
            </div>

            <div className="border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2">
                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <LayoutDashboard className="h-4 w-4 text-emerald-400" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="flex items-center justify-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800"
                  >
                    <User className="h-4 w-4 text-primary-600" />
                    <span>{user?.name} (Profile)</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login"
                    className="rounded-md border border-slate-300 bg-white py-2.5 text-center text-sm font-semibold text-slate-700"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-md bg-primary-600 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign Up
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
