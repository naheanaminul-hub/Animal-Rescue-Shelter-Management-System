import { Link } from 'react-router-dom';
import { Heart, ShieldCheck } from 'lucide-react';
import PetHavenLogo from '../common/PetHavenLogo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block">
              <PetHavenLogo size="sm" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              A compassionate community platform connecting pet adopters, rescue volunteers, and
              shelters for safe adoptions, AI-assisted lost-pet recovery, and veterinary care.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Explore</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="transition hover:text-primary-600">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/adoptions" className="transition hover:text-primary-600">
                  Browse Available Pets
                </Link>
              </li>
              <li>
                <Link to="/lost-found" className="transition hover:text-primary-600">
                  Lost &amp; Found Board
                </Link>
              </li>
              <li>
                <Link to="/rescues" className="transition hover:text-primary-600">
                  Emergency Rescue
                </Link>
              </li>
              <li>
                <Link to="/shelters" className="transition hover:text-primary-600">
                  Partner Shelters
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="transition hover:text-primary-600">
                  Pet Marketplace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Quick Actions
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/lost-found/new" className="transition hover:text-primary-600">
                  Report Missing or Found Pet
                </Link>
              </li>
              <li>
                <Link to="/rescues/new" className="transition hover:text-primary-600">
                  Report an Emergency Rescue
                </Link>
              </li>
              <li>
                <Link to="/adoptions/my-requests" className="transition hover:text-primary-600">
                  My Adoption Requests
                </Link>
              </li>
              <li>
                <Link to="/medical" className="transition hover:text-primary-600">
                  Medical &amp; Vaccination Logs
                </Link>
              </li>
              <li>
                <Link to="/claims" className="transition hover:text-primary-600">
                  Ownership Claims
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-primary-600">
                  Join as a Volunteer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Safe Adoptions &amp; Reunions
            </h3>
            <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <ShieldCheck className="h-4 w-4 text-primary-600" />
                <span>Verification First</span>
              </div>
              <p className="mt-1.5">
                Every ownership claim and adoption application on PetHaven is reviewed to protect
                pets and ensure responsible, loving homes.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} PetHaven. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            <span>for every pet seeking a loving home</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
