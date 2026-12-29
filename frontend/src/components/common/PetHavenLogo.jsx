export default function PetHavenLogo({ size = 'md', showTagline = false }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-[1.35rem]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        className={`${iconSize} shrink-0 drop-shadow-[0_1px_1px_rgba(74,44,22,0.12)]`}
        aria-hidden="true"
      >
        {/* Warm circular cream backdrop with sage foliage arch */}
        <circle cx="32" cy="32" r="30" fill="#FBF6EE" stroke="#E8DAC6" strokeWidth="1.6" />
        <path d="M11 45C11 29.5 20.5 18 32 18C43.5 18 53 29.5 53 45Z" fill="#DCE4D5" />
        <path d="M17 24C21 21 25 22 26 26" stroke="#A4B89A" strokeWidth="2" strokeLinecap="round" />
        <path d="M47 24C43 21 39 22 38 26" stroke="#A4B89A" strokeWidth="2" strokeLinecap="round" />

        {/* Ginger Kitten (Left) */}
        <path d="M13 45C13 38.5 16.5 34.5 21.5 34.5C26.5 34.5 29.5 38.5 29.5 45Z" fill="#E89242" />
        <ellipse cx="21.5" cy="42.5" rx="3.6" ry="3.8" fill="#FBE6C9" />
        {/* Cat ears */}
        <path d="M15.2 31.5L16.5 24.5L21 28.8Z" fill="#D97A2B" />
        <path d="M27.8 31.5L26.5 24.5L22 28.8Z" fill="#D97A2B" />
        <path d="M16.5 30.2L17.2 26.4L19.8 29Z" fill="#F6B89E" />
        <path d="M26.5 30.2L25.8 26.4L23.2 29Z" fill="#F6B89E" />
        {/* Cat head */}
        <ellipse cx="21.5" cy="33" rx="6.2" ry="5.3" fill="#ED9B4A" />
        <ellipse cx="21.5" cy="34.8" rx="3.4" ry="2.2" fill="#FFF3E2" />
        <circle cx="19.2" cy="32.4" r="1.05" fill="#3B2314" />
        <circle cx="23.8" cy="32.4" r="1.05" fill="#3B2314" />
        <circle cx="19.6" cy="32" r="0.35" fill="#FFFFFF" />
        <circle cx="24.2" cy="32" r="0.35" fill="#FFFFFF" />
        <path d="M20.6 34.1L21.5 35.1L22.4 34.1Z" fill="#9E4230" />

        {/* Friendly Brown Puppy (Right) */}
        <path d="M31.5 46C31.5 37.5 35.5 33.5 41 33.5C46.5 33.5 50.5 37.5 50.5 46Z" fill="#7D4F32" />
        <ellipse cx="41" cy="43" rx="4.4" ry="4.6" fill="#F3DFC8" />
        {/* Puppy floppy ears */}
        <ellipse cx="32.8" cy="29.5" rx="3.4" ry="6.2" transform="rotate(18 32.8 29.5)" fill="#5B351E" />
        <ellipse cx="49.2" cy="29.5" rx="3.4" ry="6.2" transform="rotate(-18 49.2 29.5)" fill="#5B351E" />
        {/* Puppy head */}
        <circle cx="41" cy="28.5" r="7.4" fill="#8E5A38" />
        <ellipse cx="41" cy="31.4" rx="4.5" ry="3.4" fill="#F4E2CD" />
        <circle cx="38.3" cy="27.3" r="1.2" fill="#2E1A0F" />
        <circle cx="43.7" cy="27.3" r="1.2" fill="#2E1A0F" />
        <circle cx="38.7" cy="26.8" r="0.4" fill="#FFFFFF" />
        <circle cx="44.1" cy="26.8" r="0.4" fill="#FFFFFF" />
        <ellipse cx="41" cy="30.2" rx="1.8" ry="1.25" fill="#2E1A0F" />
        <path d="M39.3 32.1C40.1 33 41.9 33 42.7 32.1" stroke="#5B351E" strokeWidth="1.1" strokeLinecap="round" />

        {/* Soft warm ground arc */}
        <path d="M12 46.5C21 44.8 43 44.8 52 46.5" stroke="#C86A1A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>

      <span className="flex flex-col leading-none">
        <span className={`font-display ${textSize} font-extrabold tracking-tight text-[#C86A1A]`}>
          PetHaven
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#8B6B4F]">
            Rescue &amp; Adoption
          </span>
        )}
      </span>
    </span>
  );
}
