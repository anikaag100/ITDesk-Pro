import React from 'react';
import { X, Play, User, Terminal } from 'lucide-react';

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

export default function TicketDetailDrawer({ ticket, isOpen, onClose, onTriggerRemediation }) {
  if (!isOpen || !ticket) return null;

  const formatDate = (isoStr) => {
    if (!isoStr) return 'N/A';
    return new Date(isoStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const priority = PRIORITY_META[ticket.priority] || PRIORITY_META.P4_LOW;
  const status = STATUS_META[ticket.status] || STATUS_META.OPEN;
  const canRemediate = ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-white border-l border-[#E5E5E0] w-full max-w-xl h-full flex flex-col shadow-[0_0_40px_rgba(24,24,27,0.1)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 text-xs mb-1.5 flex-wrap">
              <span className="font-mono text-[#71717A] tabular-nums">
                INC-{String(ticket.id).padStart(3, '0')}
              </span>
              <span className="text-[#D4D4CE]">·</span>
              <span className={`inline-flex items-center gap-1.5 font-medium ${priority.text}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                {priority.label}
              </span>
              <span className="text-[#D4D4CE]">·</span>
              <span className="text-[#52525B]">{ticket.category}</span>
            </div>
            <h2 className="text-base font-semibold text-[#18181B] leading-snug">{ticket.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#71717A] hover:text-[#18181B] hover:bg-[#F6F6F4] rounded-md transition-colors shrink-0"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Metadata Grid */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 pb-5 border-b border-[#EFEFEA] text-xs">
            <div>
              <dt className="text-[#71717A] mb-1">Status</dt>
              <dd>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${status.className}`}>
                  {status.label}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[#71717A] mb-1">SLA deadline</dt>
              <dd className="font-mono text-[#18181B] tabular-nums">{formatDate(ticket.sla_deadline)}</dd>
            </div>
            <div>
              <dt className="text-[#71717A] mb-1">Reporter</dt>
              <dd className="text-[#18181B] font-medium">
                {ticket.created_by?.full_name || `User #${ticket.created_by_id}`}
              </dd>
            </div>
            <div>
              <dt className="text-[#71717A] mb-1">Assignee</dt>
              <dd className="text-[#18181B] font-medium">
                {ticket.assigned_to?.full_name || 'Unassigned'}
              </dd>
            </div>
          </dl>

          {/* Description */}
          <div>
            <h4 className="text-xs font-medium text-[#71717A] mb-2">Description</h4>
            <div className="p-3.5 bg-[#F6F6F4] border border-[#E5E5E0] rounded-md text-xs text-[#18181B] leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </div>
          </div>

          {/* Remediation CTA */}
          {canRemediate && (
            <div className="px-4 py-3.5 bg-[#FAFAF8] border border-[#E5E5E0] rounded-md flex items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-semibold text-[#18181B]">Automated runbook available</h4>
                <p className="text-[11px] text-[#71717A] mt-0.5">
                  Execute a self-healing script matched to {ticket.category}.
                </p>
              </div>
              <button
                onClick={() => onTriggerRemediation(ticket)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#18181B] hover:bg-[#27272A] text-white font-medium text-xs rounded-md transition-colors shrink-0"
              >
                <Play className="w-3 h-3" strokeWidth={2} />
                <span>Run fix</span>
              </button>
            </div>
          )}

          {/* Audit Timeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-medium text-[#71717A]">
                Activity &amp; audit log
              </h4>
              <span className="text-[11px] font-mono text-[#A1A1AA] tabular-nums">
                {ticket.audit_logs?.length || 0} entries
              </span>
            </div>

            <div className="space-y-4 relative before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-px before:bg-[#E5E5E0]">
              {!ticket.audit_logs || ticket.audit_logs.length === 0 ? (
                <p className="text-xs text-[#71717A] pl-8">No audit logs recorded yet.</p>
              ) : (
                ticket.audit_logs.map((log) => {
                  const isBot = log.actor_type === 'SYSTEM_BOT';
                  return (
                    <div key={log.id} className="relative pl-8">
                      <div
                        className={`absolute left-0 top-0.5 w-[23px] h-[23px] rounded-full border flex items-center justify-center ${
                          isBot
                            ? 'bg-[#18181B] border-[#18181B] text-white'
                            : 'bg-white border-[#D4D4CE] text-[#52525B]'
                        }`}
                      >
                        {isBot ? (
                          <Terminal className="w-3 h-3" strokeWidth={2} />
                        ) : (
                          <User className="w-3 h-3" strokeWidth={2} />
                        )}
                      </div>

                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-medium text-[#18181B]">
                              {log.action.replaceAll('_', ' ')}
                            </span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#F1F1EE] text-[#52525B] border border-[#E5E5E0]">
                              {isBot ? 'BOT' : 'USER'}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[#71717A] tabular-nums shrink-0">
                            {formatDate(log.timestamp)}
                          </span>
                        </div>

                        {log.details && (
                          <div
                            className={`mt-2 p-3 rounded-md border text-[11px] font-mono leading-relaxed space-y-1 ${
                              isBot
                                ? 'bg-[#141416] border-[#27272A] text-[#D4D4D8]'
                                : 'bg-[#FAFAF8] border-[#E5E5E0] text-[#52525B]'
                            }`}
                          >
                            {log.details.summary && (
                              <p className={isBot ? 'text-[#6EE7B7] font-medium' : 'text-[#18181B] font-medium'}>
                                {log.details.summary}
                              </p>
                            )}
                            {log.details.logs && (
                              <div className="space-y-0.5 pt-1">
                                {log.details.logs.map((line, i) => (
                                  <div key={i} className="text-[#A1A1AA]">
                                    {line}
                                  </div>
                                ))}
                              </div>
                            )}
                            {log.details.notes && (
                              <p className={isBot ? 'text-[#D4D4D8]' : 'text-[#52525B]'}>
                                {log.details.notes}
                              </p>
                            )}
                            {!log.details.summary && !log.details.logs && !log.details.notes && (
                              <div className="space-y-0.5">
                                {log.details.priority && <div>Priority: {log.details.priority}</div>}
                                {log.details.category && <div>Category: {log.details.category}</div>}
                                {log.details.previous_status && log.details.new_status && (
                                  <div>
                                    Status: {log.details.previous_status} → {log.details.new_status}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
