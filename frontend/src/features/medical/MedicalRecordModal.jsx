import { useEffect, useState } from 'react';
import { AlertCircle, Stethoscope, X } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const todayStr = () => new Date().toISOString().split('T')[0];

export default function MedicalRecordModal({
  isOpen,
  onClose,
  animals,
  defaultAnimalId,
  editingRecord,
  onSaved,
}) {
  const { showToast } = useToast();
  const isEdit = Boolean(editingRecord);

  const [formData, setFormData] = useState({
    animal_id: '',
    record_type: 'vaccination',
    title: '',
    vet_name: '',
    clinic_name: '',
    treatment_date: todayStr(),
    next_due_date: '',
    medication: '',
    cost: '0',
    status: 'completed',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingRecord) {
      setFormData({
        animal_id: String(editingRecord.animal_id || ''),
        record_type: editingRecord.record_type || 'vaccination',
        title: editingRecord.title || '',
        vet_name: editingRecord.vet_name || '',
        clinic_name: editingRecord.clinic_name || '',
        treatment_date: editingRecord.treatment_date || todayStr(),
        next_due_date: editingRecord.next_due_date || '',
        medication: editingRecord.medication || '',
        cost: String(editingRecord.cost ?? 0),
        status: editingRecord.status || 'completed',
        notes: editingRecord.notes || '',
      });
    } else {
      setFormData({
        animal_id: String(defaultAnimalId || animals[0]?.id || ''),
        record_type: 'vaccination',
        title: '',
        vet_name: '',
        clinic_name: '',
        treatment_date: todayStr(),
        next_due_date: '',
        medication: '',
        cost: '0',
        status: 'completed',
        notes: '',
      });
    }
  }, [isOpen, editingRecord, defaultAnimalId, animals]);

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
        animal_id: Number(formData.animal_id),
        cost: Number(formData.cost || 0),
        next_due_date: formData.next_due_date || null,
      };
      if (isEdit) {
        await api.put(`/medical-records/${editingRecord.id}`, payload);
        showToast('Medical record updated!', 'success');
      } else {
        await api.post('/medical-records', payload);
        showToast('Medical record saved!', 'success');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save medical record.');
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
      <div className="animate-fade-in max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {isEdit ? 'Edit Medical Record' : 'Add Vaccination / Treatment Log'}
              </h2>
              <p className="text-xs text-slate-500">
                Record vet notes and optional next due date for automated reminders.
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Sheltered Animal <span className="text-rose-500">*</span>
              </label>
              <select
                name="animal_id"
                required
                value={formData.animal_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="">Select animal...</option>
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species} — {a.shelter_name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Record Type</label>
              <select
                name="record_type"
                value={formData.record_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="vaccination">Vaccination</option>
                <option value="treatment">Treatment</option>
                <option value="checkup">Routine Checkup</option>
                <option value="deworming">Deworming</option>
                <option value="surgery">Surgery / Spay-Neuter</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Procedure / Vaccine Title <span className="text-rose-500">*</span>
            </label>
            <input
              name="title"
              required
              minLength={3}
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Anti-Rabies Vaccine Dose 1 or Wound Dressing"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Veterinarian Name <span className="text-rose-500">*</span>
              </label>
              <input
                name="vet_name"
                required
                value={formData.vet_name}
                onChange={handleChange}
                placeholder="Dr. Farhana Rahman"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Vet Clinic</label>
              <input
                name="clinic_name"
                value={formData.clinic_name}
                onChange={handleChange}
                placeholder="Dhaka Central Vet Care"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Treatment Date <span className="text-rose-500">*</span>
              </label>
              <input
                name="treatment_date"
                type="date"
                required
                value={formData.treatment_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Next Due Date
              </label>
              <input
                name="next_due_date"
                type="date"
                value={formData.next_due_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500"
              >
                <option value="completed">Completed</option>
                <option value="ongoing">Ongoing</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Medication / Dose</label>
              <input
                name="medication"
                value={formData.medication}
                onChange={handleChange}
                placeholder="e.g., Nobivac Rabies 1ml"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Cost (BDT ৳)</label>
              <input
                name="cost"
                type="number"
                min="0"
                step="50"
                value={formData.cost}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Clinical Notes</label>
            <textarea
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Observations, side effects to monitor, follow-up instructions..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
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
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Medical Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
