import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Camera,
  HeartHandshake,
  Image as ImageIcon,
  MapPin,
  Phone,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const SPECIES_LIST = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function LostFoundFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    post_type: 'lost',
    title: '',
    pet_name: '',
    species: 'Dog',
    breed: '',
    color: '',
    gender: 'unknown',
    age_estimate: '',
    location: '',
    city: '',
    event_date: getTodayDate(),
    description: '',
    contact_phone: user?.phone || '',
    reward: '',
    image_url: '',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [removeExistingImage, setRemoveExistingImage] = useState(false);

  const [loadingPost, setLoadingPost] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

    let isMounted = true;
    const loadExisting = async () => {
      try {
        const response = await api.get(`/lost-found/${id}`);
        const post = response.data?.data?.post;
        if (!post) {
          setError('Report not found.');
          return;
        }
        if (post.user_id !== user?.id && user?.role !== 'admin') {
          setError('You do not have permission to edit this report.');
          return;
        }
        if (isMounted) {
          setFormData({
            post_type: post.post_type || 'lost',
            title: post.title || '',
            pet_name: post.pet_name || '',
            species: post.species || 'Dog',
            breed: post.breed || '',
            color: post.color || '',
            gender: post.gender || 'unknown',
            age_estimate: post.age_estimate || '',
            location: post.location || '',
            city: post.city || '',
            event_date: post.event_date || getTodayDate(),
            description: post.description || '',
            contact_phone: post.contact_phone || '',
            reward: post.reward || '',
            image_url: '',
          });
          if (post.image_url) {
            setImagePreview(post.image_url);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load report for editing.');
        }
      } finally {
        if (isMounted) setLoadingPost(false);
      }
    };

    loadExisting();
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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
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
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null && String(value).trim() !== '') {
          payload.append(key, String(value).trim());
        }
      });

      if (imageFile) {
        payload.append('image', imageFile);
      } else if (removeExistingImage) {
        payload.append('remove_image', 'true');
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
      };

      const response = isEditMode
        ? await api.put(`/lost-found/${id}`, payload, config)
        : await api.post('/lost-found', payload, config);

      const savedPost = response.data?.data?.post;
      showToast(
        isEditMode ? 'Report updated successfully!' : 'Report published to Lost & Found board!',
        'success'
      );
      navigate(savedPost ? `/lost-found/${savedPost.id}` : '/lost-found', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save your report. Please check the fields.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" />
      </div>
    );
  }

  const isLost = formData.post_type === 'lost';

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <div>
        <Link
          to={isEditMode ? `/lost-found/${id}` : '/lost-found'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-primary-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isEditMode ? 'Back to Report' : 'Back to Lost & Found'}</span>
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {isEditMode ? 'Edit Lost & Found Report' : 'Post a Missing or Found Pet'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Clear photos, accurate locations, and distinctive markings dramatically improve reunion
          chances.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Report Type Selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            1. Report Type
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, post_type: 'lost' }))}
              className={`flex items-start gap-3.5 rounded-xl border-2 p-4 text-left transition ${
                isLost
                  ? 'border-rose-500 bg-rose-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  isLost ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Search className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">I Lost a Pet</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Alert neighbors and shelters about your missing companion.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, post_type: 'found' }))}
              className={`flex items-start gap-3.5 rounded-xl border-2 p-4 text-left transition ${
                !isLost
                  ? 'border-primary-600 bg-primary-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  !isLost ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">I Found a Pet</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Help an animal safely reunite with its searching family.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Photo Upload Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500">
              <Camera className="h-4 w-4 text-primary-600" />
              <span>2. Animal Photo</span>
            </h2>
            <span className="text-xs text-slate-400">JPG, PNG, WEBP up to 5MB</span>
          </div>

          <div className="mt-4">
            {imagePreview ? (
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                <img
                  src={imagePreview}
                  alt="Uploaded preview"
                  className="max-h-80 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-3">
                  <span className="truncate text-xs font-medium text-slate-600">
                    {imageFile ? imageFile.name : 'Current report photo'}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                      Replace
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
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
                  Click to upload a clear photo of the animal
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  A front-facing or full-body photo works best for community recognition
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {!imageFile && (
            <div className="mt-4">
              <label
                htmlFor="image_url"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Or paste an image URL (optional)</span>
              </label>
              <input
                id="image_url"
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
                placeholder="https://example.com/pet-photo.jpg"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          )}
        </div>

        {/* Animal Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            3. Animal Details
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-700">
                Report Headline <span className="text-rose-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                minLength={4}
                value={formData.title}
                onChange={handleChange}
                placeholder={
                  isLost
                    ? 'e.g., Missing Golden Retriever near Dhanmondi Lake'
                    : 'e.g., Found small white Persian cat near Gulshan 2'
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="species" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Species <span className="text-rose-500">*</span>
                </label>
                <select
                  id="species"
                  name="species"
                  value={formData.species}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                >
                  {SPECIES_LIST.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pet_name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Pet Name <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="pet_name"
                  name="pet_name"
                  type="text"
                  value={formData.pet_name}
                  onChange={handleChange}
                  placeholder="e.g., Milo"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="breed" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Breed
                </label>
                <input
                  id="breed"
                  name="breed"
                  type="text"
                  value={formData.breed}
                  onChange={handleChange}
                  placeholder="e.g., Labrador, Local, Persian"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>

              <div>
                <label htmlFor="color" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Color / Markings
                </label>
                <input
                  id="color"
                  name="color"
                  type="text"
                  value={formData.color}
                  onChange={handleChange}
                  placeholder="e.g., Golden brown with white paws"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="gender" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="unknown">Unknown</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="age_estimate"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Estimated Age
                </label>
                <input
                  id="age_estimate"
                  name="age_estimate"
                  type="text"
                  value={formData.age_estimate}
                  onChange={handleChange}
                  placeholder="e.g., 2 years, Puppy, Kitten"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Location, Date & Contact */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            4. Location, Date &amp; Contact
          </h2>

          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-slate-700">
                  {isLost ? 'Last Seen Location' : 'Found Location'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="location"
                    name="location"
                    type="text"
                    required
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Street, landmark, or neighborhood"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-slate-700">
                  City / District
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g., Dhaka"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event_date"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  {isLost ? 'Date Lost' : 'Date Found'} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="event_date"
                    name="event_date"
                    type="date"
                    required
                    max={getTodayDate()}
                    value={formData.event_date}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact_phone"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Contact Phone
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="contact_phone"
                    name="contact_phone"
                    type="tel"
                    value={formData.contact_phone}
                    onChange={handleChange}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
              </div>
            </div>

            {isLost && (
              <div>
                <label htmlFor="reward" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Reward Offered <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  id="reward"
                  name="reward"
                  type="text"
                  value={formData.reward}
                  onChange={handleChange}
                  placeholder="e.g., 5,000 BDT or Safe Return Reward"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                required
                minLength={10}
                rows={4}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe collar color, temperament, unique marks, health condition, or circumstances when lost/found..."
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            to={isEditMode ? `/lost-found/${id}` : '/lost-found'}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? isEditMode
                ? 'Saving Changes...'
                : 'Publishing Report...'
              : isEditMode
              ? 'Save Changes'
              : 'Publish Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
