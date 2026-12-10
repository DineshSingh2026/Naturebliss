"use client";
import { useEffect, useState } from "react";

export default function OrderActions({ url, message }: { url: string; message: string }) {
  const [copied, setCopied] = useState(false);

  // Straight from checkout (?send=1): open WhatsApp once. The flag is removed first,
  // so going back or refreshing shows this page instead of reopening WhatsApp.
  useEffect(() => {
    const here = new URL(window.location.href);
    if (!here.searchParams.has("send")) return;
    here.searchParams.delete("send");
    window.history.replaceState(window.history.state, "", here);
    window.location.assign(url);
  }, [url]);

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
      <a href={url} className="btn !bg-[#1f6b45]">Send order on WhatsApp</a>
      <button type="button" className="btn btn-outline" onClick={() => navigator.clipboard?.writeText(message).then(() => setCopied(true))}>
        {copied ? "Copied ✓" : "Copy order details"}
      </button>
    </div>
  );
}
