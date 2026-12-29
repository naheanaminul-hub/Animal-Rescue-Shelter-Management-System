import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Home,
  LayoutDashboard,
  PawPrint,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Store,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import LostFoundCard from '../features/lost-found/LostFoundCard';

const SERVICES = [
  {
    name: 'Lost & Found Pets',
    icon: Search,
    to: '/lost-found',
    desc: 'Report missing or found animals with photos, location details, and real-time community updates.',
  },
  {
    name: 'AI Photo Matching',
    icon: Sparkles,
    to: '/lost-found',
    desc: 'OpenCV visual comparison scans lost and found pet photos to surface likely matches instantly.',
  },
  {
    name: 'Verified Ownership Claims',
    icon: ShieldCheck,
    to: '/claims',
    desc: 'Structured verification workflow with proof photos ensures pets safely return to rightful owners.',
  },
  {
    name: 'Animal Adoption',
    icon: HeartHandshake,
    to: '/adoptions',
    desc: 'Browse loving animals waiting for a home and submit transparent adoption applications.',
  },
  {
    name: 'Emergency Rescue',
    icon: Ambulance,
    to: '/rescues',
    desc: 'Alert nearby rescue volunteers about injured, abandoned, or homeless animals in distress.',
  },
  {
    name: 'Shelter Records',
    icon: Home,
    to: '/shelters',
    desc: 'Organized intake tracking, occupancy records, and care management for partner shelters.',
  },
  {
    name: 'Medical & Vaccination Logs',
    icon: Stethoscope,
    to: '/medical',
    desc: 'Complete vaccination histories, treatment notes, and health schedules for every rescued animal.',
  },
  {
    name: 'Pet Marketplace',
    icon: Store,
    to: '/marketplace',
    desc: 'Discover and share responsible community pet listings in one trusted place.',
  },
  {
    name: 'Community & Care Network',
    icon: Users,
    desc: 'Connect pet owners, compassionate volunteers, shelters, and administrators seamlessly.',
  },
];

const HIGHLIGHTS = [
  { title: 'Rapid Rescue Alerts', detail: 'Coordinated volunteer response for animals in need' },
  { title: 'AI-Assisted Recovery', detail: 'OpenCV visual matching to reunite lost pets faster' },
  { title: 'Verified Claims', detail: 'Proof-backed ownership checks before handover' },
  { title: 'Trusted Community', detail: 'Role-based accounts for owners, rescuers & shelters' },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Account',
    desc: 'Register as a community member, pet owner, or rescue volunteer in less than a minute.',
  },
  {
    step: '02',
    title: 'Post & Run AI Visual Scan',
    desc: 'Upload a clear pet photo to the Lost & Found board and scan active opposite-type alerts automatically.',
  },
  {
    step: '03',
    title: 'Verify Ownership & Reunite',
    desc: 'Submit or review ownership proof through our secure Claims Center and celebrate a safe reunion.',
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
    <div className="animate-fade-in space-y-16 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-primary-700 to-teal-900 p-8 text-white shadow-xl sm:p-12 lg:p-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-teal-300/15 blur-3xl" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-50 backdrop-blur">
              <PawPrint className="h-3.5 w-3.5" />
              <span>PawRescue BD • Animal Rescue &amp; Shelter Network</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Every Animal Deserves Safety, Care, and a Loving Home
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              PawRescue BD connects pet owners, rescue volunteers, and animal shelters on one
              unified platform to report emergencies, reunite lost pets with AI image matching, and
              simplify responsible adoption.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/adoptions"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-primary-700 shadow-sm transition hover:bg-emerald-50"
              >
                <HeartHandshake className="h-4 w-4" />
                <span>Adopt a Pet</span>
              </Link>
              <Link
                to="/lost-found"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" />
                <span>Lost &amp; Found</span>
              </Link>
              <Link
                to="/lost-found/new"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-emerald-950/30 px-5 py-3.5 text-sm font-bold text-emerald-100 backdrop-blur transition hover:bg-emerald-950/50"
              >
                <Plus className="h-4 w-4" />
                <span>Report Pet</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 shadow-inner backdrop-blur-md">
              <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                What You Can Do Today
              </h2>
              <ul className="mt-4 space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <div>
                    <p className="font-semibold text-white">AI-Powered Photo Matching</p>
                    <p className="text-sm text-emerald-100/80">
                      Compare missing and found pet photos automatically with similarity scores.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <div>
                    <p className="font-semibold text-white">Verified Ownership Claims</p>
                    <p className="text-sm text-emerald-100/80">
                      Submit proof photos and identifying marks for safe, verified pet reunions.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                  <div>
                    <p className="font-semibold text-white">Community Rescue &amp; Care</p>
                    <p className="text-sm text-emerald-100/80">
                      Coordinate shelters, rescue volunteers, medical logs, and adoptions in one place.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-primary-200 hover:shadow"
          >
            <h3 className="font-bold text-slate-900">{item.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
          </div>
        ))}
      </section>

      {/* Live Lost & Found Preview */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-primary-600">
              Live Community Alerts
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Recent Lost &amp; Found Reports
            </h2>
          </div>
          <Link
            to="/lost-found"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-600 transition hover:text-primary-700"
          >
            <span>View All Reports</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {recentReports.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentReports.map((post) => (
              <LostFoundCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Search className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Lost or spotted an animal in your neighborhood?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Post a photo alert on the Lost &amp; Found board and use AI visual matching to
                  connect with local pet owners and rescue volunteers.
                </p>
              </div>
            </div>
            <Link
              to="/lost-found/new"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Post First Alert</span>
            </Link>
          </div>
        )}
      </section>

      {/* Services Section */}
      <section id="services" className="scroll-mt-24 space-y-6">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-primary-600">
            Platform Services
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Everything Needed for Animal Rescue, Recovery &amp; Care
          </h2>
          <p className="mt-2 text-slate-600">
            Purpose-built tools for pet owners, compassionate citizens, volunteers, and shelter
            teams working together.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            const CardWrapper = service.to ? Link : 'div';
            return (
              <CardWrapper
                key={service.name}
                to={service.to}
                className="group block rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition group-hover:bg-primary-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  {service.to && (
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-primary-600" />
                  )}
                </div>
                <h3 className="text-base font-bold text-slate-900">{service.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.desc}</p>
              </CardWrapper>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-primary-600">
            Simple Process
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How PawRescue BD Works
          </h2>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <div key={item.step} className="rounded-2xl bg-slate-50 p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      {!isAuthenticated && (
        <section className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 px-8 py-10 text-center text-white shadow-lg sm:flex-row sm:text-left">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <LayoutDashboard className="h-4 w-4" />
              <span>Join PawRescue BD Today</span>
            </div>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Ready to make a difference for animals in your community?
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Sign up to report lost or found pets, verify ownership claims, or volunteer for
              rescues.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-500"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Sign In
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
