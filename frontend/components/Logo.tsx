export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.svg" alt="" width={40} height={40} className="size-9 sm:size-10" />
      <span className="leading-none">
        <span className={`block font-serif text-lg sm:text-2xl tracking-[0.12em] uppercase ${light ? "text-ivory" : "text-forest"}`}>Naturebliss</span>
        <span className={`block text-[0.55rem] tracking-[0.42em] uppercase mt-1 ${light ? "text-gold" : "text-moss"}`}>Herbal beauty</span>
      </span>
    </span>
  );
}
