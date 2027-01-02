const BrandMark = ({ light = false, size = 'md' }) => {
  const iconBox = size === 'lg' ? 'h-9 w-9' : 'h-8 w-8';
  const iconPx = size === 'lg' ? 18 : 16;
  const textSize = size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span
        className={`flex ${iconBox} items-center justify-center rounded-lg border ${
          light
            ? 'border-white/25 bg-white/10 text-white'
            : 'border-racing/20 bg-racing text-white'
        }`}
      >
        <svg width={iconPx} height={iconPx} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 15.5V12l2.2-5.2A2 2 0 0 1 8.05 5.5h7.9a2 2 0 0 1 1.85 1.3L20 12v3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M3 15.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
          <circle cx="16.5" cy="17.5" r="2" fill="currentColor" />
        </svg>
      </span>
      <span className={`font-heading ${textSize} font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Techcar
      </span>
    </span>
  );
};

export default BrandMark;
