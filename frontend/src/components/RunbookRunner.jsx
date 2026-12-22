import React, { useState, useEffect } from 'react';
import { X, Terminal, CheckCircle2, AlertCircle, Loader2, Play } from 'lucide-react';
import { api } from '../services/api';

export default function RunbookRunner({ ticket, isOpen, onClose, onRemediationComplete }) {
  const [runbooks, setRunbooks] = useState([]);
  const [selectedRunbookId, setSelectedRunbookId] = useState('');
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([]);

  useEffect(() => {
    if (isOpen) {
      fetchRunbooks();
      setResult(null);
      setError('');
      setTerminalLogs([]);
    }
  }, [isOpen]);

  const fetchRunbooks = async () => {
    try {
      const data = await api.getRunbooks();
      setRunbooks(data);
      const match = data.find((rb) => rb.target_category === ticket?.category);
      if (match) {
        setSelectedRunbookId(match.id);
      } else if (data.length > 0) {
        setSelectedRunbookId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load runbooks:', err);
    }
  };

  if (!isOpen || !ticket) return null;

  const handleExecute = async () => {
    setExecuting(true);
    setError('');
    setTerminalLogs([
      `$ runbook exec ${selectedRunbookId || 'auto'} --ticket=${ticket.id}`,
      `Connecting to agent host for INC-${String(ticket.id).padStart(3, '0')}...`,
      `Target: "${ticket.title}"`,
    ]);

    try {
      const res = await api.triggerRemediation(ticket.id, selectedRunbookId || null);
      setResult(res);

      if (res.logs && res.logs.length > 0) {
        let step = 0;
        const interval = setInterval(() => {
          if (step < res.logs.length) {
            const currentLog = res.logs[step];
            setTerminalLogs((prev) => [...prev, currentLog]);
            step++;
          } else {
            clearInterval(interval);
            setExecuting(false);
            onRemediationComplete(res);
          }
        }, 250);
      } else {
        setExecuting(false);
        onRemediationComplete(res);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Remediation execution failed.');
      setExecuting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E5E5E0] rounded-lg max-w-2xl w-full shadow-[0_20px_50px_rgba(24,24,27,0.14)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[15px] font-semibold text-[#18181B]">Run automated remediation</h3>
            <p className="text-xs text-[#71717A] mt-0.5 font-mono">
              INC-{String(ticket.id).padStart(3, '0')} · {ticket.category}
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

        <div className="px-6 py-5 space-y-4">
          {error && (
            <div className="p-3 bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] text-xs rounded-md flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          {/* Runbook Select */}
          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-1.5">Runbook</label>
            <select
              value={selectedRunbookId}
              onChange={(e) => setSelectedRunbookId(e.target.value)}
              disabled={executing || result !== null}
              className="w-full bg-white border border-[#D4D4CE] hover:border-[#A1A1AA] focus:border-[#18181B] rounded-md px-3 py-2 text-xs text-[#18181B] focus:outline-none disabled:bg-[#F6F6F4] disabled:text-[#71717A] transition-colors"
            >
              {runbooks.map((rb) => (
                <option key={rb.id} value={rb.id}>
                  {rb.id} — {rb.name} ({rb.target_category})
                </option>
              ))}
            </select>
          </div>

          {/* Grounded Console Pane */}
          <div className="rounded-md overflow-hidden border border-[#27272A] bg-[#141416]">
            <div className="px-3.5 py-2 bg-[#1C1C1F] border-b border-[#27272A] flex items-center justify-between text-[11px] font-mono text-[#A1A1AA]">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#71717A]" strokeWidth={1.75} />
                <span>stdout</span>
              </span>
              {result && (
                <span className="text-[#6EE7B7] tabular-nums">{result.execution_time_ms} ms</span>
              )}
            </div>

            <div className="p-4 font-mono text-[11px] leading-relaxed h-56 overflow-y-auto space-y-1 text-[#D4D4D8]">
              {terminalLogs.length === 0 ? (
                <div className="text-[#71717A] h-full flex items-center justify-center">
                  Ready to run. Output will stream here.
                </div>
              ) : (
                terminalLogs.map((line, idx) => {
                  const isCommand = line.startsWith('$ ');
                  const isSuccess =
                    line.includes('RESULT') ||
                    line.includes('restored') ||
                    line.includes('reclaimed') ||
                    line.includes('successfully');
                  const isStep = line.includes('STEP');
                  return (
                    <div
                      key={idx}
                      className={
                        isCommand
                          ? 'text-white font-medium mb-1'
                          : isSuccess
                          ? 'text-[#6EE7B7]'
                          : isStep
                          ? 'text-[#93C5FD]'
                          : 'text-[#A1A1AA]'
                      }
                    >
                      {line}
                    </div>
                  );
                })
              )}

              {executing && (
                <div className="flex items-center gap-2 text-[#A1A1AA] pt-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Running...</span>
                </div>
              )}
            </div>
          </div>

          {/* Completion Summary */}
          {result && (
            <div className="px-3.5 py-3 bg-[#F1F8F4] border border-[#C5E2D0] rounded-md flex items-center justify-between gap-3">
              <div className="flex items-start gap-2 text-xs text-[#1E603B]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                <div>
                  <div className="font-semibold">Ticket marked as resolved</div>
                  <p className="text-[11px] text-[#2B5A3F] mt-0.5">{result.summary}</p>
                </div>
              </div>
              <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-[#C5E2D0] text-[#1E603B]">
                {result.execution_status || 'SUCCESS'}
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E5E0]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#18181B] bg-white hover:bg-[#F6F6F4] border border-[#D4D4CE] rounded-md transition-colors"
            >
              {result ? 'Done' : 'Cancel'}
            </button>

            {!result && (
              <button
                onClick={handleExecute}
                disabled={executing}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-[#18181B] hover:bg-[#27272A] disabled:opacity-50 rounded-md transition-colors"
              >
                {executing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Executing...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" strokeWidth={2} />
                    <span>Execute runbook</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
