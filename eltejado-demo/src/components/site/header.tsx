"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { SearchDialog } from "@/components/site/search-dialog";
import { cart, useCart } from "@/lib/cart-store";

type Category = { slug: string; name: string; total: number };

const NAV = [
  { href: "/tienda", label: "Tienda" },
  { href: "/tienda?cat=kits-solares", label: "Kits solares" },
  { href: "/instalacion", label: "Instalación" },
  { href: "/sobre-nosotros", label: "Quiénes somos" },
  { href: "/contacto", label: "Contacto" },
];

export function Header({
  categories,
  signedIn,
  isAdmin,
  announcement,
}: {
  categories: Category[];
  signedIn: boolean;
  isAdmin: boolean;
  announcement: string | null;
}) {
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Cierra el menú móvil al navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  const solid = !overHero || scrolled || menuOpen;

  return (
    <>
      {announcement ? (
        <div className="relative z-50 bg-sol px-4 py-2 text-center text-[0.8125rem] leading-snug font-semibold text-noche">
          {announcement}
        </div>
      ) : null}
      <header
        className={`sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid ? "bg-noche/90 shadow-[0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-xl" : "bg-transparent"
        } ${overHero ? "-mb-[4.5rem]" : ""}`}
      >
        <div className="container-x flex h-[4.5rem] items-center gap-4">
          <Logo />
          <nav aria-label="Principal" className="ml-6 hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active = item.href === "/tienda" ? pathname.startsWith("/tienda") || pathname.startsWith("/producto") : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-full px-3.5 py-2 text-[0.9375rem] font-medium transition-colors ${
                    active ? "text-sol-claro" : "text-white/80 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center sm:gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex size-10 items-center justify-center gap-2 rounded-full sm:h-11 sm:w-auto sm:px-3 text-white/85 transition hover:bg-white/10 hover:text-white"
              aria-label="Buscar productos"
            >
              <Search className="size-5" aria-hidden />
              <span className="hidden text-sm xl:inline">Buscar</span>
              <kbd className="hidden rounded-md border border-white/20 px-1.5 text-[0.6875rem] text-white/60 xl:inline">Ctrl K</kbd>
            </button>
            <Link
              href={isAdmin ? "/admin" : signedIn ? "/cuenta" : "/entrar"}
              className="grid size-10 place-items-center sm:size-11 rounded-full text-white/85 transition hover:bg-white/10 hover:text-white"
              aria-label={isAdmin ? "Panel de administración" : signedIn ? "Mi cuenta" : "Entrar"}
            >
              <User className="size-5" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => cart.open()}
              className="relative grid size-10 place-items-center sm:size-11 rounded-full text-white/85 transition hover:bg-white/10 hover:text-white"
              aria-label={`Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
            >
              <ShoppingBag className="size-5" aria-hidden />
              <AnimatePresence>
                {count > 0 ? (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-sol px-1 text-[0.6875rem] leading-5 font-bold text-noche"
                  >
                    {count > 99 ? "99+" : count}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </button>
            <button
              type="button"
              className="grid size-10 place-items-center sm:size-11 rounded-full text-white lg:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            >
              {menuOpen ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              id="menu-movil"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-white/10 bg-noche lg:hidden"
              data-lenis-prevent
            >
              <nav aria-label="Menú móvil" className="container-x max-h-[calc(100dvh-4.5rem)] overflow-y-auto py-6">
                <ul className="space-y-1">
                  {NAV.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="block rounded-xl px-3 py-3 font-display text-2xl font-bold text-white">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 mb-2 px-3 text-sm text-white/50">Categorías</p>
                <ul className="grid grid-cols-2 gap-1">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/tienda?cat=${c.slug}`} className="block rounded-lg px-3 py-2 text-[0.9375rem] text-white/80 hover:bg-white/5">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
