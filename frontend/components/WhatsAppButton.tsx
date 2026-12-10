"use client";
import { usePathname } from "next/navigation";

// Floating chat button. Hidden on cart, checkout and order pages, which have their own WhatsApp actions
// and important buttons near the bottom of small screens.
export default function WhatsAppButton({ href }: { href: string }) {
  const path = usePathname();
  if (["/cart", "/checkout", "/order"].some((p) => path === p || path.startsWith(p + "/"))) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"
      className="animate-fade group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 flex size-12 items-center justify-center rounded-full bg-[#1f6b45] text-white shadow-[0_10px_25px_-10px_rgb(0_0_0/0.45)] ring-1 ring-white/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgb(0_0_0/0.5)] sm:bottom-6 sm:right-6 sm:size-13">
      <svg viewBox="0 0 24 24" className="size-6 sm:size-7" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1112 20.200zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.200c0 1.300.9 2.500 1 2.700a10 10 0 003.900 3.400c1.400.6 2 .7 2.700.6.4-.1 1.500-.6 1.700-1.200s.2-1.100.1-1.200z" /></svg>
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap bg-forest px-3 py-1.5 text-xs text-ivory opacity-0 transition duration-300 group-hover:opacity-100 lg:block">Chat on WhatsApp</span>
    </a>
  );
}
