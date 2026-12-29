import { Link } from 'react-router-dom';
import { Heart, ShieldCheck } from 'lucide-react';
import PetHavenLogo from '../common/PetHavenLogo';

export default function Footer() {
  return (
    <footer className="border-t border-[#E8DAC6] bg-[#F4ECDF]/70">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block">
              <PetHavenLogo size="sm" />
            </Link>
            <p className="text-sm leading-relaxed text-[#7A5C43]">
              A compassionate community platform connecting pet adopters, rescue volunteers, and
              shelters for safe adoptions, AI-assisted lost-pet recovery, and veterinary care.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4A2C16]">Explore</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6B4C35]">
              <li>
                <Link to="/" className="transition hover:text-[#C86A1A]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/adoptions" className="transition hover:text-[#C86A1A]">
                  Browse Available Pets
                </Link>
              </li>
              <li>
                <Link to="/lost-found" className="transition hover:text-[#C86A1A]">
                  Lost &amp; Found Board
                </Link>
              </li>
              <li>
                <Link to="/rescues" className="transition hover:text-[#C86A1A]">
                  Emergency Rescue
                </Link>
              </li>
              <li>
                <Link to="/shelters" className="transition hover:text-[#C86A1A]">
                  Partner Shelters
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="transition hover:text-[#C86A1A]">
                  Pet Marketplace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4A2C16]">
              Quick Actions
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#6B4C35]">
              <li>
                <Link to="/lost-found/new" className="transition hover:text-[#C86A1A]">
                  Report Missing or Found Pet
                </Link>
              </li>
              <li>
                <Link to="/rescues/new" className="transition hover:text-[#C86A1A]">
                  Report an Emergency Rescue
                </Link>
              </li>
              <li>
                <Link to="/adoptions/my-requests" className="transition hover:text-[#C86A1A]">
                  My Adoption Requests
                </Link>
              </li>
              <li>
                <Link to="/medical" className="transition hover:text-[#C86A1A]">
                  Medical &amp; Vaccination Logs
                </Link>
              </li>
              <li>
                <Link to="/claims" className="transition hover:text-[#C86A1A]">
                  Ownership Claims
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-[#C86A1A]">
                  Join as a Volunteer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4A2C16]">
              Safe Adoptions &amp; Reunions
            </h3>
            <div className="mt-3 rounded-2xl border border-[#E8DAC6] bg-[#FFFDF9] p-4 text-xs leading-relaxed text-[#6B4C35]">
              <div className="flex items-center gap-1.5 font-bold text-[#4A2C16]">
                <ShieldCheck className="h-4 w-4 text-[#C86A1A]" />
                <span>Verification First</span>
              </div>
              <p className="mt-1.5">
                Every ownership claim and adoption application on PetHaven is reviewed to protect
                pets and ensure responsible, loving homes.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E8DAC6] pt-6 text-xs text-[#8B6B4F] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} PetHaven. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            <span>Made with</span>
            <Heart className="h-3.5 w-3.5 fill-[#C86A1A] text-[#C86A1A]" />
            <span>for every pet seeking a loving home</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
