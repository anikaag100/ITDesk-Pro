import React, { useState } from 'react';
import { Search, Play, ChevronRight, AlertCircle, Clock, Check } from 'lucide-react';

const PRIORITY_META = {
  P1_CRITICAL: { label: 'P1 Critical', dot: 'bg-[#D92D20]', text: 'text-[#B42318]' },
  P2_HIGH: { label: 'P2 High', dot: 'bg-[#DC6803]', text: 'text-[#9A4A00]' },
  P3_MEDIUM: { label: 'P3 Medium', dot: 'bg-[#3B6EB5]', text: 'text-[#2B4C7E]' },
  P4_LOW: { label: 'P4 Low', dot: 'bg-[#8C8C85]', text: 'text-[#52525B]' },
};

const STATUS_META = {
  OPEN: { label: 'Open', className: 'bg-[#F2F6FB] text-[#2B4C7E] border-[#CBD8EA]' },
  IN_PROGRESS: { label: 'In progress', className: 'bg-[#FEF7EC] text-[#9A4A00] border-[#F9DBAF]' },
  AUTO_RESOLVING: { label: 'Auto-resolving', className: 'bg-[#F4F4F2] text-[#18181B] border-[#D4D4CE]' },
  RESOLVED: { label: 'Resolved', className: 'bg-[#F1F8F4] text-[#1E603B] border-[#C5E2D0]' },
  CLOSED: { label: 'Closed', className: 'bg-[#F4F4F2] text-[#52525B] border-[#E2E2DC]' },
};

const CATEGORY_LABELS = {
  ACCESS_MANAGEMENT: 'Access',
  NETWORK: 'Network',
  HARDWARE: 'Hardware',
  DATABASE: 'Database',
  GENERAL_IT: 'General IT',
};

export default function TicketList({
  tickets = [],
  onSelectTicket,
  onTriggerRemediation,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const filteredTickets = tickets.filter((ticket) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      ticket.title.toLowerCase().includes(q) ||
      ticket.description.toLowerCase().includes(q) ||
      ticket.id.toString().includes(q);

    const matchesPriority = selectedPriority === 'ALL' || ticket.priority === selectedPriority;
    const matchesCategory = selectedCategory === 'ALL' || ticket.category === selectedCategory;
    const matchesStatus = selectedStatus === 'ALL' || ticket.status === selectedStatus;

    return matchesSearch && matchesPriority && matchesCategory && matchesStatus;
  });

  const hasFilters =
    searchTerm !== '' ||
    selectedPriority !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    selectedStatus !== 'ALL';

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedPriority('ALL');
    setSelectedCategory('ALL');
    setSelectedStatus('ALL');
  };

  const renderSlaBadge = (deadlineStr, ticketStatus) => {
    if (ticketStatus === 'RESOLVED' || ticketStatus === 'CLOSED') {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-[#1E603B] tabular-nums">
          <Check className="w-3.5 h-3.5" strokeWidth={2} />
          <span>SLA met</span>
        </span>
      );
    }

    const now = new Date();
    const deadline = new Date(deadlineStr);
    const diffHours = (deadline - now) / (1000 * 60 * 60);

    if (diffHours < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B42318] tabular-nums">
          <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Breached</span>
        </span>
      );
    }
    if (diffHours < 2) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A4A00] tabular-nums">
          <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{Math.max(1, Math.round(diffHours * 60))}m left</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs text-[#52525B] tabular-nums">
        <Clock className="w-3.5 h-3.5 text-[#A1A1AA]" strokeWidth={1.75} />
        <span>{Math.round(diffHours)}h left</span>
      </span>
    );
  };

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-[#E5E5E0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" strokeWidth={1.75} />
          <input
            type="text"
            placeholder="Search by title, description, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#F6F6F4] hover:bg-[#F1F1EE] focus:bg-white border border-[#E5E5E0] focus:border-[#18181B] rounded-md pl-8 pr-3 py-1.5 text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented priority filter */}
          <div className="inline-flex items-center bg-[#F1F1EE] p-0.5 rounded-md border border-[#E5E5E0]">
            {[
              { value: 'ALL', label: 'All' },
              { value: 'P1_CRITICAL', label: 'P1' },
              { value: 'P2_HIGH', label: 'P2' },
              { value: 'P3_MEDIUM', label: 'P3' },
              { value: 'P4_LOW', label: 'P4' },
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setSelectedPriority(item.value)}
                className={`px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors ${
                  selectedPriority === item.value
                    ? 'bg-white text-[#18181B] shadow-[0_1px_2px_rgba(24,24,27,0.06)]'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-2.5 py-1.5 text-xs text-[#18181B] focus:outline-none transition-colors"
          >
            <option value="ALL">All categories</option>
            <option value="NETWORK">Network</option>
            <option value="ACCESS_MANAGEMENT">Access</option>
            <option value="HARDWARE">Hardware</option>
            <option value="DATABASE">Database</option>
            <option value="GENERAL_IT">General IT</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            aria-label="Filter by status"
            className="bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-2.5 py-1.5 text-xs text-[#18181B] focus:outline-none transition-colors"
          >
            <option value="ALL">All statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="AUTO_RESOLVING">Auto-resolving</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          {hasFilters && (
            <button
              onClick={resetFilters}
              className="text-xs text-[#71717A] hover:text-[#18181B] px-2 py-1 font-medium transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAF8] text-[11px] font-medium text-[#71717A] uppercase tracking-wide border-b border-[#E5E5E0]">
              <th className="py-2.5 pl-5 pr-3 w-24">ID</th>
              <th className="py-2.5 px-3">Incident</th>
              <th className="py-2.5 px-3 w-32">Priority</th>
              <th className="py-2.5 px-3 w-28">Category</th>
              <th className="py-2.5 px-3 w-32">Status</th>
              <th className="py-2.5 px-3 w-28">SLA</th>
              <th className="py-2.5 pl-3 pr-5 w-36 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEFEA] text-xs">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-14 px-4">
                  <p className="text-sm font-medium text-[#18181B]">
                    {hasFilters ? 'No incidents match your filters' : 'No incidents logged yet'}
                  </p>
                  <p className="text-xs text-[#71717A] mt-1">
                    {hasFilters
                      ? 'Try clearing your search term or adjusting the filter controls.'
                      : 'Create a new incident ticket to test smart triage and automated remediation.'}
                  </p>
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket) => {
                const priority = PRIORITY_META[ticket.priority] || PRIORITY_META.P4_LOW;
                const status = STATUS_META[ticket.status] || STATUS_META.OPEN;
                const categoryLabel = CATEGORY_LABELS[ticket.category] || ticket.category;
                const canRemediate = ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED';

                return (
                  <tr
                    key={ticket.id}
                    onClick={() => onSelectTicket(ticket.id)}
                    className="hover:bg-[#FAFAF8] transition-colors cursor-pointer group"
                  >
                    <td className="py-3 pl-5 pr-3 font-mono text-[11px] text-[#71717A] tabular-nums whitespace-nowrap">
                      INC-{String(ticket.id).padStart(3, '0')}
                    </td>

                    <td className="py-3 px-3 min-w-[220px]">
                      <div className="font-medium text-[#18181B] group-hover:underline underline-offset-2 decoration-[#A1A1AA] line-clamp-1">
                        {ticket.title}
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 font-medium ${priority.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                        <span>{priority.label}</span>
                      </span>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap text-[#52525B]">
                      {categoryLabel}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${status.className}`}>
                        {status.label}
                      </span>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {renderSlaBadge(ticket.sla_deadline, ticket.status)}
                    </td>

                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1.5">
                        {canRemediate && (
                          <button
                            onClick={() => onTriggerRemediation(ticket)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-[#18181B] text-[#18181B] hover:text-white border border-[#D4D4CE] hover:border-[#18181B] font-medium text-[11px] rounded-md transition-colors"
                            title="Run automated remediation runbook"
                          >
                            <Play className="w-3 h-3" strokeWidth={2} />
                            <span>Run fix</span>
                          </button>
                        )}
                        <button
                          onClick={() => onSelectTicket(ticket.id)}
                          className="p-1 text-[#A1A1AA] hover:text-[#18181B] rounded transition-colors"
                          title="Inspect incident"
                          aria-label="Inspect incident"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer count */}
      <div className="px-5 py-2.5 border-t border-[#E5E5E0] bg-[#FAFAF8] flex items-center justify-between text-[11px] text-[#71717A] tabular-nums">
        <span>
          Showing {filteredTickets.length} of {tickets.length} incident{tickets.length === 1 ? '' : 's'}
        </span>
        <span>Click any row to view full audit log</span>
      </div>
    </div>
  );
}
