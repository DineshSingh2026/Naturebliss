export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo.svg" alt="" width={40} height={40} className="size-8 shrink-0 min-[380px]:size-9 sm:size-10" />
      <span className="min-w-0 leading-none">
        <span className={`block font-serif text-base tracking-[0.1em] uppercase min-[380px]:text-lg sm:text-2xl sm:tracking-[0.12em] ${light ? "text-ivory" : "text-forest"}`}>Naturebliss</span>
        <span className={`mt-1 block text-[0.5rem] tracking-[0.38em] uppercase min-[380px]:text-[0.55rem] sm:tracking-[0.42em] ${light ? "text-gold" : "text-moss"}`}>Herbal beauty</span>
      </span>
    </span>
  );
}
