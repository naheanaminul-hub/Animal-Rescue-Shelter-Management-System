import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Phone,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function OwnershipClaimModal({ post, isOpen, onClose, onSubmitted }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [proofDescription, setProofDescription] = useState('');
  const [identifyingMarks, setIdentifyingMarks] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setContactPhone(user?.phone || '');
  }, [user]);

  useEffect(() => {
    return () => {
      if (proofPreview && proofPreview.startsWith('blob:')) {
        URL.revokeObjectURL(proofPreview);
      }
    };
  }, [proofPreview]);

  if (!isOpen || !post) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a JPG, PNG, WEBP, or GIF proof photo.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Proof photo must be 5MB or smaller.');
      return;
    }
    setError('');
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const handleClearPhoto = () => {
    setProofFile(null);
    setProofPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (proofDescription.trim().length < 15) {
      setError('Please describe your proof of ownership in at least 15 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('post_id', String(post.id));
      formData.append('proof_description', proofDescription.trim());
      if (identifyingMarks.trim()) {
        formData.append('identifying_marks', identifyingMarks.trim());
      }
      if (contactPhone.trim()) {
        formData.append('contact_phone', contactPhone.trim());
      }
      if (proofFile) {
        formData.append('proof_image', proofFile);
      }

      const response = await api.post('/claims', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const createdClaim = response.data?.data?.claim;
      showToast('Ownership claim submitted for verification!', 'success');
      setProofDescription('');
      setIdentifyingMarks('');
      setProofFile(null);
      setProofPreview('');
      if (onSubmitted) onSubmitted(createdClaim);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not submit ownership claim. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isFoundPost = post.post_type === 'found';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <div className="animate-fade-in max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 id="claim-modal-title" className="text-lg font-extrabold text-slate-900">
                {isFoundPost ? 'Submit Ownership Claim' : 'Report Pet Match / Claim Reunion'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Provide verifying details so the reporter can safely confirm ownership.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Post Context Strip */}
        <div className="flex items-center gap-3.5 border-b border-slate-100 bg-slate-50/80 px-6 py-3.5">
          {post.image_url ? (
            <img
              src={post.image_url}
              alt={post.title}
              className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
              <Camera className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{post.title}</p>
            <p className="truncate text-xs text-slate-500">
              {post.species} • {post.location}
              {post.city ? `, ${post.city}` : ''}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="claim-proof"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Proof of Ownership &amp; Verification Story <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="claim-proof"
              rows={4}
              required
              minLength={15}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="Explain how you can verify this pet belongs to you (e.g., responds to a specific name, vet clinic name, vaccination details, collar history, when and where it went missing)..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="claim-marks"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Unique Identifying Marks
              </label>
              <div className="relative">
                <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="claim-marks"
                  type="text"
                  value={identifyingMarks}
                  onChange={(e) => setIdentifyingMarks(e.target.value)}
                  placeholder="Scar, birthmark, tag, chip ID"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="claim-phone"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Contact Phone
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="claim-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">
              Supporting Proof Photo <span className="font-normal text-slate-400">(optional)</span>
            </span>

            {proofPreview ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={proofPreview}
                  alt="Proof preview"
                  className="max-h-48 w-full object-contain bg-slate-900/5"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3.5 py-2">
                  <span className="truncate text-xs font-medium text-slate-600">
                    {proofFile?.name}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition hover:border-primary-500 hover:bg-primary-50/30">
                <UploadCloud className="h-5 w-5 text-primary-600" />
                <span className="text-xs font-semibold text-slate-700">
                  Upload a photo with your pet or vaccination card (max 5MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{submitting ? 'Submitting Claim...' : 'Submit Claim for Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
