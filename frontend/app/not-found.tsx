import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="text-4xl">Page not found</h1>
      <p className="mt-3 text-ink/70">The page you’re looking for isn’t here.</p>
      <Link href="/shop" className="btn mt-6">Shop all products</Link>
    </div>
  );
}
