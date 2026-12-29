import { useEffect, useState } from 'react';
import { AlertCircle, Building2, X } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  name: '',
  city: '',
  address: '',
  phone: '',
  email: '',
  capacity: '30',
  status: 'active',
  description: '',
};

export default function ShelterModal({ isOpen, onClose, editingShelter, onSaved }) {
  const { showToast } = useToast();
  const isEdit = Boolean(editingShelter);

  const [formData, setFormData] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingShelter) {
      setFormData({
        name: editingShelter.name || '',
        city: editingShelter.city || '',
        address: editingShelter.address || '',
        phone: editingShelter.phone || '',
        email: editingShelter.email || '',
        capacity: String(editingShelter.capacity ?? 20),
        status: editingShelter.status || 'active',
        description: editingShelter.description || '',
      });
    } else {
      setFormData(EMPTY);
    }
  }, [isOpen, editingShelter]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        capacity: Number(formData.capacity),
      };
      if (isEdit) {
        await api.put(`/shelters/${editingShelter.id}`, payload);
        showToast('Shelter details updated!', 'success');
      } else {
        await api.post('/shelters', payload);
        showToast('New shelter registered!', 'success');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save shelter.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-fade-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {isEdit ? 'Edit Shelter' : 'Register New Shelter'}
              </h2>
              <p className="text-xs text-slate-500">
                Configure capacity, location, and contact details.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Shelter Name <span className="text-rose-500">*</span>
            </label>
            <input
              name="name"
              required
              minLength={3}
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., PawRescue Dhaka Care Center"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                name="city"
                required
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g., Dhaka"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Phone <span className="text-rose-500">*</span>
              </label>
              <input
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="+880 1XXX-XXXXXX"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Full Address <span className="text-rose-500">*</span>
            </label>
            <input
              name="address"
              required
              value={formData.address}
              onChange={handleChange}
              placeholder="House, road, sector, area"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="shelter@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Animal Capacity <span className="text-rose-500">*</span>
              </label>
              <input
                name="capacity"
                type="number"
                min="1"
                max="5000"
                required
                value={formData.capacity}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="active">Active</option>
                <option value="full">Full</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Facilities, isolation wards, vet hours, species accepted..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Register Shelter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
