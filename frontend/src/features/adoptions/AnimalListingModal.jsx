import { useEffect, useState } from 'react';
import { AlertCircle, Camera, Trash2, UploadCloud, X } from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const SPECIES_LIST = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

const EMPTY_FORM = {
  name: '',
  species: 'Dog',
  breed: '',
  age_group: 'young',
  age_label: '',
  gender: 'unknown',
  size: 'medium',
  color: '',
  location: '',
  city: '',
  shelter_name: '',
  vaccinated: true,
  neutered: false,
  health_status: 'Healthy & Active',
  temperament: '',
  adoption_fee: '0',
  description: '',
  status: 'available',
  image_url: '',
};

export default function AnimalListingModal({ isOpen, onClose, editingAnimal, onSaved }) {
  const { showToast } = useToast();
  const isEdit = Boolean(editingAnimal);

  const [formData, setFormData] = useState(EMPTY_FORM);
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
        name: editingAnimal.name || '',
        species: editingAnimal.species || 'Dog',
        breed: editingAnimal.breed || '',
        age_group: editingAnimal.age_group || 'young',
        age_label: editingAnimal.age_label || '',
        gender: editingAnimal.gender || 'unknown',
        size: editingAnimal.size || 'medium',
        color: editingAnimal.color || '',
        location: editingAnimal.location || '',
        city: editingAnimal.city || '',
        shelter_name: editingAnimal.shelter_name || '',
        vaccinated: Boolean(editingAnimal.vaccinated),
        neutered: Boolean(editingAnimal.neutered),
        health_status: editingAnimal.health_status || 'Healthy',
        temperament: editingAnimal.temperament || '',
        adoption_fee: String(editingAnimal.adoption_fee ?? 0),
        description: editingAnimal.description || '',
        status: editingAnimal.status || 'available',
        image_url: '',
      });
      setImagePreview(editingAnimal.image_url || '');
    } else {
      setFormData(EMPTY_FORM);
      setImagePreview('');
    }
  }, [isOpen, editingAnimal]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Only JPG, PNG, WEBP, or GIF images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5MB or smaller.');
      return;
    }
    setError('');
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview('');
    setRemoveImage(true);
    setFormData((prev) => ({ ...prev, image_url: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        if (typeof val === 'boolean') {
          payload.append(key, String(val));
        } else if (val !== undefined && val !== null && String(val).trim() !== '') {
          payload.append(key, String(val).trim());
        }
      });

      if (imageFile) {
        payload.append('image', imageFile);
      } else if (removeImage) {
        payload.append('remove_image', 'true');
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const response = isEdit
        ? await api.put(`/adoptions/animals/${editingAnimal.id}`, payload, config)
        : await api.post('/adoptions/animals', payload, config);

      showToast(
        isEdit ? 'Animal listing updated!' : 'New adoptable animal published!',
        'success'
      );
      if (onSaved) onSaved(response.data?.data?.animal);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save animal listing.');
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
              {isEdit ? `Edit ${editingAnimal.name}` : 'Add Adoptable Animal'}
            </h2>
            <p className="text-xs text-slate-500">
              Provide accurate health, temperament, and shelter details for prospective adopters.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Photo Upload */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Camera className="h-3.5 w-3.5 text-primary-600" />
              <span>Animal Photo</span>
            </label>

            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Animal preview"
                  className="max-h-56 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5">
                  <span className="truncate text-xs font-medium text-slate-600">
                    {imageFile ? imageFile.name : 'Current photo'}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      Replace
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition hover:border-primary-500 hover:bg-primary-50/30">
                <UploadCloud className="h-6 w-6 text-primary-600" />
                <span className="mt-2 text-xs font-semibold text-slate-700">
                  Click to upload photo (JPG, PNG, WEBP up to 5MB)
                </span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Animal Name <span className="text-rose-500">*</span>
              </label>
              <input
                name="name"
                required
                minLength={2}
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Bella"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                {SPECIES_LIST.map((sp) => (
                  <option key={sp} value={sp}>
                    {sp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Breed</label>
              <input
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                placeholder="e.g., Desi Mix"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Age Group</label>
              <select
                name="age_group"
                value={formData.age_group}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="baby">Baby</option>
                <option value="young">Young</option>
                <option value="adult">Adult</option>
                <option value="senior">Senior</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Age Label</label>
              <input
                name="age_label"
                value={formData.age_label}
                onChange={handleChange}
                placeholder="e.g., 10 months"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="unknown">Unknown</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Size</label>
              <select
                name="size"
                value={formData.size}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Color</label>
              <input
                name="color"
                value={formData.color}
                onChange={handleChange}
                placeholder="e.g., Ginger & White"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Location <span className="text-rose-500">*</span>
              </label>
              <input
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Mirpur 10"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="e.g., Dhaka"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Shelter Name</label>
              <input
                name="shelter_name"
                value={formData.shelter_name}
                onChange={handleChange}
                placeholder="e.g., PawRescue Dhaka Care"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Health Status</label>
              <input
                name="health_status"
                value={formData.health_status}
                onChange={handleChange}
                placeholder="Healthy, Dewormed"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Adoption Fee (BDT)
              </label>
              <input
                name="adoption_fee"
                type="number"
                min="0"
                step="50"
                value={formData.adoption_fee}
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
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              >
                <option value="available">Available</option>
                <option value="pending">Pending</option>
                <option value="adopted">Adopted</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl bg-slate-50 px-4 py-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                name="vaccinated"
                checked={formData.vaccinated}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span>Vaccinated</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                name="neutered"
                checked={formData.neutered}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span>Spayed / Neutered</span>
            </label>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Temperament</label>
            <input
              name="temperament"
              value={formData.temperament}
              onChange={handleChange}
              placeholder="e.g., Gentle, house-trained, loves kids and other cats"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Animal Bio &amp; Story <span className="text-rose-500">*</span>
            </label>
            <textarea
              name="description"
              required
              minLength={15}
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Share rescue background, diet preferences, ideal home environment..."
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
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Save Changes'
                : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
