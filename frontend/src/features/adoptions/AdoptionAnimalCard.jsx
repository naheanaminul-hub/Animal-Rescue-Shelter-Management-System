import { Link } from 'react-router-dom';
import { CheckCircle2, HeartHandshake, MapPin, PawPrint, ShieldCheck, Syringe } from 'lucide-react';

export const STATUS_META = {
  available: {
    label: 'Available',
    badge: 'bg-primary-600 text-white',
    soft: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  },
  pending: {
    label: 'Adoption Pending',
    badge: 'bg-amber-500 text-white',
    soft: 'bg-amber-100 text-amber-800 ring-amber-200',
  },
  adopted: {
    label: 'Adopted',
    badge: 'bg-slate-800 text-emerald-300',
    soft: 'bg-slate-200 text-slate-700 ring-slate-300',
  },
};

export const AGE_GROUP_LABELS = {
  baby: 'Baby',
  young: 'Young',
  adult: 'Adult',
  senior: 'Senior',
};

export function formatFee(fee) {
  const numeric = Number(fee || 0);
  if (!numeric || numeric <= 0) return 'Free Adoption';
  return `৳${numeric.toLocaleString('en-US')}`;
}

export default function AdoptionAnimalCard({ animal }) {
  const statusInfo = STATUS_META[animal.status] || STATUS_META.available;
  const isAdopted = animal.status === 'adopted';
  const ageText = animal.age_label || AGE_GROUP_LABELS[animal.age_group] || animal.age_group;
  const genderText =
    animal.gender && animal.gender !== 'unknown'
      ? animal.gender.charAt(0).toUpperCase() + animal.gender.slice(1)
      : 'Unknown';

  return (
    <Link
      to={`/adoptions/${animal.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary-500/40 hover:shadow-lg"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {animal.image_url ? (
          <img
            src={animal.image_url}
            alt={animal.name}
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              isAdopted ? 'opacity-80 grayscale-[20%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-slate-400">
            <PawPrint className="h-12 w-12 opacity-60" />
            <span className="mt-2 text-xs font-medium uppercase tracking-wider">Photo coming soon</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${statusInfo.badge}`}
          >
            {isAdopted ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <HeartHandshake className="h-3.5 w-3.5" />
            )}
            <span>{statusInfo.label}</span>
          </span>

          <span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm backdrop-blur">
            {formatFee(animal.adoption_fee)}
          </span>
        </div>

        {/* Bottom Health Pills */}
        {(Boolean(animal.vaccinated) || Boolean(animal.neutered)) && (
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
            {Boolean(animal.vaccinated) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur">
                <Syringe className="h-3 w-3" />
                Vaccinated
              </span>
            )}
            {Boolean(animal.neutered) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-sky-200 backdrop-blur">
                <ShieldCheck className="h-3 w-3" />
                Neutered
              </span>
            )}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="rounded-md bg-primary-50 px-2.5 py-1 text-primary-700">
            {animal.species}
          </span>
          {animal.breed && (
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-700">
              {animal.breed}
            </span>
          )}
          <span className="rounded-md bg-slate-50 px-2 py-1 text-slate-500">
            {ageText} • {genderText}
          </span>
        </div>

        <h3 className="mt-3 line-clamp-1 text-lg font-extrabold text-slate-900 transition group-hover:text-primary-700">
          {animal.name}
        </h3>

        {animal.shelter_name && (
          <p className="mt-0.5 truncate text-xs font-semibold text-slate-500">
            Shelter: <span className="text-slate-700">{animal.shelter_name}</span>
          </p>
        )}

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
          {animal.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-600">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-600" />
            <span className="truncate font-medium">
              {animal.location}
              {animal.city ? `, ${animal.city}` : ''}
            </span>
          </span>
          <span className="shrink-0 font-bold text-primary-600 group-hover:underline">
            Meet {animal.name}
          </span>
        </div>
      </div>
    </Link>
  );
}
