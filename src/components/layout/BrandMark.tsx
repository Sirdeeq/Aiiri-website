interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <span className="inline-flex items-center rounded-xl bg-white px-3.5 py-1.5 shadow-sm border border-border/50">
      <img
        src="/branding/aairi-logo.jpeg"
        alt="AAIRI — African Agribusiness Investment & Recognition Initiative"
        className={`${compact ? 'h-10' : 'h-14 sm:h-16'} w-auto object-contain`}
      />
    </span>
  );
}
