import Image from "next/image";

// Products without a real photograph get a clearly labelled placeholder, never a stand-in product shot.
export default function ProductImage({ src, alt, name, sizes, priority }:
  { src?: string | null; alt?: string; name: string; sizes: string; priority?: boolean }) {
  if (src) return <Image src={src} alt={alt ?? name} fill sizes={sizes} priority={priority} className="object-cover" />;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-mist p-4 text-center">
      <svg viewBox="0 0 48 48" className="w-1/4 max-w-16 text-sage" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden>
        <path d="M24 44V14M24 32C12 30 8 20 9 12c10 1 16 9 15 20zM24 26c10-2 15-9 15-18-9 0-15 7-15 18z" />
      </svg>
      <span className="font-serif text-base leading-tight text-forest sm:text-lg">{name}</span>
      <span className="eyebrow !text-[0.55rem]">Photo coming soon</span>
    </div>
  );
}
