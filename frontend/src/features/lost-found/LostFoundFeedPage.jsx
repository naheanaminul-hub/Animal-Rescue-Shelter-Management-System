import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Filter,
  MapPin,
  PawPrint,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import LostFoundCard from './LostFoundCard';

const SPECIES_OPTIONS = ['All Species', 'Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

export default function LostFoundFeedPage() {
  const { isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('all'); // all | lost | found | mine
  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState('All Species');
  const [location, setLocation] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | resolved
  const [page, setPage] = useState(1);

  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    totalPosts: 0,
    activeLost: 0,
    activeFound: 0,
    resolvedPosts: 0,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };

      if (activeTab === 'lost' || activeTab === 'found') {
        params.type = activeTab;
      }
      if (species !== 'All Species') {
        params.species = species;
      }
      if (location.trim()) {
        params.location = location.trim();
      }
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (search.trim()) {
        params.search = search.trim();
      }

      const endpoint = activeTab === 'mine' ? '/lost-found/mine' : '/lost-found';
      const response = await api.get(endpoint, { params });
      const data = response.data?.data || {};

      setPosts(data.posts || []);
      if (data.stats) setStats(data.stats);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load lost & found reports right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, species, location, statusFilter, search, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPosts();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchPosts]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearch('');
    setSpecies('All Species');
    setLocation('');
    setStatusFilter('all');
    setPage(1);
  };

  const hasActiveFilters =
    activeTab !== 'all' ||
    search.trim() !== '' ||
    species !== 'All Species' ||
    location.trim() !== '' ||
    statusFilter !== 'all';

  return (
    <div className="space-y-8 pb-8">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Community Lost &amp; Found Pet Board</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Help Bring Missing Pets Back Home
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse active lost and found animal reports in your area, share sightings, or post a
              detailed photo alert to reach local pet owners and rescue volunteers immediately.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/lost-found/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-500"
            >
              <Plus className="h-4 w-4" />
              <span>Report Lost or Found Pet</span>
            </Link>
          </div>
        </div>

        {/* Live Stats Strip */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Active Missing</p>
            <p className="mt-1 text-2xl font-bold text-rose-300">{stats.activeLost}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Active Found</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{stats.activeFound}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Reunited / Resolved</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.resolvedPosts}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Reports</p>
            <p className="mt-1 text-2xl font-bold text-slate-100">{stats.totalPosts}</p>
          </div>
        </div>
      </section>

      {/* Tabs & Filters Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented Tabs */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'all', label: 'All Reports' },
              { id: 'lost', label: 'Missing Pets' },
              { id: 'found', label: 'Found Pets' },
              ...(isAuthenticated ? [{ id: 'mine', label: 'My Reports' }] : []),
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-slate-500 transition hover:text-primary-600 lg:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Filter Inputs */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by pet name, breed, color..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="relative lg:col-span-3">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by area or city..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="relative lg:col-span-3">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={species}
              onChange={(e) => {
                setSpecies(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              {SPECIES_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="resolved">Reunited</option>
            </select>
          </div>
        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Area */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="aspect-[4/3] animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <PawPrint className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No reports match your search</h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try clearing or broadening your filters to view more lost and found animals.'
              : 'Be the first to post a missing or found pet report so the community can help.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to="/lost-found/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Post a Report</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{posts.length}</strong> of{' '}
              <strong className="text-slate-800">{pagination.total}</strong> reports
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              Updated in real time
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <LostFoundCard key={post.id} post={post} />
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
