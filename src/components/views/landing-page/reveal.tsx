"use client";

import React, { useEffect, useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Jeda dalam milidetik, untuk elemen yang muncul berurutan. */
  delay?: number;
  /** Batas layar (0-1, dari atas). Elemen yang sejak awal sudah melewati batas ini tidak dianimasikan. */
  threshold?: number;
}

/**
 * Memunculkan isi saat digulir, sekali saja (gaya: [data-reveal] di globals.css).
 * Isi baru disembunyikan setelah JavaScript jalan, jadi tanpa JavaScript halaman tetap terbaca.
 */
export function Reveal({ children, className, delay = 0, threshold = 1 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * threshold) return;

    el.dataset.reveal = "hidden";
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Bagian yang terlewat karena loncat ke tautan (posisinya di atas layar) ikut ditampilkan.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        el.dataset.reveal = "shown";
        observer.disconnect();
      },
      { rootMargin: `0px 0px -${Math.round((1 - Math.min(threshold, 0.9)) * 100)}% 0px` }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.reveal;
    };
  }, [threshold]);

  return (
    <div ref={ref} className={className} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
