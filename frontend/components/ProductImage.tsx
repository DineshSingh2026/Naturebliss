import Image from "next/image";

// Products without a real photograph get a clearly labelled placeholder, never a stand-in product shot.
export default function ProductImage({ src, alt, name, sizes, priority }:
  { src?: string | null; alt?: string; name: string; sizes: string; priority?: boolean }) {
  if (src) return <Image src={src} alt={alt ?? name} fill sizes={sizes} priority={priority} className="object-cover" />;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,#f3f5ee,var(--color-mist)_70%)] p-3 text-center sm:gap-3 sm:p-4">
      <svg viewBox="0 0 48 48" className="w-1/5 max-w-14 text-sage" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
        <path d="M24 44V14M24 32C12 30 8 20 9 12c10 1 16 9 15 20zM24 26c10-2 15-9 15-18-9 0-15 7-15 18z" />
      </svg>
      <span className="font-serif text-sm leading-tight text-forest min-[400px]:text-base sm:text-lg">{name}</span>
      <span className="h-px w-8 bg-gold/60" aria-hidden />
      <span className="eyebrow !text-[0.5rem] sm:!text-[0.55rem]">Photo coming soon</span>
    </div>
  );
}
