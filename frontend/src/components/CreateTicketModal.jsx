import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Clock } from 'lucide-react';

const PRIORITY_LABELS = {
  P1_CRITICAL: 'P1 Critical',
  P2_HIGH: 'P2 High',
  P3_MEDIUM: 'P3 Medium',
  P4_LOW: 'P4 Low',
};

const CATEGORY_LABELS = {
  NETWORK: 'Network',
  ACCESS_MANAGEMENT: 'Access Management',
  HARDWARE: 'Hardware',
  DATABASE: 'Database',
  GENERAL_IT: 'General IT',
};

const SLA_MAP = {
  P1_CRITICAL: '2 hours',
  P2_HIGH: '8 hours',
  P3_MEDIUM: '24 hours',
  P4_LOW: '48 hours',
};

export default function CreateTicketModal({ isOpen, onClose, onTicketCreated, users = [] }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [createdById, setCreatedById] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [triagePreview, setTriagePreview] = useState(null);

  useEffect(() => {
    if (users.length > 0 && !createdById) {
      setCreatedById(users[0].id);
    }
  }, [users, createdById]);

  useEffect(() => {
    if (!title.trim() && !description.trim()) {
      setTriagePreview(null);
      return;
    }

    const text = `${title} ${description}`.toLowerCase();
    let previewPriority = 'P3_MEDIUM';
    let previewCategory = 'GENERAL_IT';

    if (/outage|production down|prod down|database leak|ransomware|data loss|crash/.test(text)) {
      previewPriority = 'P1_CRITICAL';
    } else if (/unreachable|latency|high latency|deadlock|cannot login|auth failure/.test(text)) {
      previewPriority = 'P2_HIGH';
    }

    if (/vpn|gateway|dns|firewall|subnets|router|network|ipsec/.test(text)) {
      previewCategory = 'NETWORK';
    } else if (/login|sso|password|iam|permission|mfa|access|locked/.test(text)) {
      previewCategory = 'ACCESS_MANAGEMENT';
    } else if (/disk|ram|cpu|laptop|hardware|monitor|storage/.test(text)) {
      previewCategory = 'HARDWARE';
    } else if (/sql|postgres|deadlock|query|database|pg_/.test(text)) {
      previewCategory = 'DATABASE';
    }

    setTriagePreview({
      suggestedPriority: previewPriority,
      suggestedCategory: previewCategory,
    });
  }, [title, description]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Title and description are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        title,
        description,
        created_by_id: parseInt(createdById, 10),
        priority: priority || undefined,
        category: category || undefined,
        auto_triage: true,
      };

      await onTicketCreated(payload);
      setTitle('');
      setDescription('');
      setPriority('');
      setCategory('');
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit incident ticket.');
    } finally {
      setLoading(false);
    }
  };

  const effectivePriority = priority || triagePreview?.suggestedPriority || 'P3_MEDIUM';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E5E5E0] rounded-lg max-w-lg w-full shadow-[0_20px_50px_rgba(24,24,27,0.12)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-start justify-between">
          <div>
            <h3 className="text-[15px] font-semibold text-[#18181B]">New incident</h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Priority, category, and SLA deadline are assigned automatically unless overridden.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-[#71717A] hover:text-[#18181B] p-1 rounded hover:bg-[#F6F6F4] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] text-xs rounded-md flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          {/* Reporter */}
          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-1.5">Reporter</label>
            <select
              value={createdById}
              onChange={(e) => setCreatedById(e.target.value)}
              className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-3 py-2 text-xs text-[#18181B] focus:outline-none transition-colors"
            >
              {users.length === 0 ? (
                <option value="">No users found</option>
              ) : (
                users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.full_name} ({u.email}) — {u.role}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-1.5">Title</label>
            <input
              type="text"
              placeholder="e.g. VPN gateway unreachable in EU-West"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-3 py-2 text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none transition-colors"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-1.5">Description</label>
            <textarea
              rows={3}
              placeholder="Symptoms, affected services, region, or relevant error messages..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-3 py-2 text-xs text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none transition-colors resize-none"
              required
            />
          </div>

          {/* Auto-triage Preview Strip */}
          {triagePreview && (
            <div className="px-3.5 py-2.5 bg-[#F6F6F4] border border-[#E5E5E0] rounded-md flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-[11px] font-medium text-[#71717A] uppercase tracking-wide">
                  Detected
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-medium ${
                    triagePreview.suggestedPriority === 'P1_CRITICAL'
                      ? 'text-[#B42318]'
                      : triagePreview.suggestedPriority === 'P2_HIGH'
                      ? 'text-[#9A4A00]'
                      : 'text-[#2B4C7E]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      triagePreview.suggestedPriority === 'P1_CRITICAL'
                        ? 'bg-[#D92D20]'
                        : triagePreview.suggestedPriority === 'P2_HIGH'
                        ? 'bg-[#DC6803]'
                        : 'bg-[#3B6EB5]'
                    }`}
                  />
                  {PRIORITY_LABELS[triagePreview.suggestedPriority]}
                </span>
                <span className="text-[#D4D4CE]">·</span>
                <span className="text-[#18181B] font-medium">
                  {CATEGORY_LABELS[triagePreview.suggestedCategory]}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[#52525B] tabular-nums">
                <Clock className="w-3 h-3 text-[#71717A]" strokeWidth={1.75} />
                SLA {SLA_MAP[effectivePriority]}
              </span>
            </div>
          )}

          {/* Optional Overrides */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                Priority <span className="text-[#A1A1AA] font-normal">(optional)</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-2.5 py-2 text-xs text-[#18181B] focus:outline-none transition-colors"
              >
                <option value="">Auto-detect</option>
                <option value="P1_CRITICAL">P1 Critical (2h SLA)</option>
                <option value="P2_HIGH">P2 High (8h SLA)</option>
                <option value="P3_MEDIUM">P3 Medium (24h SLA)</option>
                <option value="P4_LOW">P4 Low (48h SLA)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#52525B] mb-1.5">
                Category <span className="text-[#A1A1AA] font-normal">(optional)</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-2.5 py-2 text-xs text-[#18181B] focus:outline-none transition-colors"
              >
                <option value="">Auto-detect</option>
                <option value="NETWORK">Network</option>
                <option value="ACCESS_MANAGEMENT">Access Management</option>
                <option value="HARDWARE">Hardware</option>
                <option value="DATABASE">Database</option>
                <option value="GENERAL_IT">General IT</option>
              </select>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#E5E5E0]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-white hover:bg-[#F6F6F4] border border-[#D4D4CE] rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || users.length === 0}
              className="px-4 py-1.5 text-xs font-medium text-white bg-[#18181B] hover:bg-[#27272A] disabled:opacity-50 rounded-md transition-colors"
            >
              {loading ? 'Creating...' : 'Create incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
