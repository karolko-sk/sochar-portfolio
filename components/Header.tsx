'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface HeaderProps {
  availableCount: number;
}

const links = [
  { href: '#archiv', label: 'Archiv realizací' },
  { href: '#vystavy', label: 'Vernisáže & Výstavy' },
  { href: '#biografie', label: 'Biografie' },
];

export const Header: React.FC<HeaderProps> = ({ availableCount }) => {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E5E2DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-3">
        {/* Monogram & Studio Identity */}
        <a href="/" className="flex flex-col group min-w-0">
          <span className="whitespace-nowrap font-serif-sculpture text-lg sm:text-xl md:text-2xl font-normal tracking-wide text-[#121214] group-hover:opacity-75 transition-opacity">
            VIKTOR MAREK
          </span>
          <span className="hidden sm:block text-[11px] uppercase tracking-[0.2em] text-[#666560]">
            Sochařský ateliér & Galerie
          </span>
        </a>

        <nav className="flex shrink-0 items-center gap-4 sm:gap-0 sm:space-x-6 md:space-x-8 text-sm tracking-wide">
          <a
            href="#dila"
            className="text-[#121214] hover:text-[#666560] transition-colors relative py-1"
          >
            Díla
            <span className="ml-1.5 text-[11px] text-[#2D4F44] font-medium">
              ({availableCount}<span className="hidden sm:inline"> k dispozici</span>)
            </span>
          </a>
          <a
            href="#archiv"
            className="hidden sm:inline-block text-[#666560] hover:text-[#121214] transition-colors"
          >
            Archiv realizací
          </a>
          <a
            href="#vystavy"
            className="hidden md:inline-block text-[#666560] hover:text-[#121214] transition-colors"
          >
            Vernisáže & Výstavy
          </a>
          <a
            href="#biografie"
            className="hidden md:inline-block text-[#666560] hover:text-[#121214] transition-colors"
          >
            Biografie
          </a>
          <a
            href="#kontakt"
            className="text-[#666560] hover:text-[#121214] transition-colors flex items-center gap-1"
          >
            Ateliér
            <ArrowUpRight className="w-3.5 h-3.5 text-[#63615B]" />
          </a>
          <button
            type="button"
            className="sm:hidden p-1 text-[#121214]"
            aria-label={open ? 'Zavřít menu' : 'Otevřít menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </nav>
      </div>
      {open && (
        <div id="mobile-menu" className="sm:hidden border-t border-[#E5E2DA] px-4 py-3 flex flex-col gap-3 text-sm">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-[#666560] hover:text-[#121214] transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
