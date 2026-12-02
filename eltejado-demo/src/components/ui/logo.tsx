import Image from "next/image";
import Link from "next/link";

export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2 sm:gap-2.5 ${className}`} aria-label="El Tejado Solar, inicio">
      <Image src="/brand/mark-160.png" alt="" width={160} height={66} preload className="h-6 w-auto shrink-0 sm:h-9" />
      <span
        className={`font-display text-[1rem] leading-none font-extrabold whitespace-nowrap tracking-[-0.02em] sm:text-[1.2rem] ${
          tone === "light" ? "text-white" : "text-tinta"
        }`}
      >
        El Tejado <span className="text-sol">Solar</span>
      </span>
    </Link>
  );
}
