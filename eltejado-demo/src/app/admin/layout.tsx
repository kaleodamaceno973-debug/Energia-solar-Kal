import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth/require-admin";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel El Tejado Solar" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session } = await requireAdmin();
  return (
    <div className="min-h-svh bg-dia/70 lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 z-30 bg-noche px-4 py-4 text-white lg:h-svh lg:px-5 lg:py-6">
        <div className="flex items-center justify-between gap-3 lg:block">
          <Logo />
          <p className="hidden text-xs text-white/55 lg:mt-2 lg:block">Panel de administración</p>
        </div>
        <div className="mt-4 lg:mt-8">
          <AdminNav />
        </div>
        <div className="mt-8 hidden space-y-1 border-t border-white/10 pt-5 text-sm lg:block">
          <p className="truncate px-3.5 text-white/55">{session.email}</p>
          <Link href="/" className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-white/75 hover:bg-white/6 hover:text-white">
            <ExternalLink className="size-4" aria-hidden /> Ver la tienda
          </Link>
          <form action="/auth/salir" method="post">
            <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-white/75 hover:bg-white/6 hover:text-white">
              <LogOut className="size-4" aria-hidden /> Salir
            </button>
          </form>
        </div>
      </aside>
      <main id="contenido" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
