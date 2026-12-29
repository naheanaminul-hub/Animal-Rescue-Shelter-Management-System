import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ambulance,
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  PawPrint,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldOff,
  Store,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import AdminOverviewSection from './AdminOverviewSection';
import AdminDataTable, { AdminStatusBadge } from './AdminDataTable';
import AdminConfirmModal from './AdminConfirmModal';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'lost-found', label: 'Lost & Found', icon: Search },
  { id: 'claims', label: 'Claims', icon: ShieldCheck, badgeKey: 'claims' },
  { id: 'adoptions', label: 'Adoptions', icon: HeartHandshake, badgeKey: 'adoptions' },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'rescues', label: 'Rescues', icon: Ambulance, badgeKey: 'rescues' },
  { id: 'shelters', label: 'Shelters', icon: Building2, badgeKey: 'shelters' },
];

const ENDPOINT_MAP = {
  users: '/admin/users',
  'lost-found': '/admin/lost-found',
  claims: '/admin/claims',
  adoptions: '/admin/adoptions',
  marketplace: '/admin/marketplace',
  rescues: '/admin/rescues',
  shelters: '/admin/shelters',
};

const formatDateShort = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return val;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [section, setSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Stats state
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Table state
  const [search, setSearch] = useState('');
  const [filterA, setFilterA] = useState('all'); // primary status/role filter
  const [filterB, setFilterB] = useState('all'); // secondary filter (type/category/severity/verified)
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [tableLoading, setTableLoading] = useState(false);

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    tone: 'danger',
    showReasonInput: false,
    reasonPlaceholder: '',
    onConfirm: null,
  });
  const [actionBusy, setActionBusy] = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data?.data?.stats || null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load platform KPI stats.', 'error');
    } finally {
      setStatsLoading(false);
    }
  }, [showToast]);

  const fetchTable = useCallback(async () => {
    const endpoint = ENDPOINT_MAP[section];
    if (!endpoint) return;

    setTableLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();

      if (section === 'users') {
        if (filterA !== 'all') params.status = filterA;
        if (filterB !== 'all') params.role = filterB;
      } else if (section === 'lost-found') {
        if (filterA !== 'all') params.status = filterA;
        if (filterB !== 'all') params.type = filterB;
      } else if (section === 'marketplace') {
        if (filterA !== 'all') params.status = filterA;
        if (filterB !== 'all') params.category = filterB;
      } else if (section === 'rescues') {
        if (filterA !== 'all') params.status = filterA;
        if (filterB !== 'all') params.severity = filterB;
      } else if (section === 'shelters') {
        if (filterA !== 'all') params.status = filterA;
        if (filterB !== 'all') params.verified = filterB;
      } else {
        if (filterA !== 'all') params.status = filterA;
      }

      const res = await api.get(endpoint, { params });
      const data = res.data?.data || {};
      setRows(data.items || []);
      if (data.pagination) setPagination(data.pagination);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load moderation records.', 'error');
    } finally {
      setTableLoading(false);
    }
  }, [section, page, search, filterA, filterB, showToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (section === 'overview') return;
    const timer = setTimeout(() => {
      fetchTable();
    }, 180);
    return () => clearTimeout(timer);
  }, [section, fetchTable]);

  const handleSelectSection = (nextSection) => {
    setSection(nextSection);
    setSearch('');
    setFilterA('all');
    setFilterB('all');
    setPage(1);
    setSidebarOpen(false);
  };

  const refreshAll = async () => {
    await Promise.all([fetchStats(), section !== 'overview' ? fetchTable() : Promise.resolve()]);
  };

  const openConfirm = (config) => {
    setConfirmState({
      isOpen: true,
      title: config.title,
      description: config.description,
      confirmLabel: config.confirmLabel || 'Confirm',
      tone: config.tone || 'danger',
      showReasonInput: Boolean(config.showReasonInput),
      reasonPlaceholder: config.reasonPlaceholder || 'Optional reason or moderation note...',
      onConfirm: config.onConfirm,
    });
  };

  const runConfirmedAction = async (reason) => {
    if (!confirmState.onConfirm) return;
    setActionBusy(true);
    try {
      await confirmState.onConfirm(reason);
      setConfirmState((prev) => ({ ...prev, isOpen: false }));
      await refreshAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed. Please try again.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const getBadgeCount = (key) => {
    if (!stats) return 0;
    if (key === 'claims') return stats.claims.pending;
    if (key === 'adoptions') return stats.adoptions.pendingRequests;
    if (key === 'rescues') return stats.rescues.active;
    if (key === 'shelters') return stats.shelters.pendingVerification;
    return 0;
  };

  const activeNav = NAV_ITEMS.find((i) => i.id === section) || NAV_ITEMS[0];
  const adminInitials = (user?.name || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // ============================================================
  // Section Table Configs
  // ============================================================
  const renderSectionContent = () => {
    if (section === 'overview') {
      return (
        <AdminOverviewSection
          stats={stats}
          loading={statsLoading}
          onNavigate={handleSelectSection}
        />
      );
    }

    // 1. USERS TABLE
    if (section === 'users') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search name, email, phone..."
          filters={
            <>
              <select
                value={filterB}
                onChange={(e) => {
                  setFilterB(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Roles</option>
                <option value="user">User</option>
                <option value="volunteer">Volunteer</option>
                <option value="shelter_staff">Shelter Staff</option>
                <option value="admin">Admin</option>
              </select>
              <select
                value={filterA}
                onChange={(e) => {
                  setFilterA(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="banned">Banned</option>
              </select>
            </>
          }
          columns={[
            { key: 'user', label: 'User' },
            { key: 'role', label: 'Role' },
            { key: 'status', label: 'Status' },
            { key: 'joined', label: 'Joined' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No users found"
          renderRow={(u) => {
            const isSelf = u.id === user?.id;
            return (
              <tr key={u.id} className="transition hover:bg-slate-50/70">
                <td className="px-4 py-3.5">
                  <p className="font-bold text-slate-900">
                    {u.name}{' '}
                    {isSelf && (
                      <span className="ml-1 rounded bg-primary-50 px-1.5 py-0.5 text-[10px] font-bold text-primary-700">
                        You
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3.5">
                  <select
                    disabled={isSelf}
                    value={u.role}
                    onChange={(e) => {
                      const nextRole = e.target.value;
                      openConfirm({
                        title: 'Change User Role?',
                        description: `Update ${u.name}'s role from "${u.role}" to "${nextRole}"?`,
                        confirmLabel: 'Update Role',
                        tone: 'warning',
                        onConfirm: async () => {
                          await api.patch(`/admin/users/${u.id}/role`, { role: nextRole });
                          showToast(`${u.name} is now ${nextRole}.`, 'success');
                        },
                      });
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 outline-none focus:border-primary-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="user">user</option>
                    <option value="volunteer">volunteer</option>
                    <option value="shelter_staff">shelter_staff</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3.5">
                  <AdminStatusBadge status={u.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                  {formatDateShort(u.created_at)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {u.status !== 'active' && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Activate Account?',
                            description: `Restore active access for ${u.name}?`,
                            confirmLabel: 'Activate',
                            tone: 'primary',
                            onConfirm: async () => {
                              await api.patch(`/admin/users/${u.id}/status`, { status: 'active' });
                              showToast(`${u.name} activated.`, 'success');
                            },
                          })
                        }
                        className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        Activate
                      </button>
                    )}
                    {!isSelf && u.status !== 'suspended' && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Suspend User?',
                            description: `Temporarily suspend ${u.name}? They will be blocked from signing in.`,
                            confirmLabel: 'Suspend',
                            tone: 'warning',
                            onConfirm: async () => {
                              await api.patch(`/admin/users/${u.id}/status`, { status: 'suspended' });
                              showToast(`${u.name} suspended.`, 'info');
                            },
                          })
                        }
                        className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                      >
                        Suspend
                      </button>
                    )}
                    {!isSelf && u.status !== 'banned' && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Ban User Account?',
                            description: `Permanently ban ${u.name} (${u.email}) from accessing PawRescue BD?`,
                            confirmLabel: 'Ban User',
                            tone: 'danger',
                            onConfirm: async () => {
                              await api.patch(`/admin/users/${u.id}/status`, { status: 'banned' });
                              showToast(`${u.name} banned.`, 'info');
                            },
                          })
                        }
                        className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Ban
                      </button>
                    )}
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Delete User Permanently?',
                            description: `Delete ${u.name}'s account and all associated records? This cannot be undone.`,
                            confirmLabel: 'Delete User',
                            tone: 'danger',
                            onConfirm: async () => {
                              await api.delete(`/admin/users/${u.id}`);
                              showToast('User deleted.', 'info');
                            },
                          })
                        }
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete User"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          }}
        />
      );
    }

    // 2. LOST & FOUND TABLE
    if (section === 'lost-found') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search title, species, location, reporter..."
          filters={
            <>
              <select
                value={filterB}
                onChange={(e) => {
                  setFilterB(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Types</option>
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>
              <select
                value={filterA}
                onChange={(e) => {
                  setFilterA(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="resolved">Resolved</option>
              </select>
            </>
          }
          columns={[
            { key: 'post', label: 'Report' },
            { key: 'type', label: 'Type' },
            { key: 'reporter', label: 'Reporter' },
            { key: 'status', label: 'Status' },
            { key: 'date', label: 'Event Date' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No lost & found reports"
          renderRow={(p) => (
            <tr key={p.id} className="transition hover:bg-slate-50/70">
              <td className="px-4 py-3.5">
                <Link
                  to={`/lost-found/${p.id}`}
                  className="inline-flex items-center gap-1 font-bold text-slate-900 hover:text-primary-700"
                >
                  <span className="line-clamp-1 max-w-[240px]">{p.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                </Link>
                <p className="text-xs text-slate-500">
                  {p.species} • {p.location}
                </p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={p.post_type} />
              </td>
              <td className="px-4 py-3.5 text-xs">
                <p className="font-semibold text-slate-800">{p.reporter_name}</p>
                <p className="text-slate-500">{p.reporter_email}</p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={p.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                {p.event_date}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = p.status === 'active' ? 'resolved' : 'active';
                      openConfirm({
                        title: next === 'resolved' ? 'Mark Report Resolved?' : 'Reopen Report?',
                        description: `Update "${p.title}" status to ${next}?`,
                        confirmLabel: next === 'resolved' ? 'Mark Resolved' : 'Reopen',
                        tone: 'primary',
                        onConfirm: async () => {
                          await api.patch(`/admin/lost-found/${p.id}/status`, { status: next });
                          showToast(`Report marked as ${next}.`, 'success');
                        },
                      });
                    }}
                    className="rounded-lg bg-primary-50 px-2.5 py-1.5 text-xs font-bold text-primary-700 hover:bg-primary-100"
                  >
                    {p.status === 'active' ? 'Resolve' : 'Reopen'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openConfirm({
                        title: 'Delete Lost & Found Report?',
                        description: `Permanently delete "${p.title}"?`,
                        confirmLabel: 'Delete',
                        tone: 'danger',
                        onConfirm: async () => {
                          await api.delete(`/admin/lost-found/${p.id}`);
                          showToast('Report deleted.', 'info');
                        },
                      })
                    }
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      );
    }

    // 3. CLAIMS TABLE
    if (section === 'claims') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search pet post, claimant, proof..."
          filters={
            <select
              value={filterA}
              onChange={(e) => {
                setFilterA(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          }
          columns={[
            { key: 'post', label: 'Pet Report' },
            { key: 'claimant', label: 'Claimant' },
            { key: 'proof', label: 'Proof Summary' },
            { key: 'status', label: 'Status' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No ownership claims in queue"
          renderRow={(c) => (
            <tr key={c.id} className="transition hover:bg-slate-50/70">
              <td className="px-4 py-3.5">
                <Link
                  to={`/lost-found/${c.post_id}`}
                  className="font-bold text-slate-900 hover:text-primary-700"
                >
                  {c.post_title}
                </Link>
                <p className="text-xs text-slate-500">
                  Owner: {c.post_owner_name} • {c.species}
                </p>
              </td>
              <td className="px-4 py-3.5 text-xs">
                <p className="font-semibold text-slate-800">{c.claimant_name}</p>
                <p className="text-slate-500">{c.claimant_email}</p>
              </td>
              <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                <p className="line-clamp-2">{c.proof_description}</p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={c.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  {c.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Approve Ownership Claim?',
                            description: `Approve ${c.claimant_name}'s claim for "${c.post_title}"? This will mark the report as reunited.`,
                            confirmLabel: 'Approve Claim',
                            tone: 'primary',
                            showReasonInput: true,
                            reasonLabel: 'Approval Note (optional)',
                            onConfirm: async (reason) => {
                              await api.patch(`/admin/claims/${c.id}/review`, {
                                status: 'approved',
                                reason,
                              });
                              showToast('Ownership claim approved!', 'success');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Reject Ownership Claim?',
                            description: `Reject ${c.claimant_name}'s claim for "${c.post_title}"?`,
                            confirmLabel: 'Reject Claim',
                            tone: 'danger',
                            showReasonInput: true,
                            reasonLabel: 'Rejection Reason (optional)',
                            onConfirm: async (reason) => {
                              await api.patch(`/admin/claims/${c.id}/review`, {
                                status: 'rejected',
                                reason,
                              });
                              showToast('Ownership claim rejected.', 'info');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openConfirm({
                        title: 'Delete Claim Record?',
                        description: 'Permanently remove this ownership claim record?',
                        confirmLabel: 'Delete',
                        tone: 'danger',
                        onConfirm: async () => {
                          await api.delete(`/admin/claims/${c.id}`);
                          showToast('Claim deleted.', 'info');
                        },
                      })
                    }
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      );
    }

    // 4. ADOPTIONS TABLE
    if (section === 'adoptions') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search animal name, applicant..."
          filters={
            <select
              value={filterA}
              onChange={(e) => {
                setFilterA(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          }
          columns={[
            { key: 'animal', label: 'Animal' },
            { key: 'applicant', label: 'Applicant' },
            { key: 'reason', label: 'Application Summary' },
            { key: 'status', label: 'Status' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No adoption applications"
          renderRow={(r) => (
            <tr key={r.id} className="transition hover:bg-slate-50/70">
              <td className="px-4 py-3.5">
                <Link
                  to={`/adoptions/${r.animal_id}`}
                  className="font-bold text-slate-900 hover:text-primary-700"
                >
                  {r.animal_name}
                </Link>
                <p className="text-xs text-slate-500">
                  {r.animal_species} • Listing: {r.animal_status}
                </p>
              </td>
              <td className="px-4 py-3.5 text-xs">
                <p className="font-semibold text-slate-800">{r.applicant_name}</p>
                <p className="text-slate-500">{r.applicant_phone}</p>
              </td>
              <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                <p className="line-clamp-2">{r.reason}</p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={r.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  {r.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Approve Adoption Request?',
                            description: `Approve ${r.applicant_name} to adopt ${r.animal_name}? Competing pending applications will be closed automatically.`,
                            confirmLabel: 'Approve',
                            tone: 'primary',
                            showReasonInput: true,
                            reasonLabel: 'Approval Note (optional)',
                            onConfirm: async (reason) => {
                              await api.patch(`/admin/adoptions/${r.id}/review`, {
                                status: 'approved',
                                reason,
                              });
                              showToast('Adoption application approved!', 'success');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openConfirm({
                            title: 'Reject Adoption Request?',
                            description: `Reject ${r.applicant_name}'s adoption application for ${r.animal_name}?`,
                            confirmLabel: 'Reject',
                            tone: 'danger',
                            showReasonInput: true,
                            reasonLabel: 'Rejection Reason (optional)',
                            onConfirm: async (reason) => {
                              await api.patch(`/admin/adoptions/${r.id}/review`, {
                                status: 'rejected',
                                reason,
                              });
                              showToast('Adoption application rejected.', 'info');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openConfirm({
                        title: 'Delete Adoption Request?',
                        description: 'Permanently delete this adoption request record?',
                        confirmLabel: 'Delete',
                        tone: 'danger',
                        onConfirm: async () => {
                          await api.delete(`/admin/adoptions/${r.id}`);
                          showToast('Adoption request deleted.', 'info');
                        },
                      })
                    }
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      );
    }

    // 5. MARKETPLACE TABLE
    if (section === 'marketplace') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search title, species, seller..."
          filters={
            <>
              <select
                value={filterB}
                onChange={(e) => {
                  setFilterB(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Categories</option>
                <option value="pet">Pet</option>
                <option value="food">Food</option>
                <option value="accessories">Accessories</option>
                <option value="medicine">Medicine</option>
                <option value="other">Other</option>
              </select>
              <select
                value={filterA}
                onChange={(e) => {
                  setFilterA(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="sold">Sold</option>
                <option value="inactive">Inactive</option>
              </select>
            </>
          }
          columns={[
            { key: 'listing', label: 'Listing' },
            { key: 'seller', label: 'Seller' },
            { key: 'price', label: 'Price' },
            { key: 'status', label: 'Status' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No marketplace listings"
          renderRow={(m) => (
            <tr key={m.id} className="transition hover:bg-slate-50/70">
              <td className="px-4 py-3.5">
                <Link
                  to={`/marketplace/${m.id}`}
                  className="inline-flex items-center gap-1 font-bold text-slate-900 hover:text-primary-700"
                >
                  <span className="line-clamp-1 max-w-[240px]">{m.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-slate-400" />
                </Link>
                <p className="text-xs capitalize text-slate-500">
                  {m.category} • {m.species} • {m.location}
                </p>
              </td>
              <td className="px-4 py-3.5 text-xs">
                <p className="font-semibold text-slate-800">{m.seller_name}</p>
                <p className="text-slate-500">{m.seller_email}</p>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 font-bold text-slate-900">
                {Number(m.price) > 0 ? `৳${Number(m.price).toLocaleString('en-US')}` : 'Free'}
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={m.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = m.status === 'active' ? 'inactive' : 'active';
                      openConfirm({
                        title: next === 'inactive' ? 'Deactivate Listing?' : 'Activate Listing?',
                        description: `Set "${m.title}" status to ${next}?`,
                        confirmLabel: next === 'inactive' ? 'Deactivate' : 'Activate',
                        tone: next === 'inactive' ? 'warning' : 'primary',
                        onConfirm: async () => {
                          await api.patch(`/admin/marketplace/${m.id}/status`, { status: next });
                          showToast(`Listing marked as ${next}.`, 'success');
                        },
                      });
                    }}
                    className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                  >
                    {m.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openConfirm({
                        title: 'Delete Marketplace Listing?',
                        description: `Permanently remove "${m.title}"?`,
                        confirmLabel: 'Delete',
                        tone: 'danger',
                        onConfirm: async () => {
                          await api.delete(`/admin/marketplace/${m.id}`);
                          showToast('Marketplace listing deleted.', 'info');
                        },
                      })
                    }
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      );
    }

    // 6. RESCUES TABLE
    if (section === 'rescues') {
      return (
        <AdminDataTable
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search incident, location, reporter..."
          filters={
            <>
              <select
                value={filterB}
                onChange={(e) => {
                  setFilterB(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select
                value={filterA}
                onChange={(e) => {
                  setFilterA(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="all">All Status</option>
                <option value="reported">Reported</option>
                <option value="dispatched">Dispatched</option>
                <option value="rescued">Rescued</option>
                <option value="closed">Closed</option>
              </select>
            </>
          }
          columns={[
            { key: 'incident', label: 'Rescue Case' },
            { key: 'severity', label: 'Severity' },
            { key: 'people', label: 'Reporter / Responder' },
            { key: 'status', label: 'Status' },
            { key: 'actions', label: 'Actions', align: 'right' },
          ]}
          rows={rows}
          loading={tableLoading}
          pagination={pagination}
          onPageChange={setPage}
          emptyTitle="No rescue requests"
          renderRow={(r) => (
            <tr key={r.id} className="transition hover:bg-slate-50/70">
              <td className="px-4 py-3.5">
                <p className="font-bold text-slate-900">{r.title}</p>
                <p className="text-xs text-slate-500">
                  {r.animal_type} • {r.location}
                </p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={r.severity} />
              </td>
              <td className="px-4 py-3.5 text-xs">
                <p className="font-semibold text-slate-800">{r.reporter_name}</p>
                <p className="text-slate-500">
                  Responder: {r.volunteer_name || 'Unassigned'}
                </p>
              </td>
              <td className="px-4 py-3.5">
                <AdminStatusBadge status={r.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-right">
                <div className="inline-flex items-center gap-1.5">
                  {r.status !== 'rescued' && r.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() =>
                        openConfirm({
                          title: 'Mark Animal Rescued?',
                          description: `Update "${r.title}" to Rescued?`,
                          confirmLabel: 'Mark Rescued',
                          tone: 'primary',
                          showReasonInput: true,
                          reasonLabel: 'Field / Vet Note (optional)',
                          onConfirm: async (reason) => {
                            await api.patch(`/admin/rescues/${r.id}/status`, {
                              status: 'rescued',
                              reason,
                            });
                            showToast('Rescue case marked as rescued!', 'success');
                          },
                        })
                      }
                      className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Mark Rescued
                    </button>
                  )}
                  {r.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() =>
                        openConfirm({
                          title: 'Close Rescue Case?',
                          description: `Close "${r.title}"?`,
                          confirmLabel: 'Close Case',
                          tone: 'warning',
                          showReasonInput: true,
                          reasonLabel: 'Closure Note (optional)',
                          onConfirm: async (reason) => {
                            await api.patch(`/admin/rescues/${r.id}/status`, {
                              status: 'closed',
                              reason,
                            });
                            showToast('Rescue case closed.', 'info');
                          },
                        })
                      }
                      className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      Close
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openConfirm({
                        title: 'Delete Rescue Report?',
                        description: `Permanently delete "${r.title}"?`,
                        confirmLabel: 'Delete',
                        tone: 'danger',
                        onConfirm: async () => {
                          await api.delete(`/admin/rescues/${r.id}`);
                          showToast('Rescue report deleted.', 'info');
                        },
                      })
                    }
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      );
    }

    // 7. SHELTERS TABLE
    return (
      <AdminDataTable
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search shelter name, city, manager..."
        filters={
          <>
            <select
              value={filterB}
              onChange={(e) => {
                setFilterB(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Verification</option>
              <option value="true">Verified</option>
              <option value="false">Pending Verification</option>
            </select>
            <select
              value={filterA}
              onChange={(e) => {
                setFilterA(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="full">Full</option>
              <option value="inactive">Inactive</option>
            </select>
          </>
        }
        columns={[
          { key: 'shelter', label: 'Shelter' },
          { key: 'manager', label: 'Manager' },
          { key: 'capacity', label: 'Occupancy' },
          { key: 'verification', label: 'Verification' },
          { key: 'status', label: 'Status' },
          { key: 'actions', label: 'Actions', align: 'right' },
        ]}
        rows={rows}
        loading={tableLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyTitle="No shelters registered"
        renderRow={(s) => (
          <tr key={s.id} className="transition hover:bg-slate-50/70">
            <td className="px-4 py-3.5">
              <p className="font-bold text-slate-900">{s.name}</p>
              <p className="text-xs text-slate-500">
                {s.address}, {s.city}
              </p>
            </td>
            <td className="px-4 py-3.5 text-xs">
              <p className="font-semibold text-slate-800">{s.manager_name}</p>
              <p className="text-slate-500">{s.phone}</p>
            </td>
            <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-slate-700">
              {s.current_occupancy} / {s.capacity}
            </td>
            <td className="px-4 py-3.5">
              <AdminStatusBadge
                status={s.is_verified ? 'verified' : 'unverified'}
                label={s.is_verified ? 'Verified' : 'Pending'}
              />
            </td>
            <td className="px-4 py-3.5">
              <AdminStatusBadge status={s.status} />
            </td>
            <td className="whitespace-nowrap px-4 py-3.5 text-right">
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextVerified = !s.is_verified;
                    openConfirm({
                      title: nextVerified ? 'Verify Shelter?' : 'Revoke Shelter Verification?',
                      description: nextVerified
                        ? `Mark "${s.name}" as an officially verified PawRescue BD shelter?`
                        : `Remove verified status from "${s.name}"?`,
                      confirmLabel: nextVerified ? 'Verify Shelter' : 'Unverify',
                      tone: nextVerified ? 'primary' : 'warning',
                      onConfirm: async () => {
                        await api.patch(`/admin/shelters/${s.id}/verify`, {
                          is_verified: nextVerified,
                        });
                        showToast(
                          nextVerified ? 'Shelter verified!' : 'Shelter unverified.',
                          'success'
                        );
                      },
                    });
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                    s.is_verified
                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {s.is_verified ? (
                    <>
                      <ShieldOff className="h-3.5 w-3.5" />
                      <span>Unverify</span>
                    </>
                  ) : (
                    <>
                      <BadgeCheck className="h-3.5 w-3.5" />
                      <span>Verify</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openConfirm({
                      title: 'Delete Shelter?',
                      description: `Permanently delete "${s.name}" and its sheltered animal records?`,
                      confirmLabel: 'Delete',
                      tone: 'danger',
                      onConfirm: async () => {
                        await api.delete(`/admin/shelters/${s.id}`);
                        showToast('Shelter deleted.', 'info');
                      },
                    })
                  }
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </td>
          </tr>
        )}
      />
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-100/80">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5 text-base font-extrabold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
              <PawPrint className="h-5 w-5" />
            </span>
            <div>
              <span className="block leading-none">PawRescue BD</span>
              <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Admin Console
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            const count = item.badgeKey ? getBadgeCount(item.badgeKey) : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </span>
                {count > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Admin / {activeNav.label}
              </p>
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                {activeNav.label} {section === 'overview' ? 'Dashboard' : 'Management'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${statsLoading || tableLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white">
                {adminInitials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-bold leading-tight text-slate-900">{user?.name}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-primary-700">
                  Administrator
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Active Section Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          {renderSectionContent()}
        </main>
      </div>

      {/* Global Confirmation Modal */}
      <AdminConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel={confirmState.confirmLabel}
        tone={confirmState.tone}
        showReasonInput={confirmState.showReasonInput}
        reasonLabel={confirmState.reasonLabel}
        reasonPlaceholder={confirmState.reasonPlaceholder}
        loading={actionBusy}
        onCancel={() => !actionBusy && setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={runConfirmedAction}
      />
    </div>
  );
}
