import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance,
  ArrowRight,
  Building2,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Store,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LostFoundCard from '../features/lost-found/LostFoundCard';

const HERO_PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=720&q=85',
    alt: 'Smiling golden dog ready for adoption',
  },
  {
    src: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=720&q=85',
    alt: 'Ginger and white tabby cat',
  },
  {
    src: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=720&q=85',
    alt: 'Fluffy white rabbit in the garden',
  },
  {
    src: 'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?auto=format&fit=crop&w=720&q=85',
    alt: 'Friendly Siberian husky looking ahead',
  },
];

const TRUST_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=120&q=80',
];

const QUICK_ACTIONS = [
  {
    title: 'Adopt a Pet',
    subtitle: 'Find verified loving companions',
    to: '/adoptions',
    icon: HeartHandshake,
    cta: 'Browse Pets',
  },
  {
    title: 'Lost & Found + AI',
    subtitle: 'Match lost pet photos with OpenCV',
    to: '/lost-found',
    icon: Sparkles,
    cta: 'Open Board',
  },
  {
    title: 'Emergency Rescue',
    subtitle: 'Dispatch nearby volunteers fast',
    to: '/rescues/new',
    icon: Ambulance,
    cta: 'Report Case',
  },
  {
    title: 'Shelters & Vet Care',
    subtitle: 'Capacity, intake & vaccination logs',
    to: '/shelters',
    icon: Building2,
    cta: 'View Shelters',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Browse Pets or Post an Alert',
    desc: 'Explore adoptable dogs, cats, and rabbits from verified shelters—or publish a Lost, Found, or Emergency Rescue report in seconds.',
    ctaLabel: 'Browse Available Pets',
    to: '/adoptions',
  },
  {
    step: '02',
    title: 'Smart AI Scan & Verification',
    desc: 'Our Python OpenCV engine compares missing and found pet photos automatically, while structured claims verify rightful ownership.',
    ctaLabel: 'Try AI Lost & Found',
    to: '/lost-found',
  },
  {
    step: '03',
    title: 'Safe Adoption & Lifetime Care',
    desc: 'Track adoption applications transparently, follow volunteer rescue dispatches, and monitor vaccination reminders in one place.',
    ctaLabel: 'Explore Shelters',
    to: '/shelters',
  },
];

const SERVICES = [
  {
    name: 'Animal Adoption',
    icon: HeartHandshake,
    to: '/adoptions',
    cta: 'Browse Pets',
    desc: 'Filter healthy, vaccinated pets by species, age, and city, then submit an online adoption request.',
  },
  {
    name: 'Lost & Found + AI Match',
    icon: Search,
    to: '/lost-found',
    cta: 'Search Board',
    desc: 'Upload a pet photo and scan opposite-type alerts with OpenCV similarity scoring to reunite pets faster.',
  },
  {
    name: 'Emergency Rescue Dispatch',
    icon: Ambulance,
    to: '/rescues',
    cta: 'Rescue Hub',
    desc: 'Report injured or abandoned animals with urgency levels and track volunteer dispatch live.',
  },
  {
    name: 'Verified Ownership Claims',
    icon: ShieldCheck,
    to: '/claims',
    cta: 'Open Claims',
    desc: 'Submit identifying marks and proof photos so found animals return safely to their rightful families.',
  },
  {
    name: 'Shelters & Medical Logs',
    icon: Stethoscope,
    to: '/medical',
    cta: 'Care Records',
    desc: 'Manage partner shelter capacity, animal intake records, and automated vaccination due-date reminders.',
  },
  {
    name: 'Pet Marketplace',
    icon: Store,
    to: '/marketplace',
    cta: 'Visit Market',
    desc: 'Discover trusted pet food, travel carriers, accessories, and responsible community listings.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Nadia Karim',
    role: 'Adopted Bella in Dhaka',
    quote:
      'PetHaven made adopting Bella effortless and transparent. Seeing her vaccination history and shelter updates gave our whole family complete peace of mind.',
  },
  {
    name: 'Tanvir Ahmed',
    role: 'Reunited with Milo via AI Match',
    quote:
      'When my Golden Retriever went missing near Dhanmondi Lake, PetHaven AI photo matching flagged a found report within hours and guided us through safe claim verification.',
  },
  {
    name: 'Rafiul Islam',
    role: 'Rescue Volunteer, Banani',
    quote:
      'Having emergency rescue reports, shelter occupancy, and medical checkups organized in one platform lets our volunteer team save far more animals every week.',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [recentReports, setRecentReports] = useState([]);

  useEffect(() => {
    let isMounted = true;
    api
      .get('/lost-found', { params: { status: 'active', limit: 3 } })
      .then((res) => {
        if (isMounted) {
          setRecentReports(res.data?.data?.posts || []);
        }
      })
      .catch(() => {
        if (isMounted) setRecentReports([]);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="animate-fade-in space-y-20 pb-12">
      {/* Hero Section — Clean PetHaven Layout with Emerald & Slate Palette */}
      <section className="pt-4 sm:pt-8 lg:pt-10">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Headline, Copy, Primary & Secondary Buttons, Social Proof */}
          <div className="space-y-6 lg:col-span-6">
            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-primary-700 sm:text-5xl lg:text-[3.2rem]">
              Pawsitive Change: Open Your Heart to a Pet That Needs You
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-slate-600 sm:text-[1.08rem]">
              We believe every pet deserves a loving home. Adopt a pet, coordinate a rescue, or
              reunite a lost companion and give them a second chance at a happy life.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/adoptions"
                className="inline-flex items-center justify-center rounded-md bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-primary-600/25 transition hover:bg-primary-700"
              >
                Browse Available Pets
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-primary-600/50 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-primary-50 hover:text-primary-700"
              >
                <span>Let&apos;s Show You Around</span>
                <ArrowRight className="h-4 w-4 text-primary-600" />
              </a>
            </div>

            {/* Social Proof Avatars */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <div className="flex -space-x-2.5">
                {TRUST_AVATARS.map((avatar, idx) => (
                  <img
                    key={avatar}
                    src={avatar}
                    alt={`PetHaven community member ${idx + 1}`}
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-primary-600"
                    loading="lazy"
                  />
                ))}
              </div>
              <p className="text-sm font-bold text-primary-700">Trusted by 20k+ people</p>
            </div>
          </div>

          {/* Right Column: 2x2 Pet Collage + Centered Floating Double-Heart Emblem */}
          <div className="lg:col-span-6">
            <div className="relative grid grid-cols-2 gap-3.5 sm:gap-4">
              {HERO_PHOTOS.map((photo) => (
                <div
                  key={photo.alt}
                  className="group aspect-[4/3.6] overflow-hidden rounded-2xl bg-slate-200 shadow-md shadow-slate-900/10"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
              ))}

              {/* Signature Center Double-Heart Badge */}
              <div
                className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-slate-50 shadow-md shadow-slate-900/10"
                aria-hidden="true"
              >
                <svg viewBox="0 0 64 64" fill="none" className="h-12 w-12">
                  <path
                    d="M27.5 47.5C27.5 47.5 11 36.8 11 24.4C11 18.8 15.3 14.5 20.6 14.5C23.8 14.5 26.6 16.1 28.3 18.5C30 16.1 32.8 14.5 36 14.5C41.3 14.5 45.6 18.8 45.6 24.4C45.6 36.8 29.1 47.5 29.1 47.5H27.5Z"
                    fill="#059669"
                  />
                  <path
                    d="M42.8 49.5C42.8 49.5 32.5 42.9 32.5 35.1C32.5 31.6 35.2 29 38.5 29C40.5 29 42.2 30 43.3 31.5C44.4 30 46.1 29 48.1 29C51.4 29 54.1 31.6 54.1 35.1C54.1 42.9 43.8 49.5 43.8 49.5H42.8Z"
                    fill="#10B981"
                    stroke="#F8FAFC"
                    strokeWidth="2.8"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Organized Quick Actions Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-primary-500/40 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition group-hover:bg-primary-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                    <p className="mt-0.5 text-xs text-slate-600">{item.subtitle}</p>
                  </div>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 transition group-hover:translate-x-0.5">
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
            Simple &amp; Caring Process
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How PetHaven Works
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Whether you are adopting a new companion, searching for a lost pet, or reporting an
            animal in need, every step is organized and transparent.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
              <div className="mt-6">
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 rounded-md border border-primary-200 bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-700 transition hover:bg-primary-600 hover:text-white"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Lost & Found Preview */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
              Live Community Alerts
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Recent Lost &amp; Found Reports
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/lost-found/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Report Pet</span>
            </Link>
            <Link
              to="/lost-found"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-700"
            >
              <span>View All Reports</span>
              <ArrowRight className="h-3.5 w-3.5 text-primary-600" />
            </Link>
          </div>
        </div>

        {recentReports.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentReports.map((post) => (
              <LostFoundCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <Search className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Lost or spotted an animal in your neighborhood?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Publish a photo alert and run OpenCV AI visual matching to reunite missing pets
                  with their families quickly.
                </p>
              </div>
            </div>
            <Link
              to="/lost-found/new"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Post First Alert</span>
            </Link>
          </div>
        )}
      </section>

      {/* Organized Platform Services Grid */}
      <section id="services" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
            All-In-One Pet Care Network
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Everything Needed for Adoption, Rescue &amp; Care
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.name}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-md"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition group-hover:bg-primary-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{service.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.desc}</p>
                </div>
                <div className="mt-5">
                  <Link
                    to={service.to}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition hover:text-primary-700"
                  >
                    <span>{service.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="scroll-mt-24 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
            Community Stories
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Loved by Pet Owners, Adopters &amp; Rescuers
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Us / Final CTA */}
      <section
        id="contact"
        className="scroll-mt-24 rounded-3xl bg-slate-900 px-8 py-10 text-white shadow-xl sm:px-12 sm:py-12"
      >
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Contact &amp; Support
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Ready to Adopt, Volunteer, or Rescue a Pet in Need?
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              Reach our partner shelter network anytime for emergency rescues, adoption guidance, or
              lost-pet recovery support.
            </p>
            <div className="flex flex-wrap gap-5 pt-2 text-xs text-emerald-200">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                <span>+880 1700-000000</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                <span>care@pethaven.org</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>Dhaka &amp; Chattogram Partner Shelters</span>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <Link
              to="/adoptions"
              className="rounded-md bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500"
            >
              Browse Available Pets
            </Link>
            <Link
              to="/rescues/new"
              className="rounded-md border border-slate-700 bg-slate-800/80 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Report Emergency Rescue
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="rounded-md border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                Sign Up Free
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
