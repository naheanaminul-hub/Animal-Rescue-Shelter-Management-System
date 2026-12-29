import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  MapPin,
  Package,
  PawPrint,
  Phone,
  Pill,
  ShoppingBag,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const SPECIES_LIST = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Fish', 'Other'];

const CATEGORIES = [
  { id: 'pet', label: 'Pet Listing', icon: PawPrint },
  { id: 'food', label: 'Pet Food', icon: ShoppingBag },
  { id: 'accessories', label: 'Accessories', icon: Package },
  { id: 'medicine', label: 'Care & Medicine', icon: Pill },
  { id: 'other', label: 'Other', icon: Sparkles },
];

export default function MarketplaceFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    category: 'pet',
    species: 'Cat',
    breed: '',
    age_label: '',
    gender: 'unknown',
    vaccinated: false,
    price: '0',
    negotiable: true,
    location: '',
    city: '',
    contact_phone: user?.phone || '',
    description: '',
    status: 'active',
    image_url: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [loadingListing, setLoadingListing] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    let isMounted = true;

    const loadListing = async () => {
      try {
        const response = await api.get(`/marketplace/${id}`);
        const listing = response.data?.data?.listing;
        if (!listing) {
          setError('Listing not found.');
          return;
        }
        if (listing.seller_id !== user?.id && user?.role !== 'admin') {
          setError('You do not have permission to edit this listing.');
          return;
        }
        if (isMounted) {
          setFormData({
            title: listing.title || '',
            category: listing.category || 'pet',
            species: listing.species || 'Cat',
            breed: listing.breed || '',
            age_label: listing.age_label || '',
            gender: listing.gender || 'unknown',
            vaccinated: Boolean(listing.vaccinated),
            price: String(listing.price ?? 0),
            negotiable: Boolean(listing.negotiable),
            location: listing.location || '',
            city: listing.city || '',
            contact_phone: listing.contact_phone || '',
            description: listing.description || '',
            status: listing.status || 'active',
            image_url: '',
          });
          if (listing.image_url) setImagePreview(listing.image_url);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Unable to load listing for editing.');
        }
      } finally {
        if (isMounted) setLoadingListing(false);
      }
    };

    loadListing();
    return () => {
      isMounted = false;
    };
  }, [id, isEditMode, user]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid JPG, PNG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5MB or smaller.');
      return;
    }
    setError('');
    setImageFile(file);
    setRemoveExistingImage(false);
    setFormData((prev) => ({ ...prev, image_url: '' }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    setImagePreview('');
    setRemoveExistingImage(true);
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
      } else if (removeExistingImage) {
        payload.append('remove_image', 'true');
      }

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      const response = isEditMode
        ? await api.put(`/marketplace/${id}`, payload, config)
        : await api.post('/marketplace', payload, config);

      const saved = response.data?.data?.listing;
      showToast(
        isEditMode ? 'Listing updated successfully!' : 'Listing published to Pet Marketplace!',
        'success'
      );
      navigate(saved ? `/marketplace/${saved.id}` : '/marketplace', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save listing. Please verify your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingListing) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6 pb-10">
      <div>
        <Link
          to={isEditMode ? `/marketplace/${id}` : '/marketplace'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isEditMode ? 'Back to Listing' : 'Back to Pet Marketplace'}</span>
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {isEditMode ? 'Edit Marketplace Listing' : 'Post a Marketplace Listing'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share clear photos, honest details, and fair pricing with the PawRescue BD community.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            1. Listing Category
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const selected = formData.category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, category: cat.id }))}
                  className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 px-3 py-3.5 text-center transition ${
                    selected
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-xs font-bold">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Upload */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
              <Camera className="h-4 w-4 text-primary-600" />
              <span>2. Listing Photo</span>
            </h2>
            <span className="text-xs text-slate-400">JPG, PNG, WEBP up to 5MB</span>
          </div>

          <div className="mt-4">
            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Listing preview"
                  className="max-h-72 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
                  <span className="truncate text-xs font-medium text-slate-600">
                    {imageFile ? imageFile.name : 'Current listing photo'}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      Replace
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition hover:border-primary-500 hover:bg-primary-50/30">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Click to upload a photo
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Clear well-lit photos receive significantly more responses
                </p>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>

          {!imageFile && (
            <div className="mt-4">
              <label
                htmlFor="mp-image-url"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Or paste an image URL (optional)</span>
              </label>
              <input
                id="mp-image-url"
                name="image_url"
                type="url"
                value={formData.image_url}
                onChange={(e) => {
                  handleChange(e);
                  if (e.target.value.trim()) {
                    setImagePreview(e.target.value.trim());
                    setRemoveExistingImage(false);
                  }
                }}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            3. Listing Information
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Title <span className="text-rose-500">*</span>
              </label>
              <input
                name="title"
                required
                minLength={4}
                value={formData.title}
                onChange={handleChange}
                placeholder={
                  formData.category === 'pet'
                    ? 'e.g., Vaccinated Persian Kitten — Litter Trained'
                    : 'e.g., Premium Cat Carrier & Scratching Post Bundle'
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Species / For Pet Type <span className="text-rose-500">*</span>
                </label>
                <select
                  name="species"
                  value={formData.species}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                >
                  {SPECIES_LIST.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Breed / Brand
                </label>
                <input
                  name="breed"
                  value={formData.breed}
                  onChange={handleChange}
                  placeholder={formData.category === 'pet' ? 'e.g., Persian, Labrador' : 'e.g., Royal Canin'}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            {formData.category === 'pet' && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Age</label>
                  <input
                    name="age_label"
                    value={formData.age_label}
                    onChange={handleChange}
                    placeholder="e.g., 4 months"
                    className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  >
                    <option value="unknown">Unknown</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>

                <div className="flex items-end pb-2.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      name="vaccinated"
                      checked={formData.vaccinated}
                      onChange={handleChange}
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span>Vaccinated</span>
                  </label>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Price (BDT ৳) <span className="text-rose-500">*</span>
                </label>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="50"
                  required
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div className="flex items-end pb-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    name="negotiable"
                    checked={formData.negotiable}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span>Price Negotiable</span>
                </label>
              </div>

              {isEditMode && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  >
                    <option value="active">Available</option>
                    <option value="sold">Sold</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Location & Contact */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            4. Location, Description &amp; Contact
          </h2>

          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Area / Location <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g., Uttara Sector 7"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">City</label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Dhaka"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Contact Phone
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    name="contact_phone"
                    type="tel"
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                name="description"
                required
                minLength={12}
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Include health details, diet, vaccination card info, item condition, or pickup preferences..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link
            to={isEditMode ? `/marketplace/${id}` : '/marketplace'}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
          >
            {submitting
              ? isEditMode
                ? 'Saving Changes...'
                : 'Publishing...'
              : isEditMode
              ? 'Save Changes'
              : 'Publish Listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
