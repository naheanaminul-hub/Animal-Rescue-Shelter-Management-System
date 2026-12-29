import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertCircle,
  Ambulance,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  PawPrint,
  Phone,
  Plus,
  Radio,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import RescueStatusTimeline, {
  RESCUE_STATUS_META,
  SEVERITY_META,
} from './RescueStatusTimeline';

export default function RescueHubPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const isResponder = Boolean(
    user && ['volunteer', 'shelter_staff', 'admin'].includes(user.role)
  );
  const isDispatchManager = Boolean(
    user && ['shelter_staff', 'admin'].includes(user.role)
  );

  const [activeTab, setActiveTab] = useState(() => {
    if (location.state?.defaultTab === 'mine') return 'mine';
    return isResponder ? 'board' : 'mine';
  });

  useEffect(() => {
    if (!isResponder && activeTab === 'board') {
      setActiveTab('mine');
    }
  }, [isResponder, activeTab]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [assignedToMe, setAssignedToMe] = useState(false);

  const [rescues, setRescues] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    reported: 0,
    dispatched: 0,
    rescued: 0,
    closed: 0,
    activeCritical: 0,
  });
  const [responders, setResponders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [notesById, setNotesById] = useState({});
  const [assignSelectById, setAssignSelectById] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchRescues = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const endpoint = activeTab === 'board' && isResponder ? '/rescues' : '/rescues/mine';
      const params = { limit: 20 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (activeTab === 'board') {
        if (severityFilter !== 'all') params.severity = severityFilter;
        if (search.trim()) params.search = search.trim();
        if (assignedToMe) params.assigned_to_me = 'true';
      }

      const response = await api.get(endpoint, { params });
      const data = response.data?.data || {};
      setRescues(data.rescues || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load rescue reports.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, activeTab, isResponder, statusFilter, severityFilter, search, assignedToMe]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRescues();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchRescues]);

  useEffect(() => {
    if (!isDispatchManager) return;
    api
      .get('/rescues/responders')
      .then((res) => setResponders(res.data?.data?.responders || []))
      .catch(() => setResponders([]));
  }, [isDispatchManager]);

  const handleClaimOrAssign = async (rescueId, volunteerId = null) => {
    setBusyId(rescueId);
    try {
      const payload = volunteerId ? { volunteer_id: Number(volunteerId) } : {};
      const res = await api.patch(`/rescues/${rescueId}/assign`, payload);
      showToast(res.data?.message || 'Responder assigned & dispatched!', 'success');
      await fetchRescues();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not assign responder.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusUpdate = async (rescueId, nextStatus) => {
    setBusyId(rescueId);
    try {
      const payload = {
        status: nextStatus,
        ...(notesById[rescueId] !== undefined ? { resolution_notes: notesById[rescueId] } : {}),
      };
      const res = await api.patch(`/rescues/${rescueId}/status`, payload);
      showToast(res.data?.message || `Case marked as ${nextStatus}.`, 'success');
      await fetchRescues();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update rescue status.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (rescueId) => {
    setBusyId(rescueId);
    try {
      await api.delete(`/rescues/${rescueId}`);
      showToast('Rescue report removed.', 'info');
      setConfirmDeleteId(null);
      await fetchRescues();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete rescue report.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="animate-fade-in space-y-8 pb-12">
      {/* Emergency Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-900 via-slate-900 to-slate-900 p-7 text-white shadow-lg sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3.5 py-1 text-xs font-bold text-rose-200 ring-1 ring-rose-400/30 backdrop-blur">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>PawRescue BD Emergency Dispatch Center</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Rapid Animal Rescue &amp; Volunteer Response
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Report injured, trapped, abandoned, or homeless animals with exact locations and
              photos. Volunteers and shelter staff coordinate live from dispatch to safe recovery.
            </p>
          </div>

          <Link
            to="/rescues/new"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-500 lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Report a Rescue</span>
          </Link>
        </div>

        {isAuthenticated && (
          <div className="relative z-10 mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs font-medium text-slate-300">Reported (Waiting)</p>
              <p className="mt-1 text-2xl font-bold text-rose-300">{stats.reported}</p>
            </div>
            <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs font-medium text-slate-300">Dispatched</p>
              <p className="mt-1 text-2xl font-bold text-amber-300">{stats.dispatched}</p>
            </div>
            <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs font-medium text-slate-300">Rescued</p>
              <p className="mt-1 text-2xl font-bold text-emerald-300">{stats.rescued}</p>
            </div>
            <div className="rounded-xl bg-white/5 px-4 py-3 backdrop-blur">
              <p className="text-xs font-medium text-slate-300">Closed Cases</p>
              <p className="mt-1 text-2xl font-bold text-slate-200">{stats.closed}</p>
            </div>
          </div>
        )}
      </section>

      {!isAuthenticated ? (
        <section className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
            Sign in to Report or Respond to Rescues
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            To protect reporter contact details and coordinate verified rescue volunteers safely,
            please sign in or create a free account. Volunteers and shelter staff receive instant
            access to the live Rescue Operations Board.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-700"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Register as Reporter or Volunteer
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* Tabs & Filter Controls */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                {isResponder && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('board')}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
                      activeTab === 'board'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Ambulance className="h-4 w-4 text-rose-600" />
                    <span>Rescue Operations Board</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('mine')}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
                    activeTab === 'mine'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ClipboardCheck className="h-4 w-4 text-primary-600" />
                  <span>My Rescue Reports</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {['all', 'reported', 'dispatched', 'rescued', 'closed'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                      statusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'board' && isResponder && (
              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-12">
                <div className="relative lg:col-span-5">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search location, landmark, animal..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary-500 focus:bg-white"
                  />
                </div>

                <div className="lg:col-span-3">
                  <select
                    value={severityFilter}
                    onChange={(e) => setSeverityFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-primary-500 focus:bg-white"
                  >
                    <option value="all">All Severity Levels</option>
                    <option value="critical">Critical</option>
                    <option value="high">High Urgency</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="flex items-center lg:col-span-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={assignedToMe}
                      onChange={(e) => setAssignedToMe(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span>Show only cases assigned to me</span>
                  </label>
                </div>
              </div>
            )}
          </section>

          {error && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Rescue Cases List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-52 animate-pulse rounded-3xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : rescues.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <PawPrint className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {activeTab === 'board'
                  ? 'No rescue cases match these filters'
                  : 'You have not reported any rescue cases yet'}
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-slate-500">
                {activeTab === 'board'
                  ? 'All active emergencies in this view are clear right now.'
                  : 'If you see an injured, stranded, or abandoned animal, submit an emergency rescue alert so local volunteers can respond.'}
              </p>
              <Link
                to="/rescues/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rose-700"
              >
                <Plus className="h-4 w-4" />
                <span>Report a Rescue</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {rescues.map((item) => {
                const sev = SEVERITY_META[item.severity] || SEVERITY_META.medium;
                const st = RESCUE_STATUS_META[item.status] || RESCUE_STATUS_META.reported;
                const isBusy = busyId === item.id;
                const isAssignedToCurrent = item.assigned_volunteer_id === user?.id;
                const canOperate =
                  activeTab === 'board' &&
                  isResponder &&
                  (isDispatchManager ||
                    isAssignedToCurrent ||
                    !item.assigned_volunteer_id);
                const canDelete =
                  user?.role === 'admin' ||
                  (item.reporter_id === user?.id && item.status === 'reported');

                return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Top Case Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${sev.soft}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${sev.dot}`} />
                          <span>{sev.label}</span>
                        </span>
                        <span className="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700">
                          {item.animal_type}
                          {item.animal_count > 1 ? ` (×${item.animal_count})` : ''}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${st.classes}`}
                        >
                          {st.label}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        Reported{' '}
                        {new Date(item.created_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <div className="grid gap-6 p-6 lg:grid-cols-12">
                      {/* Left Case Details */}
                      <div className="space-y-4 lg:col-span-7">
                        <div className="flex flex-col gap-4 sm:flex-row">
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={item.title}
                              className="h-36 w-full shrink-0 rounded-2xl border border-slate-200 object-cover sm:w-44"
                            />
                          )}
                          <div className="min-w-0 flex-1 space-y-2">
                            <h3 className="text-xl font-extrabold text-slate-900">{item.title}</h3>
                            {item.condition_summary && (
                              <p className="text-xs font-bold text-rose-700">
                                Condition: {item.condition_summary}
                              </p>
                            )}
                            <p className="flex items-start gap-1.5 text-sm font-semibold text-slate-700">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                              <span>
                                {item.location}
                                {item.landmark ? ` (Near ${item.landmark})` : ''}
                                {item.city ? `, ${item.city}` : ''}
                              </span>
                            </p>
                            <p className="text-sm leading-relaxed text-slate-600">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        {/* Visual 4-stage timeline */}
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                          <RescueStatusTimeline status={item.status} />
                        </div>

                        {item.resolution_notes && (
                          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                            <strong>Responder Update:</strong> {item.resolution_notes}
                          </div>
                        )}
                      </div>

                      {/* Right Contact & Operations Column */}
                      <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                        <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500">Reporter</span>
                            <strong className="text-slate-900">{item.reporter_name}</strong>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500">Contact Phone</span>
                            <a
                              href={`tel:${item.contact_phone}`}
                              className="inline-flex items-center gap-1 font-bold text-primary-700 hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              <span>{item.contact_phone}</span>
                            </a>
                          </div>
                          <div className="flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                            <span className="text-slate-500">Assigned Rescuer</span>
                            {item.volunteer_name ? (
                              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>{item.volunteer_name}</span>
                              </span>
                            ) : (
                              <span className="font-semibold text-amber-700">
                                Awaiting Responder
                              </span>
                            )}
                          </div>
                          {item.volunteer_phone && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500">Rescuer Phone</span>
                              <a
                                href={`tel:${item.volunteer_phone}`}
                                className="font-bold text-slate-700 hover:text-primary-700"
                              >
                                {item.volunteer_phone}
                              </a>
                            </div>
                          )}
                        </div>

                        {/* Operations Controls */}
                        {canOperate && item.status !== 'closed' && (
                          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                            {!item.assigned_volunteer_id && item.status === 'reported' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleClaimOrAssign(item.id)}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
                              >
                                <Ambulance className="h-4 w-4" />
                                <span>Claim &amp; Dispatch Now</span>
                              </button>
                            )}

                            {isDispatchManager &&
                              responders.length > 0 &&
                              ['reported', 'dispatched'].includes(item.status) && (
                                <div className="flex gap-2">
                                  <select
                                    value={assignSelectById[item.id] || ''}
                                    onChange={(e) =>
                                      setAssignSelectById((prev) => ({
                                        ...prev,
                                        [item.id]: e.target.value,
                                      }))
                                    }
                                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-primary-500"
                                  >
                                    <option value="">Assign responder...</option>
                                    {responders.map((resp) => (
                                      <option key={resp.id} value={resp.id}>
                                        {resp.name} ({resp.role})
                                      </option>
                                    ))}
                                  </select>
                                  <button
                                    type="button"
                                    disabled={isBusy || !assignSelectById[item.id]}
                                    onClick={() =>
                                      handleClaimOrAssign(item.id, assignSelectById[item.id])
                                    }
                                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
                                  >
                                    Assign
                                  </button>
                                </div>
                              )}

                            <textarea
                              rows={2}
                              value={notesById[item.id] ?? item.resolution_notes ?? ''}
                              onChange={(e) =>
                                setNotesById((prev) => ({ ...prev, [item.id]: e.target.value }))
                              }
                              placeholder="Add field update, vet clinic, or shelter transfer note..."
                              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                            />

                            <div className="grid grid-cols-2 gap-2">
                              {item.status !== 'rescued' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleStatusUpdate(item.id, 'rescued')}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-primary-700 disabled:opacity-60"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>Mark Rescued</span>
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleStatusUpdate(item.id, 'closed')}
                                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-900 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 ${
                                  item.status === 'rescued' ? 'col-span-2' : ''
                                }`}
                              >
                                <ClipboardCheck className="h-4 w-4" />
                                <span>Close Case</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {canDelete && (
                          <div>
                            {confirmDeleteId !== item.id ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(item.id)}
                                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove Report</span>
                              </button>
                            ) : (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDelete(item.id)}
                                  className="rounded-xl bg-rose-600 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                                >
                                  Confirm Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
