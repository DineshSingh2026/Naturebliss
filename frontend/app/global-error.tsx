"use client";

// Shown if the shop's data service is unreachable.
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", textAlign: "center", padding: "6rem 1rem", background: "#faf7f0" }}>
        <h1>Naturebliss is temporarily unavailable</h1>
        <p>Please try again shortly or email thenaturebliss.nikita@gmail.com.</p>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
