import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-[#0A1F44] text-white shadow-lg sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#00C2A8] text-white rounded-full flex items-center justify-center font-bold text-sm">
              N
            </div>
            <span className="text-xl font-bold tracking-tight">
              NearMe <span className="text-[#00C2A8]">Clinic</span>
            </span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-[#00C2A8] transition-colors">
              Find Clinics
            </Link>
            <a href="#assistant" className="hover:text-[#00C2A8] transition-colors">
              AI Assistant
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
