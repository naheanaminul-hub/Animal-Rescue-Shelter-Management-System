import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BellRing,
  Building2,
  Calendar,
  Edit3,
  Plus,
  Search,
  Stethoscope,
  Syringe,
  Trash2,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import MedicalRecordModal from './MedicalRecordModal';

const TYPE_STYLES = {
  vaccination: 'bg-emerald-100 text-emerald-800',
  treatment: 'bg-amber-100 text-amber-800',
  checkup: 'bg-sky-100 text-sky-800',
  deworming: 'bg-indigo-100 text-indigo-800',
  surgery: 'bg-rose-100 text-rose-800',
};

const URGENCY_STYLES = {
  overdue: 'border-rose-200 bg-rose-50 text-rose-900',
  due_soon: 'border-amber-200 bg-amber-50 text-amber-900',
  upcoming: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
};

export default function MedicalRecordsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const isStaff = Boolean(user && ['admin', 'shelter_staff'].includes(user.role));

  const [animalId, setAnimalId] = useState(searchParams.get('animalId') || '');
  const [recordType, setRecordType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [animals, setAnimals] = useState([]);
  const [records, setRecords] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [stats, setStats] = useState({
    totalRecords: 0,
    vaccinations: 0,
    treatments: 0,
    overdueCount: 0,
    upcoming30Days: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadMedicalData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (animalId) params.animal_id = animalId;
      if (recordType !== 'all') params.record_type = recordType;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const [recRes, remRes, anRes] = await Promise.all([
        api.get('/medical-records', { params }),
        api.get('/medical-records/reminders', { params: { days: 30 } }),
        api.get('/shelters/animals/directory'),
      ]);

      setRecords(recRes.data?.data?.records || []);
      if (recRes.data?.data?.stats) setStats(recRes.data.data.stats);
      setReminders(remRes.data?.data?.reminders || []);
      setAnimals(anRes.data?.data?.animals || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load medical records.');
    } finally {
      setLoading(false);
    }
  }, [animalId, recordType, statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedicalData();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadMedicalData]);

  const handleAnimalChange = (val) => {
    setAnimalId(val);
    if (val) setSearchParams({ animalId: val });
    else setSearchParams({});
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/medical-records/${id}`);
      showToast('Medical record deleted.', 'info');
      setConfirmDeleteId(null);
      await loadMedicalData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete record.', 'error');
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      {/* Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-teal-900 via-slate-900 to-slate-900 p-7 text-white shadow-lg sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur">
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Veterinary &amp; Vaccination Ledger</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Animal Medical Records &amp; Reminders
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Maintain complete vaccination schedules, surgical treatments, vet clinic notes, and
              automated upcoming booster reminders for sheltered animals.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/shelters"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              <Building2 className="h-4 w-4 text-emerald-300" />
              <span>Shelter Directory</span>
            </Link>
            {isStaff && (
              <button
                type="button"
                disabled={animals.length === 0}
                onClick={() => {
                  setEditingRecord(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-primary-500 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>Add Medical Record</span>
              </button>
            )}
          </div>
        </div>

        {/* KPIs */}
        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Total Records</p>
            <p className="mt-1 text-2xl font-bold text-white">{stats.totalRecords}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Vaccinations</p>
            <p className="mt-1 text-2xl font-bold text-emerald-300">{stats.vaccinations}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Upcoming (30 Days)</p>
            <p className="mt-1 text-2xl font-bold text-amber-300">{stats.upcoming30Days}</p>
          </div>
          <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
            <p className="text-xs font-medium text-slate-300">Overdue Boosters</p>
            <p className="mt-1 text-2xl font-bold text-rose-300">{stats.overdueCount}</p>
          </div>
        </div>
      </section>

      {/* Upcoming Vaccination & Follow-Up Reminders */}
      {reminders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-extrabold text-slate-900">
              Upcoming &amp; Overdue Medical Reminders
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className={`rounded-2xl border p-4 shadow-sm ${
                  URGENCY_STYLES[rem.urgency] || URGENCY_STYLES.upcoming
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 capitalize">
                    <Syringe className="h-3.5 w-3.5" />
                    {rem.record_type}
                  </span>
                  <span>
                    {rem.days_until_due < 0
                      ? `${Math.abs(rem.days_until_due)}d overdue`
                      : rem.days_until_due === 0
                      ? 'Due Today'
                      : `In ${rem.days_until_due}d`}
                  </span>
                </div>
                <p className="mt-1.5 font-bold">{rem.title}</p>
                <p className="mt-0.5 text-xs opacity-85">
                  {rem.animal_name} ({rem.animal_species}) • {rem.shelter_name}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold opacity-75">
                  Due: {rem.next_due_date} • Vet: {rem.vet_name}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vaccine, vet, clinic, animal..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-primary-500 focus:bg-white"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={animalId}
            onChange={(e) => handleAnimalChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500"
          >
            <option value="">All Sheltered Animals</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.shelter_name})
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={recordType}
            onChange={(e) => setRecordType(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500"
          >
            <option value="all">All Record Types</option>
            <option value="vaccination">Vaccination</option>
            <option value="treatment">Treatment</option>
            <option value="checkup">Routine Checkup</option>
            <option value="deworming">Deworming</option>
            <option value="surgery">Surgery</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="ongoing">Ongoing</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
      </section>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Records List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Stethoscope className="h-10 w-10 text-primary-500" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No medical records logged yet</h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {animals.length === 0
              ? 'Admit an animal into a shelter first, then record its vaccinations and vet treatments here.'
              : 'Add vaccination, checkup, or treatment records to start tracking health history.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <article
              key={rec.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold capitalize ${
                        TYPE_STYLES[rec.record_type] || TYPE_STYLES.checkup
                      }`}
                    >
                      {rec.record_type}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-bold capitalize text-slate-700">
                      {rec.status}
                    </span>
                    {Number(rec.cost) > 0 && (
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                        ৳{Number(rec.cost).toLocaleString('en-US')}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900">{rec.title}</h3>
                  <p className="text-xs font-semibold text-primary-700">
                    {rec.animal_name} ({rec.animal_species}) • {rec.shelter_name}
                    {rec.kennel_code ? ` • Kennel ${rec.kennel_code}` : ''}
                  </p>
                </div>

                {isStaff && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRecord(rec);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    {confirmDeleteId !== rec.id ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rec.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleDelete(rec.id)}
                        className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Confirm
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <span className="text-slate-400">Veterinarian</span>
                  <p className="mt-0.5 font-bold text-slate-800">{rec.vet_name}</p>
                  {rec.clinic_name && <p className="text-slate-500">{rec.clinic_name}</p>}
                </div>
                <div>
                  <span className="text-slate-400">Treatment Date</span>
                  <p className="mt-0.5 inline-flex items-center gap-1 font-bold text-slate-800">
                    <Calendar className="h-3.5 w-3.5 text-primary-600" />
                    {rec.treatment_date}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Next Due Date</span>
                  <p className="mt-0.5 font-bold text-amber-700">
                    {rec.next_due_date || 'None scheduled'}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Medication</span>
                  <p className="mt-0.5 font-bold text-slate-800">{rec.medication || '—'}</p>
                </div>
              </div>

              {rec.notes && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{rec.notes}</p>
              )}
            </article>
          ))}
        </div>
      )}

      <MedicalRecordModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        animals={animals}
        defaultAnimalId={animalId}
        editingRecord={editingRecord}
        onSaved={() => loadMedicalData()}
      />
    </div>
  );
}
