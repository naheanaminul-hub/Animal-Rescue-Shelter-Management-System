import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  Filter,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import MarketplaceCard from './MarketplaceCard';

const SPECIES_OPTIONS = ['All Species', 'Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Other'];

export default function MarketplaceBrowsePage() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [activeTab, setActiveTab] = useState('all'); // all | mine | admin_all
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [species, setSpecies] = useState('All Species');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    soldListings: 0,
    activePets: 0,
  });
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9, sort };
      if (search.trim()) params.search = search.trim();
      if (category !== 'all') params.category = category;
      if (species !== 'All Species') params.species = species;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;
      if (status !== 'all') params.status = status;

      let endpoint = '/marketplace';
      if (activeTab === 'mine') {
        endpoint = '/marketplace/mine';
      } else if (activeTab === 'admin_all' && isAdmin) {
        endpoint = '/marketplace/mine';
        params.all = 'true';
      }

      const response = await api.get(endpoint, { params });
      const data = response.data?.data || {};
      setListings(data.listings || []);
      if (data.stats) setStats(data.stats);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load marketplace listings.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, isAdmin, search, category, species, minPrice, maxPrice, status, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const handleReset = () => {
    setActiveTab('all');
    setSearch('');
    setCategory('all');
    setSpecies('All Species');
    setMinPrice('');
    setMaxPrice('');
    setStatus('all');
    setSort('newest');
    setPage(1);
  };

  const hasFilters =
    activeTab !== 'all' ||
    search.trim() !== '' ||
    category !== 'all' ||
    species !== 'All Species' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    status !== 'all' ||
    sort !== 'newest';

  const showInactiveOption = activeTab === 'mine' || activeTab === 'admin_all';

  return (
    <div className="animate-fade-in space-y-8 pb-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <Store className="h-3.5 w-3.5" />
              <span>PawRescue BD Community Pet Marketplace</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Trusted Pets, Supplies &amp; Care Essentials
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Browse community-shared pet listings, food, accessories, and care supplies across
              Bangladesh. Filter by category, species, and budget with direct seller contact.
            </p>
          </div>

          <Link
            to="/marketplace/new"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-500 lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Post a Listing</span>
          </Link>
        </div>

        {/* Live Stats */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Active Listings</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{stats.activeListings}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Available Pets</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.activePets}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Marked Sold</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{stats.soldListings}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Posted</p>
            <p className="mt-1 text-2xl font-bold text-slate-200">{stats.totalListings}</p>
          </div>
        </div>
      </section>

      {/* Tabs & Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('all');
                if (status === 'inactive') setStatus('all');
                setPage(1);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                activeTab === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Browse All
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('mine');
                  setPage(1);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                  activeTab === 'mine'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                My Listings
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setActiveTab('admin_all');
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-bold transition ${
                  activeTab === 'admin_all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-primary-600" />
                <span>Admin Manage All</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-bold text-slate-700 outline-none focus:border-primary-500"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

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
              placeholder="Search pets, breed, food..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:bg-white focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="relative lg:col-span-2">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium text-slate-700 outline-none focus:border-primary-500 focus:bg-white"
            >
              <option value="all">All Categories</option>
              <option value="pet">Pet Listing</option>
              <option value="food">Pet Food</option>
              <option value="accessories">Accessories</option>
              <option value="medicine">Care &amp; Medicine</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={species}
              onChange={(e) => {
                setSpecies(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500 focus:bg-white"
            >
              {SPECIES_OPTIONS.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:col-span-3">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ৳"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ৳"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-primary-500 focus:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500 focus:bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Available</option>
              <option value="sold">Sold</option>
              {showInactiveOption && <option value="inactive">Inactive</option>}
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

      {/* Results Grid */}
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
              </div>
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <Store className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900">No marketplace listings found</h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-500">
            {hasFilters
              ? 'Try adjusting your category, price range, or search query to see more listings.'
              : 'Be the first to share a pet listing, food pack, or accessory with the community.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to="/marketplace/new"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              <span>Create First Listing</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>
              Showing <strong className="text-slate-900">{listings.length}</strong> of{' '}
              <strong className="text-slate-900">{pagination.total}</strong> listings
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <MarketplaceCard key={item.id} listing={item} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
