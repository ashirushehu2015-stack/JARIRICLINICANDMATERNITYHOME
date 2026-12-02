import React from 'react';

interface ClinicLogoProps {
  variant?: 'hero' | 'half-page' | 'compact' | 'icon-only' | 'single-page';
  className?: string;
  showTagline?: boolean;
}

const JaririEmblemSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Jariri Clinic & Maternity Home Emblem"
  >
    {/* Outer Royal Purple Ring */}
    <circle cx="100" cy="100" r="95" fill="#FFFFFF" stroke="#4B2E83" strokeWidth="10" />
    {/* Inner Royal Purple Ring */}
    <circle cx="100" cy="100" r="81" fill="#F6EEFA" stroke="#4B2E83" strokeWidth="8" />
    {/* Subtle Inner White Halo */}
    <circle cx="100" cy="100" r="73" fill="#F6EEFA" stroke="#FFFFFF" strokeWidth="5" />
    {/* Mother / Child Silhouette inside Stethoscope Cradle */}
    <circle cx="100" cy="79" r="10.5" fill="#4B2E83" />
    <path
      d="M84 108 C88 99 94 96 100 96 C106 96 112 99 116 108 C110 112 90 112 84 108 Z"
      fill="#4B2E83"
    />
    {/* Magenta Stethoscope Tubing (Cradle U-Curve + Stem) */}
    <path
      d="M68 58 L68 88 C68 112 82 124 100 124 C118 124 132 112 132 88 L132 58"
      stroke="#C7387D"
      strokeWidth="9"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M100 124 L100 144 C100 155 108 161 120 161 L126 161"
      stroke="#C7387D"
      strokeWidth="9"
      strokeLinecap="round"
      fill="none"
    />
    {/* Purple Earpieces */}
    <rect x="61.5" y="42" width="13" height="20" rx="6.5" fill="#4B2E83" />
    <rect x="125.5" y="42" width="13" height="20" rx="6.5" fill="#4B2E83" />
    {/* Purple-Ringed White Chestpiece Diaphragm */}
    <circle cx="131" cy="159" r="14" fill="#FFFFFF" stroke="#4B2E83" strokeWidth="7" />
  </svg>
);

export const ClinicLogo: React.FC<ClinicLogoProps> = ({
  variant = 'hero',
  className = '',
  showTagline = true
}) => {
  // 1. Compact Variant: for Navbar Header, Badges
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className="relative w-11 h-11 shrink-0 flex items-center justify-center rounded-full shadow-sm">
          <JaririEmblemSvg className="w-11 h-11" />
        </div>
        <div className="leading-tight">
          <div className="font-black text-sm tracking-tight text-[#4B2E83] font-sans">
            JARIRI <span className="text-[#4B2E83] font-bold">CLINIC &amp; MATERNITY HOME</span>
          </div>
          <div className="text-[10px] font-semibold tracking-wider text-[#C7387D] uppercase">
            JCMH · CARE FOR MOTHER &amp; CHILD
          </div>
        </div>
      </div>
    );
  }

  // 2. Icon-Only Variant: Clean Standalone Scalable Official Seal
  if (variant === 'icon-only') {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <JaririEmblemSvg className="w-full h-full drop-shadow-sm" />
      </div>
    );
  }

  // 3. Hero, Half-Page & Single-Page Variants: Full Official Brand Showcase
  const isHalfPage = variant === 'half-page';
  const isSinglePage = variant === 'single-page';
  const sealSizeClass = isSinglePage
    ? 'w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40'
    : isHalfPage
    ? 'w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64'
    : 'w-40 h-40 sm:w-52 sm:h-52';

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      {/* Official Circular Stethoscope Emblem */}
      <div className={`relative ${sealSizeClass} flex items-center justify-center`}>
        <div className="absolute inset-0 rounded-full bg-[#C7387D]/25 blur-2xl pointer-events-none" />
        <JaririEmblemSvg className="relative w-full h-full drop-shadow-2xl" />
      </div>

      {/* Typography, Tagline & Official Address */}
      <div className={`${isSinglePage ? 'mt-3 max-w-md px-2' : 'mt-6 max-w-lg px-4'} text-center`}>
        <h1
          className={`${
            isSinglePage
              ? 'text-xl sm:text-2xl lg:text-3xl'
              : 'text-2xl sm:text-3xl lg:text-4xl'
          } font-black tracking-tight text-white font-sans drop-shadow-md leading-tight`}
        >
          JARIRI <span className="text-[#F472B6] drop-shadow-sm">CLINIC &amp; MATERNITY HOME</span>
        </h1>

        <div className="mt-1.5 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-[#F472B6]/70" />
          <span className="text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase text-[#FBCFE8]">
            JCMH · CARE FOR MOTHER &amp; CHILD
          </span>
          <span className="h-px w-8 bg-[#F472B6]/70" />
        </div>

        {/* Physical Address Banner */}
        <div
          className={`${
            isSinglePage ? 'mt-2 px-3 py-1 text-[10px] sm:text-xs' : 'mt-3 px-3.5 py-1.5 text-xs sm:text-sm'
          } inline-flex items-center gap-2 rounded-full bg-[#2E1A54]/90 border border-[#F472B6]/40 text-[#FBCFE8] shadow-md`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#F472B6] shrink-0 animate-pulse" />
          <span className="font-bold tracking-wide uppercase font-mono text-white">
            OPP. OLD MAYANCHI PHC, SABON FEGI, MAYANCHI, MARU LGA, ZAMFARA STATE
          </span>
        </div>

        {showTagline && (
          <p
            className={`${
              isSinglePage
                ? 'mt-1.5 text-[11px] sm:text-xs leading-snug max-w-xs'
                : 'mt-3 text-xs sm:text-[13px] leading-relaxed max-w-sm'
            } text-blue-100/90 font-sans mx-auto`}
          >
            Dedicated Maternal &amp; Neonatal Care, Inpatient Delivery, Outpatient Clinical Consultations,
            Diagnostic Pathology &amp; Secure Health Records.
          </p>
        )}
      </div>
    </div>
  );
};
