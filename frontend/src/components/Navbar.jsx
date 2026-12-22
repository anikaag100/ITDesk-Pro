import React from 'react';
import { Plus, RefreshCw, TerminalSquare } from 'lucide-react';

export default function Navbar({ health, onOpenCreateModal, onRefresh }) {
  const isHealthy = health?.database_status === 'healthy';
  const dbEngine = health?.database_engine ? health.database_engine.toUpperCase() : 'UNKNOWN';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E5E5E0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-[#18181B] text-white flex items-center justify-center shrink-0">
            <TerminalSquare className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="font-semibold text-[15px] text-[#18181B] tracking-tight whitespace-nowrap">
              ITDesk-Pro
            </span>
            <span className="hidden sm:inline text-xs text-[#71717A] border-l border-[#E5E5E0] pl-2.5 truncate">
              Autonomous Incident Remediation &amp; Self-Healing Engine
            </span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Quiet system status indicator */}
          <div
            className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#F6F6F4] border border-[#E5E5E0] text-xs text-[#52525B]"
            title={isHealthy ? 'Database connection healthy' : 'Database offline or unreachable'}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isHealthy ? 'bg-[#2B7A4B]' : 'bg-[#D92D20]'
              }`}
            />
            <span className="font-medium text-[#18181B]">{dbEngine}</span>
            <span className="text-[#71717A]">{isHealthy ? 'Connected' : 'Offline'}</span>
          </div>

          <button
            onClick={onRefresh}
            className="p-2 text-[#52525B] hover:text-[#18181B] bg-white hover:bg-[#F6F6F4] rounded-md transition-colors border border-[#D4D4CE]"
            title="Refresh incidents"
            aria-label="Refresh incidents"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>

          <button
            onClick={onOpenCreateModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#18181B] hover:bg-[#27272A] text-white font-medium text-xs rounded-md transition-colors shadow-[0_1px_2px_rgba(24,24,27,0.08)]"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>New incident</span>
          </button>
        </div>
      </div>
    </header>
  );
}
