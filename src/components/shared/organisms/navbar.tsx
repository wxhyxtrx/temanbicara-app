"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Layouts from "@/components/shared/layouts";
import { Logo } from "@/components/shared/atoms/Logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/atoms/theme-toggle";
import { Menu, X, Phone, LayoutDashboard, ArrowRight } from "lucide-react";
import { useUserStore } from "@/store/user-store";

const smooth = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { isAuthenticated, user, syncSession } = useUserStore();

  useEffect(() => {
    let active = true;
    void syncSession({ silent: true }).then(() => {
      if (active) setMounted(true);
    });
    return () => { active = false; };
  }, [syncSession]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: smooth() });
    }
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    setMobileMenuOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: smooth() });
      }
    }
  };

  const getPortalHome = (role?: string) => {
    switch (role) {
      case "counselor":
      case "psikolog":
        return "/counselor/beranda";
      case "peer_listener":
      case "relawan":
        return "/listener/beranda";
      case "admin":
        return "/admin/beranda";
      case "patient":
      case "pasien":
      default:
        return "/patient/beranda";
    }
  };

  const getRoleLabel = (role?: string) => {
    switch (role) {
      case "counselor":
      case "psikolog":
        return "Psikolog";
      case "peer_listener":
      case "relawan":
        return "Relawan";
      case "admin":
        return "Admin";
      case "patient":
      case "pasien":
      default:
        return "Pasien";
    }
  };

  const isUserLoggedIn = mounted && isAuthenticated && !!user;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 ${
        scrolled
          ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-xs border-b border-slate-200/80 dark:border-slate-800 py-3"
          : "bg-white/80 dark:bg-slate-950/80 backdrop-blur-sm border-b border-slate-100 dark:border-slate-900 py-4"
      }`}
    >
      <Layouts>
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link
            href="/"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                scrollToSection("hero");
              }
            }}
            className="cursor-pointer"
          >
            <Logo showTagline size="nav" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-9 font-poppins text-sm xl:text-[15px] font-medium whitespace-nowrap text-slate-600 dark:text-slate-300">
            <Link
              href={pathname === "/" ? "#features" : "/#features"}
              onClick={(e) => handleNavClick(e, "features")}
              className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Layanan
            </Link>
            <Link
              href={pathname === "/" ? "#cara-kerja" : "/#cara-kerja"}
              onClick={(e) => handleNavClick(e, "cara-kerja")}
              className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Cara kerja
            </Link>
            <Link
              href={pathname === "/" ? "#privasi" : "/#privasi"}
              onClick={(e) => handleNavClick(e, "privasi")}
              className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Privasi
            </Link>
            <Link
              href="/help-center"
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              Pusat bantuan
            </Link>
          </nav>

          {/* Desktop Action Group */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-4 whitespace-nowrap">
            <Link
              href={pathname === "/" ? "#darurat" : "/#darurat"}
              onClick={(e) => handleNavClick(e, "darurat")}
              aria-label="Darurat 119"
              className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/40"
            >
              <Phone size={18} aria-hidden />
              <span className="hidden xl:inline">Darurat 119</span>
            </Link>

            {/* Dark / Light Mode Toggle */}
            <ThemeToggle className="h-11 w-11" />

            {!mounted ? (
              <span role="status" className="text-xs text-slate-500 dark:text-slate-400">Memuat sesi...</span>
            ) : isUserLoggedIn ? (
              /* User Profile Action (Logged In) */
              <Link href={getPortalHome(user?.role)} className="group">
                <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-teal-50/90 dark:bg-teal-950/60 border border-teal-200/90 dark:border-teal-800/80 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 hover:border-teal-400 dark:hover:border-teal-600 transition-all cursor-pointer shadow-xs">
                  <div className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
                    {user?.avatarInitials || "TB"}
                  </div>
                  <div className="text-left leading-tight hidden lg:block">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-[130px]">
                        {user?.fullName || user?.alias || "Profil Saya"}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider bg-teal-100 dark:bg-teal-900/80 text-teal-800 dark:text-teal-300">
                        {getRoleLabel(user?.role)}
                      </span>
                    </div>
                    <span className="text-[10px] text-teal-700 dark:text-teal-400 font-semibold flex items-center gap-1 mt-0.5 group-hover:underline">
                      Ke Dashboard <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                  <div className="lg:hidden text-teal-700 dark:text-teal-300">
                    <LayoutDashboard size={18} />
                  </div>
                </div>
              </Link>
            ) : (
              /* Guest Actions (Not Logged In) */
              <>
                <Button asChild variant="ghost" className="h-11 px-3 text-base font-bold">
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button asChild className="h-12 rounded-xl bg-teal-700 px-5 text-base font-bold text-white shadow-none transition duration-150 hover:bg-teal-800 active:scale-[0.98] motion-reduce:transform-none xl:px-6">
                  <Link href="/register">Mulai Konseling</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu & Theme Toggle */}
          <div className="flex lg:hidden items-center gap-1">
            <Link
              href={pathname === "/" ? "#darurat" : "/#darurat"}
              onClick={(e) => handleNavClick(e, "darurat")}
              aria-label="Darurat 119"
              className="flex size-11 items-center justify-center rounded-lg text-rose-700 dark:text-rose-300"
            >
              <Phone size={22} aria-hidden />
            </Link>
            <ThemeToggle className="h-11 w-11" />
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-4 pb-6 px-2 border-t border-slate-200 dark:border-slate-800 mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex flex-col space-y-3 font-semibold text-slate-800 dark:text-slate-200">
              <Link
                href={pathname === "/" ? "#features" : "/#features"}
                onClick={(e) => handleNavClick(e, "features")}
                className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors py-2.5 px-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Layanan
              </Link>
              <Link
                href={pathname === "/" ? "#cara-kerja" : "/#cara-kerja"}
                onClick={(e) => handleNavClick(e, "cara-kerja")}
                className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors py-2.5 px-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Cara kerja
              </Link>
              <Link
                href={pathname === "/" ? "#privasi" : "/#privasi"}
                onClick={(e) => handleNavClick(e, "privasi")}
                className="cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition-colors py-2.5 px-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Privasi
              </Link>
              <Link
                href="/help-center"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors py-2.5 px-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900"
              >
                Pusat bantuan
              </Link>

              {!mounted ? (
                <span role="status" className="text-xs text-slate-500 dark:text-slate-400">Memuat sesi...</span>
              ) : isUserLoggedIn ? (
                /* Mobile User Profile Section (Logged In) */
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
                  <div className="p-3 rounded-2xl bg-teal-50/70 dark:bg-slate-900 border border-teal-200/80 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {user?.avatarInitials || "TB"}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-[180px]">
                          {user?.fullName || user?.alias || "Profil Saya"}
                        </p>
                        <span className="text-[10px] text-teal-700 dark:text-teal-300 font-bold uppercase">
                          Peran: {getRoleLabel(user?.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link href={getPortalHome(user?.role)} className="w-full">
                    <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl gap-2 cursor-pointer">
                      <LayoutDashboard size={15} />
                      <span>Buka Dashboard {getRoleLabel(user?.role)}</span>
                    </Button>
                  </Link>
                </div>
              ) : (
                /* Mobile Guest Actions (Not Logged In) */
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2.5">
                  <Button asChild variant="outline" className="h-12 w-full rounded-xl border-slate-300 text-base font-bold text-slate-900 dark:border-slate-700 dark:text-slate-200">
                    <Link href="/login">Masuk</Link>
                  </Button>
                  <Button asChild className="h-12 w-full rounded-xl bg-teal-700 text-base font-bold text-white hover:bg-teal-800">
                    <Link href="/register">Mulai Konseling</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Layouts>
    </header>
  );
}
export default Navbar;
