export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 sm:gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo/mark.png" alt="" width={48} height={48} className="size-9 shrink-0 min-[380px]:size-10 sm:size-12" />
      <span className="min-w-0 leading-none">
        <span className={`block font-serif text-base tracking-[0.1em] uppercase min-[380px]:text-lg sm:text-2xl sm:tracking-[0.12em] ${light ? "text-ivory" : "text-forest"}`}>Naturebliss</span>
        <span className={`mt-1 block text-[0.45rem] tracking-[0.12em] whitespace-nowrap uppercase min-[380px]:text-[0.55rem] sm:tracking-[0.18em] ${light ? "text-gold" : "text-moss"}`}>Herbal hair &amp; skin care</span>
      </span>
    </span>
  );
}
