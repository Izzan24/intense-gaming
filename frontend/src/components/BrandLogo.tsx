export default function BrandLogo({ className = "h-10" }: { className?: string }) {
  return (
    <span
      className={`relative inline-block overflow-hidden aspect-[1974/820] shrink-0 ${className}`}
    >
      {/* Trim the 3508x2483 canvas's transparent margins around the 1974x820 mark */}
      <img
        src="/intense-putih.png"
        alt="Intense Gaming"
        className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[300%] w-auto max-w-none"
      />
    </span>
  );
}
