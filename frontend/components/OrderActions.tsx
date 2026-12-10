"use client";
import { useState } from "react";

export default function OrderActions({ url, message }: { url: string; message: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
      <a href={url} target="_blank" rel="noopener noreferrer" className="btn !bg-[#1f6b45]">Send order on WhatsApp</a>
      <button type="button" className="btn btn-outline" onClick={() => navigator.clipboard?.writeText(message).then(() => setCopied(true))}>
        {copied ? "Copied ✓" : "Copy order details"}
      </button>
    </div>
  );
}
