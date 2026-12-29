import { useEffect, useState } from 'react';
import { AlertCircle, Camera, Trash2, UploadCloud, X } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const SPECIES_LIST = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Cow / Goat', 'Wildlife', 'Other'];
const todayStr = () => new Date().toISOString().split('T')[0];

export default function ShelterAnimalModal({
  isOpen,
  onClose,
  shelters,
  linkableRescues,
  editingAnimal,
  defaultShelterId,
  onSaved,
}) {
  const { showToast } = useToast();
  const isEdit = Boolean(editingAnimal);

  const [formData, setFormData] = useState({
    shelter_id: '',
    rescue_report_id: '',
    name: '',
    species: 'Dog',
    breed: '',
    age_label: '',
    gender: 'unknown',
    color: '',
    intake_date: todayStr(),
    health_status: 'healthy',
    care_status: 'in_shelter',
    kennel_code: '',
    notes: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setImageFile(null);
    setRemoveImage(false);

    if (editingAnimal) {
      setFormData({
        shelter_id: String(editingAnimal.shelter_id || ''),
        rescue_report_id: editingAnimal.rescue_report_id ? String(editingAnimal.rescue_report_id) : '',
        name: editingAnimal.name || '',
        species: editingAnimal.species || 'Dog',
        breed: editingAnimal.breed || '',
        age_label: editingAnimal.age_label || '',
        gender: editingAnimal.gender || 'unknown',
        color: editingAnimal.color || '',
        intake_date: editingAnimal.intake_date || todayStr(),
        health_status: editingAnimal.health_status || 'healthy',
        care_status: editingAnimal.care_status || 'in_shelter',
        kennel_code: editingAnimal.kennel_code || '',
        notes: editingAnimal.notes || '',
      });
      setImagePreview(editingAnimal.image_url || '');
    } else {
      setFormData({
        shelter_id: String(defaultShelterId || shelters[0]?.id || ''),
        rescue_report_id: '',
        name: '',
        species: 'Dog',
        breed: '',
        age_label: '',
        gender: 'unknown',
        color: '',
        intake_date: todayStr(),
        health_status: 'healthy',
        care_status: 'in_shelter',
        kennel_code: '',
        notes: '',
      });
      setImagePreview('');
    }
  }, [isOpen, editingAnimal, defaultShelterId, shelters]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photo size must be 5MB or smaller.');
      return;
    }
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v !== undefined && v !== null && String(v).trim() !== '') {
          payload.append(k, String(v).trim());
        } else if (k === 'rescue_report_id' && isEdit) {
          payload.append(k, '');
        }
      });
      if (imageFile) {
        payload.append('image', imageFile);
      } else if (removeImage) {
        payload.append('remove_image', 'true');
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (isEdit) {
        await api.put(`/shelters/animals/${editingAnimal.id}`, payload, config);
        showToast('Sheltered animal record updated!', 'success');
      } else {
        await api.post('/shelters/animals', payload, config);
        showToast('Animal admitted to shelter successfully!', 'success');
      }
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save shelter animal record.');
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
      <div className="animate-fade-in max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {isEdit ? `Edit ${editingAnimal.name}` : 'Record Shelter Animal Intake'}
            </h2>
            <p className="text-xs text-slate-500">
              Assign shelter kennel, health status, and optionally link a rescue case.
            </p>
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

          {/* Photo */}
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Camera className="h-3.5 w-3.5 text-primary-600" />
              <span>Animal Photo</span>
            </span>
            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-48 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2">
                  <span className="truncate text-xs text-slate-500">
                    {imageFile ? imageFile.name : 'Current photo'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                      setRemoveImage(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 py-5 text-xs font-semibold text-slate-600 transition hover:border-primary-500 hover:bg-primary-50/30">
                <UploadCloud className="h-5 w-5 text-primary-600" />
                <span>Upload animal photo (optional, max 5MB)</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Shelter <span className="text-rose-500">*</span>
              </label>
              <select
                name="shelter_id"
                required
                value={formData.shelter_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="">Select shelter...</option>
                {shelters.map((sh) => (
                  <option key={sh.id} value={sh.id}>
                    {sh.name} ({sh.current_occupancy}/{sh.capacity})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Link Rescued Case (Optional)
              </label>
              <select
                name="rescue_report_id"
                value={formData.rescue_report_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="">None (Direct intake)</option>
                {linkableRescues.map((r) => (
                  <option key={r.id} value={r.id}>
                    #{r.id} — {r.title} ({r.status})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Name <span className="text-rose-500">*</span>
              </label>
              <input
                name="name"
                required
                minLength={2}
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Rocky"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Species <span className="text-rose-500">*</span>
              </label>
              <select
                name="species"
                value={formData.species}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                {SPECIES_LIST.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Kennel / Ward</label>
              <input
                name="kennel_code"
                value={formData.kennel_code}
                onChange={handleChange}
                placeholder="e.g., K-12, Ward B"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Breed</label>
              <input
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                placeholder="Desi / Mixed"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Age</label>
              <input
                name="age_label"
                value={formData.age_label}
                onChange={handleChange}
                placeholder="1.5 years"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500"
              >
                <option value="unknown">Unknown</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Intake Date</label>
              <input
                name="intake_date"
                type="date"
                value={formData.intake_date}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Health Status</label>
              <select
                name="health_status"
                value={formData.health_status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="healthy">Healthy</option>
                <option value="under_treatment">Under Treatment</option>
                <option value="recovering">Recovering</option>
                <option value="critical">Critical Care</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Care Status</label>
              <select
                name="care_status"
                value={formData.care_status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500"
              >
                <option value="in_shelter">In Shelter (Occupies Slot)</option>
                <option value="fostered">Fostered</option>
                <option value="adopted">Adopted</option>
                <option value="released">Released</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Care &amp; Diet Notes</label>
            <textarea
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Diet schedule, temperament, special medical watch items..."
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
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Complete Intake'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
