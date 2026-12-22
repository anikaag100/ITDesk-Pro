import React from 'react';

export default function MetricsOverview({ tickets = [] }) {
  const total = tickets.length;
  const openCount = tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS' || t.status === 'AUTO_RESOLVING').length;
  const activeP1 = tickets.filter(
    (t) => t.priority === 'P1_CRITICAL' && t.status !== 'RESOLVED' && t.status !== 'CLOSED'
  ).length;
  const autoResolved = tickets.filter((t) => t.status === 'RESOLVED').length;

  const now = new Date();
  const compliantTickets = tickets.filter((t) => {
    if (t.status === 'RESOLVED' || t.status === 'CLOSED') return true;
    return new Date(t.sla_deadline) > now;
  });
  const slaHealthPct = total > 0 ? Math.round((compliantTickets.length / total) * 100) : 100;

  const metrics = [
    {
      label: 'Total incidents',
      value: total,
      detail: openCount === 1 ? '1 currently active' : `${openCount} currently active`,
      dotColor: 'bg-[#71717A]',
    },
    {
      label: 'Active P1 critical',
      value: activeP1,
      detail: activeP1 > 0 ? 'Immediate response needed' : 'No open critical alerts',
      dotColor: activeP1 > 0 ? 'bg-[#D92D20]' : 'bg-[#A1A1AA]',
      valueColor: activeP1 > 0 ? 'text-[#B42318]' : 'text-[#18181B]',
    },
    {
      label: 'Resolved by bot',
      value: autoResolved,
      detail: total > 0 ? `${Math.round((autoResolved / total) * 100)}% of total volume` : 'No tickets yet',
      dotColor: 'bg-[#2B7A4B]',
    },
    {
      label: 'SLA compliance',
      value: `${slaHealthPct}%`,
      detail: `${compliantTickets.length} of ${total} within target`,
      dotColor: slaHealthPct >= 90 ? 'bg-[#2B7A4B]' : slaHealthPct >= 75 ? 'bg-[#DC6803]' : 'bg-[#D92D20]',
      valueColor: slaHealthPct >= 90 ? 'text-[#18181B]' : slaHealthPct >= 75 ? 'text-[#9A4A00]' : 'text-[#B42318]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#E5E5E0] rounded-lg divide-y sm:divide-y-0 mb-5 overflow-hidden">
      {metrics.map((item, idx) => (
        <div
          key={item.label}
          className={`px-5 py-4 flex flex-col justify-between ${
            idx > 0 ? 'lg:border-l lg:border-[#E5E5E0]' : ''
          } ${idx === 1 || idx === 3 ? 'sm:border-l sm:border-[#E5E5E0]' : ''} ${
            idx >= 2 ? 'sm:border-t sm:border-[#E5E5E0] lg:border-t-0' : ''
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.dotColor}`} />
            <span className="text-xs font-medium text-[#52525B]">{item.label}</span>
          </div>
          <div className={`text-2xl font-semibold tracking-tight tabular-nums ${item.valueColor || 'text-[#18181B]'}`}>
            {item.value}
          </div>
          <p className="text-[11px] text-[#71717A] mt-1">{item.detail}</p>
        </div>
      ))}
    </div>
  );
}
