export default function PetHavenLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[1.35rem]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`${iconSize} shrink-0 overflow-hidden rounded-full bg-primary-50 ring-2 ring-primary-500/80 shadow-sm`}
      >
        <img
          src="/images/pethaven-logo.jpg"
          alt="PetHaven logo"
          className="h-full w-full scale-110 object-cover object-center"
        />
      </span>

      <span className="flex flex-col leading-none">
        <span className={`font-display ${textSize} font-extrabold tracking-tight text-slate-900`}>
          Pet<span className="text-primary-600">Haven</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Rescue &amp; Adoption
          </span>
        )}
      </span>
    </span>
  );
}
