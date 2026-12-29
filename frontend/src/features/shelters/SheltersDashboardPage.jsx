import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ambulance,
  Building2,
  Calendar,
  Edit3,
  Home,
  MapPin,
  PawPrint,
  Phone,
  Plus,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ShelterModal from './ShelterModal';
import ShelterAnimalModal from './ShelterAnimalModal';

const HEALTH_BADGES = {
  healthy: 'bg-emerald-100 text-emerald-800',
  recovering: 'bg-sky-100 text-sky-800',
  under_treatment: 'bg-amber-100 text-amber-800',
  critical: 'bg-rose-100 text-rose-800',
};

const CARE_BADGES = {
  in_shelter: 'bg-primary-100 text-primary-800',
  fostered: 'bg-indigo-100 text-indigo-800',
  adopted: 'bg-emerald-100 text-emerald-800',
  released: 'bg-slate-200 text-slate-700',
};

export default function SheltersDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const isStaff = Boolean(user && ['admin', 'shelter_staff'].includes(user.role));

  const [activeTab, setActiveTab] = useState('shelters'); // shelters | animals
  const [shelters, setShelters] = useState([]);
  const [summary, setSummary] = useState({
    totalShelters: 0,
    totalCapacity: 0,
    totalOccupied: 0,
    availableSlots: 0,
  });
  const [animals, setAnimals] = useState([]);
  const [linkableRescues, setLinkableRescues] = useState([]);

  const [selectedShelterId, setSelectedShelterId] = useState('');
  const [careFilter, setCareFilter] = useState('all');
  const [healthFilter, setHealthFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [shelterModalOpen, setShelterModalOpen] = useState(false);
  const [editingShelter, setEditingShelter] = useState(null);
  const [animalModalOpen, setAnimalModalOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [confirmDeleteShelterId, setConfirmDeleteShelterId] = useState(null);
  const [confirmDeleteAnimalId, setConfirmDeleteAnimalId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const animalParams = {};
      if (selectedShelterId) animalParams.shelter_id = selectedShelterId;
      if (careFilter !== 'all') animalParams.care_status = careFilter;
      if (healthFilter !== 'all') animalParams.health_status = healthFilter;
      if (search.trim()) animalParams.search = search.trim();

      const [shRes, anRes] = await Promise.all([
        api.get('/shelters'),
        api.get('/shelters/animals/directory', { params: animalParams }),
      ]);

      setShelters(shRes.data?.data?.shelters || []);
      if (shRes.data?.data?.summary) setSummary(shRes.data.data.summary);
      setAnimals(anRes.data?.data?.animals || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load shelter data.');
    } finally {
      setLoading(false);
    }
  }, [selectedShelterId, careFilter, healthFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  useEffect(() => {
    if (!isStaff) return;
    api
      .get('/shelters/linkable-rescues')
      .then((res) => setLinkableRescues(res.data?.data?.rescues || []))
      .catch(() => setLinkableRescues([]));
  }, [isStaff]);

  const handleDeleteShelter = async (id) => {
    try {
      await api.delete(`/shelters/${id}`);
      showToast('Shelter removed.', 'info');
      setConfirmDeleteShelterId(null);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete shelter.', 'error');
    }
  };

  const handleDeleteAnimal = async (id) => {
    try {
      await api.delete(`/shelters/animals/${id}`);
      showToast('Animal record removed.', 'info');
      setConfirmDeleteAnimalId(null);
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete animal record.', 'error');
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <Home className="h-3.5 w-3.5" />
              <span>PawRescue BD Shelter Operations</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Shelter Management &amp; Animal Records
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Monitor live shelter capacity across Bangladesh, admit rescued animals into care
              wards, and jump directly to each animal&apos;s vaccination &amp; medical history.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isAuthenticated && (
              <Link
                to="/medical"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Stethoscope className="h-4 w-4 text-emerald-300" />
                <span>Medical Records</span>
              </Link>
            )}
            {isStaff && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingShelter(null);
                    setShelterModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-600/20 px-4 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-600/30"
                >
                  <Building2 className="h-4 w-4" />
                  <span>Add Shelter</span>
                </button>
                <button
                  type="button"
                  disabled={shelters.length === 0}
                  onClick={() => {
                    setEditingAnimal(null);
                    setAnimalModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-500 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>Animal Intake</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Occupancy KPIs */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Partner Shelters</p>
            <p className="mt-1 text-2xl font-bold text-white">{summary.totalShelters}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Capacity</p>
            <p className="mt-1 text-2xl font-bold text-slate-200">{summary.totalCapacity}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Currently Sheltered</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{summary.totalOccupied}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Available Slots</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{summary.availableSlots}</p>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('shelters')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === 'shelters'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="h-4 w-4 text-primary-600" />
            <span>Shelters ({shelters.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('animals')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
              activeTab === 'animals'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PawPrint className="h-4 w-4 text-primary-600" />
            <span>Sheltered Animals ({animals.length})</span>
          </button>
        </div>

        {activeTab === 'animals' && (
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search animal or kennel..."
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs outline-none focus:border-primary-500 focus:bg-white"
              />
            </div>

            <select
              value={selectedShelterId}
              onChange={(e) => setSelectedShelterId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="">All Shelters</option>
              {shelters.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={careFilter}
              onChange={(e) => setCareFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Care Status</option>
              <option value="in_shelter">In Shelter</option>
              <option value="fostered">Fostered</option>
              <option value="adopted">Adopted</option>
              <option value="released">Released</option>
            </select>

            <select
              value={healthFilter}
              onChange={(e) => setHealthFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Health</option>
              <option value="healthy">Healthy</option>
              <option value="recovering">Recovering</option>
              <option value="under_treatment">Under Treatment</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-3xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : activeTab === 'shelters' ? (
        shelters.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Building2 className="h-10 w-10 text-primary-500" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">No shelters registered yet</h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Shelter staff and administrators can register partner shelters to track capacity and
              manage animal intake.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shelters.map((sh) => {
              const barColor =
                sh.occupancy_pct >= 95
                  ? 'bg-rose-500'
                  : sh.occupancy_pct >= 75
                  ? 'bg-amber-500'
                  : 'bg-primary-500';
              const canEdit = Boolean(
                user && (user.role === 'admin' || user.id === sh.manager_id)
              );

              return (
                <article
                  key={sh.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-primary-300 hover:shadow-md"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900">{sh.name}</h3>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-primary-600" />
                          <span>
                            {sh.address}, {sh.city}
                          </span>
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                          sh.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : sh.status === 'full'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {sh.status}
                      </span>
                    </div>

                    {/* Occupancy Progress */}
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-600">Occupancy</span>
                        <span className="text-slate-900">
                          {sh.current_occupancy} / {sh.capacity} ({sh.occupancy_pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${sh.occupancy_pct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] font-semibold text-slate-500">
                        {sh.available_slots} slot{sh.available_slots === 1 ? '' : 's'} available •{' '}
                        {sh.total_animals_recorded} total recorded
                      </p>
                    </div>

                    {sh.description && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {sh.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <a
                        href={`tel:${sh.phone}`}
                        className="inline-flex items-center gap-1 font-bold text-primary-700 hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>{sh.phone}</span>
                      </a>
                      <span>Manager: {sh.manager_name}</span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedShelterId(String(sh.id));
                        setActiveTab('animals');
                      }}
                      className="flex-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      View Animals
                    </button>

                    {canEdit && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingShelter(sh);
                            setShelterModalOpen(true);
                          }}
                          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          aria-label={`Edit ${sh.name}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        {confirmDeleteShelterId !== sh.id ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteShelterId(sh.id)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                            aria-label={`Delete ${sh.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeleteShelter(sh.id)}
                            className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : animals.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <PawPrint className="h-10 w-10 text-primary-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No sheltered animals found</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Adjust your filters or record a new shelter intake above.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => (
            <article
              key={animal.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[16/10] bg-slate-100">
                {animal.image_url ? (
                  <img
                    src={animal.image_url}
                    alt={animal.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-300">
                    <PawPrint className="h-10 w-10" />
                  </div>
                )}

                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize shadow-sm ${
                      CARE_BADGES[animal.care_status] || CARE_BADGES.in_shelter
                    }`}
                  >
                    {animal.care_status.replace('_', ' ')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize shadow-sm ${
                      HEALTH_BADGES[animal.health_status] || HEALTH_BADGES.healthy
                    }`}
                  >
                    {animal.health_status.replace('_', ' ')}
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">{animal.name}</h3>
                    <p className="text-xs font-semibold text-primary-700">
                      {animal.species}
                      {animal.breed ? ` • ${animal.breed}` : ''}
                      {animal.kennel_code ? ` • Kennel ${animal.kennel_code}` : ''}
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs font-medium text-slate-500">
                  Shelter: <strong className="text-slate-700">{animal.shelter_name}</strong>
                </p>

                {animal.rescue_title && (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                    <Ambulance className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">Linked Rescue: {animal.rescue_title}</span>
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Intake {animal.intake_date}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <Stethoscope className="h-3.5 w-3.5 text-primary-600" />
                    {animal.medical_records_count} medical log
                    {Number(animal.medical_records_count) === 1 ? '' : 's'}
                  </span>
                </div>

                {animal.next_medical_due && (
                  <p className="mt-2 text-[11px] font-bold text-amber-700">
                    Next Due: {animal.next_medical_due}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
                  {isAuthenticated && (
                    <Link
                      to={`/medical?animalId=${animal.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-50 px-3 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100"
                    >
                      <Stethoscope className="h-3.5 w-3.5" />
                      <span>Medical Logs</span>
                    </Link>
                  )}

                  {isStaff && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnimal(animal);
                          setAnimalModalOpen(true);
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteAnimalId !== animal.id ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteAnimalId(animal.id)}
                          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteAnimal(animal.id)}
                          className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
                        >
                          Confirm
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ShelterModal
        isOpen={shelterModalOpen}
        onClose={() => setShelterModalOpen(false)}
        editingShelter={editingShelter}
        onSaved={() => loadData()}
      />

      <ShelterAnimalModal
        isOpen={animalModalOpen}
        onClose={() => setAnimalModalOpen(false)}
        shelters={shelters}
        linkableRescues={linkableRescues}
        editingAnimal={editingAnimal}
        defaultShelterId={selectedShelterId}
        onSaved={() => loadData()}
      />
    </div>
  );
}
