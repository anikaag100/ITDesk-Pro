import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MetricsOverview from './components/MetricsOverview';
import TicketList from './components/TicketList';
import CreateTicketModal from './components/CreateTicketModal';
import TicketDetailDrawer from './components/TicketDetailDrawer';
import RunbookRunner from './components/RunbookRunner';
import { api } from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  const [health, setHealth] = useState(null);
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [selectedTicketDetail, setSelectedTicketDetail] = useState(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const [remediationTicket, setRemediationTicket] = useState(null);
  const [isRunbookRunnerOpen, setIsRunbookRunnerOpen] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthRes, usersRes, ticketsRes] = await Promise.all([
        api.getHealth().catch(() => ({ database_status: 'unhealthy', database_engine: 'none' })),
        api.getUsers().catch(() => []),
        api.getTickets({ limit: 100 }).catch(() => ({ items: [] })),
      ]);

      setHealth(healthRes);
      setUsers(usersRes);
      setTickets(ticketsRes.items || []);
    } catch (err) {
      console.error('Data fetch error:', err);
      setError('Could not connect to backend server API.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    try {
      const ticketsRes = await api.getTickets({ limit: 100 });
      setTickets(ticketsRes.items || []);

      if (selectedTicketId) {
        const detailRes = await api.getTicketDetail(selectedTicketId);
        setSelectedTicketDetail(detailRes);
      }
    } catch (err) {
      console.error('Refresh failed:', err);
    }
  };

  const handleCreateTicket = async (ticketPayload) => {
    await api.createTicket(ticketPayload);
    await handleRefresh();
  };

  const handleSelectTicket = async (ticketId) => {
    setSelectedTicketId(ticketId);
    setIsDetailDrawerOpen(true);
    try {
      const detail = await api.getTicketDetail(ticketId);
      setSelectedTicketDetail(detail);
    } catch (err) {
      console.error('Failed to fetch ticket detail:', err);
    }
  };

  const handleOpenRemediation = (ticket) => {
    setRemediationTicket(ticket);
    setIsRunbookRunnerOpen(true);
  };

  const handleRemediationComplete = async () => {
    await handleRefresh();
  };

  return (
    <div className="min-h-screen bg-[#F6F6F4] text-[#18181B] flex flex-col">
      <Navbar
        health={health}
        onOpenCreateModal={() => setIsCreateModalOpen(true)}
        onRefresh={handleRefresh}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {/* Page Heading */}
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[#18181B]">Incidents</h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              Monitor active alerts, track SLA deadlines, and run automated remediation scripts.
            </p>
          </div>
          {loading && (
            <span className="text-[11px] text-[#71717A]">Loading…</span>
          )}
        </div>

        {error && (
          <div className="mb-5 px-4 py-3 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] rounded-md flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span className="text-xs font-medium">{error}</span>
            </div>
            <button
              onClick={fetchInitialData}
              className="px-2.5 py-1 bg-white hover:bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] font-medium text-xs rounded transition-colors inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" strokeWidth={1.75} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <MetricsOverview tickets={tickets} />

        <TicketList
          tickets={tickets}
          onSelectTicket={handleSelectTicket}
          onTriggerRemediation={handleOpenRemediation}
        />
      </main>

      <CreateTicketModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onTicketCreated={handleCreateTicket}
        users={users}
      />

      <TicketDetailDrawer
        ticket={selectedTicketDetail}
        isOpen={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedTicketDetail(null);
        }}
        onTriggerRemediation={handleOpenRemediation}
      />

      <RunbookRunner
        ticket={remediationTicket}
        isOpen={isRunbookRunnerOpen}
        onClose={() => {
          setIsRunbookRunnerOpen(false);
          setRemediationTicket(null);
        }}
        onRemediationComplete={handleRemediationComplete}
      />

      <footer className="border-t border-[#E5E5E0] bg-white/60 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] text-[#71717A]">
          <span>ITDesk-Pro</span>
          <span>Automated IT Support &amp; Incident Resolver</span>
        </div>
      </footer>
    </div>
  );
}
