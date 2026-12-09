import React from 'react';
import { Download, Terminal } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onExportZip: () => void;
  isExporting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onExportZip,
  isExporting
}) => {
  const navItems = [
    { id: 'files', label: 'Code Explorer' },
    { id: 'openrs2', label: 'OpenRS2 & XTEA' },
    { id: 'downloader', label: 'Cache Downloader' },
    { id: 'protocol', label: '718 Protocol' },
    { id: 'rebrand', label: 'Rebrand Studio' },
    { id: 'setup', label: 'Mobile & CI Guide' },
  ];

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-8 px-6 py-3.5 bg-neutral-950/90 backdrop-blur-md border-b border-neutral-800">
      {/* Zone 1: Single text element wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <a href="#home" className="text-base font-bold tracking-tight text-neutral-100 whitespace-nowrap">
          Chronos 718
        </a>
        <span className="hidden sm:inline-block text-xs text-neutral-500 font-mono">
          Mobile Engine · Pre-EoC 2012
        </span>
      </div>

      {/* Zone 2: Navigation Links (single line, no pill badges) */}
      <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-neutral-400">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === item.id
                ? 'text-amber-400 font-semibold border-b-2 border-amber-400'
                : 'hover:text-neutral-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Zone 3: Primary Action Button */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onExportZip}
          disabled={isExporting}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-neutral-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 transition-colors rounded cursor-pointer whitespace-nowrap shrink-0 font-semibold shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? 'Bundling...' : 'Export Starter ZIP'}</span>
        </button>
      </div>
    </header>
  );
};
