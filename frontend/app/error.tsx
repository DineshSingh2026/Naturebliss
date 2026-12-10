"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-24 text-center" role="alert">
      <h1 className="text-4xl">Something went wrong</h1>
      <p className="mt-3 text-ink/70">Please try again in a moment.</p>
      <button className="btn mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
