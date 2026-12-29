import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ClipboardList,
  Filter,
  HeartHandshake,
  PawPrint,
  RotateCcw,
  Search,
  Settings2,
  Syringe,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import AdoptionAnimalCard from './AdoptionAnimalCard';

const SPECIES_OPTIONS = ['All Species', 'Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

export default function AdoptionGalleryPage() {
  const { user, isAuthenticated } = useAuth();
  const isStaff = user && ['admin', 'shelter_staff'].includes(user.role);

  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState('All Species');
  const [breed, setBreed] = useState('');
  const [ageGroup, setAgeGroup] = useState('all');
  const [gender, setGender] = useState('all');
  const [status, setStatus] = useState('all');
  const [vaccinatedOnly, setVaccinatedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [animals, setAnimals] = useState([]);
  const [stats, setStats] = useState({
    totalAnimals: 0,
    availableAnimals: 0,
    adoptedAnimals: 0,
    vaccinatedAnimals: 0,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnimals = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (species !== 'All Species') params.species = species;
      if (breed.trim()) params.breed = breed.trim();
      if (ageGroup !== 'all') params.age_group = ageGroup;
      if (gender !== 'all') params.gender = gender;
      if (status !== 'all') params.status = status;
      if (vaccinatedOnly) params.vaccinated = 'true';
      if (search.trim()) params.search = search.trim();

      const response = await api.get('/adoptions/animals', { params });
      const data = response.data?.data || {};
      setAnimals(data.animals || []);
      if (data.stats) setStats(data.stats);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load adoptable animals right now.');
    } finally {
      setLoading(false);
    }
  }, [species, breed, ageGroup, gender, status, vaccinatedOnly, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAnimals();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchAnimals]);

  const handleReset = () => {
    setSearch('');
    setSpecies('All Species');
    setBreed('');
    setAgeGroup('all');
    setGender('all');
    setStatus('all');
    setVaccinatedOnly(false);
    setPage(1);
  };

  const hasFilters =
    search.trim() !== '' ||
    species !== 'All Species' ||
    breed.trim() !== '' ||
    ageGroup !== 'all' ||
    gender !== 'all' ||
    status !== 'all' ||
    vaccinatedOnly;

  return (
    <div className="animate-fade-in space-y-8 pb-10">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-primary-700 to-teal-900 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-emerald-100 backdrop-blur">
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>PawRescue BD Adoption Center</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Give a Rescued Animal a Loving Forever Home
            </h1>
            <p className="text-sm leading-relaxed text-emerald-50/90 sm:text-base">
              Browse rescued dogs, cats, birds, and companions cared for by partner shelters across
              Bangladesh. Filter by species, breed, age, gender, and vaccination status.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            {isAuthenticated && (
              <Link
                to="/adoptions/my-requests"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <ClipboardList className="h-4 w-4" />
                <span>My Requests</span>
              </Link>
            )}
            {isStaff && (
              <Link
                to="/adoptions/manage"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-700 shadow-sm transition hover:bg-emerald-50"
              >
                <Settings2 className="h-4 w-4" />
                <span>Manage Adoptions</span>
              </Link>
            )}
          </div>
        </div>

        {/* Live Stats */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-emerald-100">Available Now</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.availableAnimals}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-emerald-100">Successfully Adopted</p>
            <p className="mt-1 text-2xl font-bold text-emerald-200">{stats.adoptedAnimals}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-emerald-100">Vaccinated Pets</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.vaccinatedAnimals}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-emerald-100">Total Profiles</p>
            <p className="mt-1 text-2xl font-bold text-emerald-100">{stats.totalAnimals}</p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Filter className="h-4 w-4 text-primary-600" />
            <span>Filter Adoptable Animals</span>
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
              <input
                type="checkbox"
                checked={vaccinatedOnly}
                onChange={(e) => {
                  setVaccinatedOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <Syringe className="h-3.5 w-3.5 text-primary-600" />
              <span>Vaccinated only</span>
            </label>

            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 transition hover:text-primary-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, shelter, city..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={species}
              onChange={(e) => {
                setSpecies(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              {SPECIES_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <input
              type="text"
              value={breed}
              onChange={(e) => {
                setBreed(e.target.value);
                setPage(1);
              }}
              placeholder="Breed (e.g. Persian)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={ageGroup}
              onChange={(e) => {
                setAgeGroup(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">All Ages</option>
              <option value="baby">Baby (Puppy / Kitten)</option>
              <option value="young">Young</option>
              <option value="adult">Adult</option>
              <option value="senior">Senior</option>
            </select>
          </div>

          <div className="lg:col-span-1">
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="unknown">Unknown</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="pending">Pending</option>
              <option value="adopted">Adopted</option>
            </select>
          </div>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : animals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <PawPrint className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            No animals match these filters
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {hasFilters
              ? 'Try clearing or adjusting your filters to discover more pets waiting for adoption.'
              : 'Partner shelters and admins can publish adoptable animals from the Manage Adoptions dashboard.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            {isStaff && (
              <Link
                to="/adoptions/manage"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
              >
                <Settings2 className="h-4 w-4" />
                <span>Add First Adoptable Animal</span>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>
              Showing <strong className="text-slate-900">{animals.length}</strong> of{' '}
              <strong className="text-slate-900">{pagination.total}</strong> animal profiles
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {animals.map((animal) => (
              <AdoptionAnimalCard key={animal.id} animal={animal} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
