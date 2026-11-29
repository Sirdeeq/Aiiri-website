interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 shadow-sm border border-border/50">
      <img
        src="/branding/aairi-logo.jpeg"
        alt="AAIRI — African Agribusiness Investment & Recognition Initiative"
        className={`${compact ? 'h-8' : 'h-10 sm:h-11'} w-auto object-contain`}
      />
    </span>
  );
}
