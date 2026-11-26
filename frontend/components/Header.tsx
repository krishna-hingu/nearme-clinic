'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Close menu if viewport resizes to desktop breakpoint (>= 768px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <header className="bg-[#0A1F44] text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo on the left */}
          <Link
            href="/"
            onClick={handleLinkClick}
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#00C2A8] rounded-md p-1 -ml-1"
          >
            <div className="w-8 h-8 bg-[#00C2A8] text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
              N
            </div>
            <span className="text-xl font-bold tracking-tight whitespace-nowrap">
              NearMe <span className="text-[#00C2A8]">Clinic</span>
            </span>
          </Link>

          {/* Desktop Navigation Links (>= 768px) */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            aria-label="Desktop Navigation"
          >
            <Link
              href="/"
              className="hover:text-[#00C2A8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00C2A8] rounded px-2 py-1"
            >
              Find Clinics
            </Link>
            <a
              href="#assistant"
              className="hover:text-[#00C2A8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00C2A8] rounded px-2 py-1"
            >
              AI Assistant
            </a>
            <Link
              href="/track"
              className="hover:text-[#00C2A8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#00C2A8] rounded px-2 py-1"
            >
              Track Booking
            </Link>
          </nav>

          {/* Mobile Hamburger Button (< 768px) */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#00C2A8] transition-colors"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? (
                // Close (X) icon
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                // Hamburger icon
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Dropdown (< 768px) */}
      {isOpen && (
        <div
          id="mobile-navigation"
          ref={menuRef}
          className="md:hidden border-t border-white/10 bg-[#0A1F44] px-4 pt-2 pb-4 space-y-1 shadow-xl animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <Link
            href="/"
            onClick={handleLinkClick}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-white hover:bg-white/10 hover:text-[#00C2A8] focus:outline-none focus:ring-2 focus:ring-[#00C2A8] transition-colors"
          >
            Find Clinics
          </Link>
          <a
            href="#assistant"
            onClick={handleLinkClick}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-white hover:bg-white/10 hover:text-[#00C2A8] focus:outline-none focus:ring-2 focus:ring-[#00C2A8] transition-colors"
          >
            AI Assistant
          </a>
          <Link
            href="/track"
            onClick={handleLinkClick}
            className="block px-3 py-2.5 rounded-lg text-base font-medium text-white hover:bg-white/10 hover:text-[#00C2A8] focus:outline-none focus:ring-2 focus:ring-[#00C2A8] transition-colors"
          >
            Track Booking
          </Link>
        </div>
      )}
    </header>
  );
}
