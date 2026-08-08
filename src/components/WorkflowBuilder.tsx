import React, { useState } from 'react';
import { FiPlus, FiTrash2, FiEdit2, FiMove, FiChevronRight, FiSave, FiX } from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import clsx from 'clsx';

interface WorkflowStep {
  id: number;
  phase: string;
  tool: string;
  name: string;
  description: string;
}

interface WorkflowBuilderProps {
  isDark: boolean;
}

const PHASE_COLORS: Record<string, { border: string; bg: string; text: string; dot: string }> = {
  trigger:    { border: 'border-violet-500/30', bg: 'bg-violet-500/8',  text: 'text-violet-400', dot: 'bg-violet-500' },
  understand: { border: 'border-cyan-400/30',   bg: 'bg-cyan-400/8',    text: 'text-cyan-400',   dot: 'bg-cyan-400' },
  plan:       { border: 'border-purple-400/30', bg: 'bg-purple-400/8',  text: 'text-purple-400', dot: 'bg-purple-400' },
  decide:     { border: 'border-pink-400/30',   bg: 'bg-pink-400/8',    text: 'text-pink-400',   dot: 'bg-pink-400' },
  execute:    { border: 'border-amber-400/30',  bg: 'bg-amber-400/8',   text: 'text-amber-400',  dot: 'bg-amber-400' },
  verify:     { border: 'border-emerald-400/30',bg: 'bg-emerald-400/8', text: 'text-emerald-400',dot: 'bg-emerald-400' },
  complete:   { border: 'border-emerald-400/30',bg: 'bg-emerald-400/8', text: 'text-emerald-400',dot: 'bg-emerald-400' },
};

const PHASE_OPTIONS = ['trigger', 'understand', 'plan', 'decide', 'execute', 'verify', 'complete'];
const TOOL_OPTIONS = ['Gmail API', 'Gemini Flash', 'GoogleSheets API', 'Stripe API', 'Firestore', 'Policy Engine', 'Webhook'];

const DEFAULT_STEPS: WorkflowStep[] = [
  { id: 1, phase: 'trigger',    tool: 'Gmail API',       name: 'Detect Invoice Email',       description: 'Poll inbox for PDF invoice attachments' },
  { id: 2, phase: 'understand', tool: 'Gemini Flash',    name: 'Extract Structured Data',     description: 'Parse vendor, amount, due date from attachment' },
  { id: 3, phase: 'plan',       tool: 'GoogleSheets API',name: 'Log to Master Spreadsheet',   description: 'Append row to Invoices tab' },
  { id: 4, phase: 'decide',     tool: 'Policy Engine',   name: 'Evaluate Payment Status',     description: 'Check Stripe & select escalation tier' },
  { id: 5, phase: 'execute',    tool: 'Gmail API',       name: 'Send Reminder Email',         description: 'Dispatch tone-matched reminder email' },
  { id: 6, phase: 'verify',     tool: 'Stripe API',      name: 'Verify Payment Receipt',      description: 'Re-query Stripe for payment confirmation' },
  { id: 7, phase: 'complete',   tool: 'Firestore',       name: 'Close Workflow & Log Metrics',description: 'Mark complete and update time-saved' },
];

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({ isDark }) => {
  const [steps, setSteps] = useState<WorkflowStep[]>(DEFAULT_STEPS);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);

  const addStep = () => {
    const newId = Math.max(...steps.map(s => s.id), 0) + 1;
    setSteps(prev => [...prev, {
      id: newId,
      phase: 'execute',
      tool: 'Gmail API',
      name: 'New Action Step',
      description: 'Describe what this step does',
    }]);
    setEditingId(newId);
  };

  const removeStep = (id: number) => setSteps(prev => prev.filter(s => s.id !== id));

  const updateStep = (id: number, field: keyof WorkflowStep, value: string) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDrop = (index: number) => {
    if (dragIndex === null || dragIndex === index) return;
    const next = [...steps];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(index, 0, moved);
    setSteps(next);
    setDragIndex(null);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    setEditingId(null);
  };

  return (
    <div className={clsx(
      'rounded-2xl border flex flex-col overflow-hidden',
      'border-black/[0.07] bg-white'
    )}>
      {/* Builder Header */}
      <div className={clsx(
        'flex items-center justify-between px-5 py-4 border-b flex-shrink-0',
        'border-black/[0.06]'
      )}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/12 flex items-center justify-center">
            <HiOutlineCpuChip className="text-violet-400 text-sm" />
          </div>
          <div>
            <h3 className={clsx('text-sm font-bold', 'text-slate-800')}>
              Workflow Builder
            </h3>
            <p className={clsx('text-[11px]', 'text-slate-400')}>
              Visual 7-phase execution designer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={addStep} className="btn-secondary text-xs px-3 py-1.5">
            <FiPlus className="text-xs" />
            Add Step
          </button>
          <button
            onClick={handleSave}
            className={clsx('btn-primary text-xs px-3 py-1.5 transition-all', saved && 'bg-emerald-500')}
          >
            <FiSave className="text-xs" />
            {saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>
      </div>

      {/* Steps Timeline */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-2 max-h-[480px]">
        {steps.map((step, index) => {
          const colors = PHASE_COLORS[step.phase] ?? PHASE_COLORS.execute;
          const isEditing = editingId === step.id;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="relative">
              {/* Connector */}
              {!isLast && (
                <div className="absolute left-[21px] top-[52px] w-0.5 h-4 z-0"
                  style={{ background: 'rgba(255,255,255,0.06)' }} />
              )}

              {/* Step Card */}
              <div
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                className={clsx(
                  'relative z-10 rounded-xl border transition-all duration-200',
                  colors.border,
                  isDark
                    ? `${isEditing ? 'bg-canvas-750' : 'bg-canvas-800/60'}`
                    : `${isEditing ? 'bg-slate-50' : 'bg-white/80'}`,
                  dragIndex === index && 'opacity-50 scale-[0.98]',
                  'hover:scale-[1.005] cursor-grab active:cursor-grabbing'
                )}
              >
                {isEditing ? (
                  // Expanded Edit Mode
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={clsx('block text-[10px] font-bold uppercase tracking-wider mb-1', 'text-slate-400')}>
                          Phase
                        </label>
                        <select
                          value={step.phase}
                          onChange={e => updateStep(step.id, 'phase', e.target.value)}
                          className={clsx('w-full rounded-lg px-3 py-2 text-xs font-medium outline-none border', 'bg-slate-100 border-black/[0.08] text-slate-700')}
                        >
                          {PHASE_OPTIONS.map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={clsx('block text-[10px] font-bold uppercase tracking-wider mb-1', 'text-slate-400')}>
                          Tool
                        </label>
                        <select
                          value={step.tool}
                          onChange={e => updateStep(step.id, 'tool', e.target.value)}
                          className={clsx('w-full rounded-lg px-3 py-2 text-xs font-medium outline-none border', 'bg-slate-100 border-black/[0.08] text-slate-700')}
                        >
                          {TOOL_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={clsx('block text-[10px] font-bold uppercase tracking-wider mb-1', 'text-slate-400')}>
                        Step Name
                      </label>
                      <input
                        type="text"
                        value={step.name}
                        onChange={e => updateStep(step.id, 'name', e.target.value)}
                        className={clsx('w-full rounded-lg px-3 py-2 text-sm font-medium outline-none border', 'bg-slate-100 border-black/[0.08] text-slate-700')}
                      />
                    </div>
                    <div>
                      <label className={clsx('block text-[10px] font-bold uppercase tracking-wider mb-1', 'text-slate-400')}>
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={step.description}
                        onChange={e => updateStep(step.id, 'description', e.target.value)}
                        className={clsx('w-full rounded-lg px-3 py-2 text-sm outline-none border resize-none', 'bg-slate-100 border-black/[0.08] text-slate-700')}
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => setEditingId(null)} className="btn-secondary text-xs px-3 py-1.5">
                        <FiX className="text-xs" /> Cancel
                      </button>
                      <button onClick={() => setEditingId(null)} className="btn-primary text-xs px-3 py-1.5">
                        <FiSave className="text-xs" /> Apply
                      </button>
                    </div>
                  </div>
                ) : (
                  // Collapsed View
                  <div className="flex items-center gap-3 p-3">
                    {/* Step Number Dot */}
                    <div className={clsx('flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center', `${colors.bg}`)}>
                      <span className={clsx('text-xs font-black', colors.text)}>
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className={clsx('text-[10px] font-black uppercase tracking-wider', colors.text)}>
                          {step.phase}
                        </span>
                        <span className={clsx('text-[10px] px-1.5 py-0.5 rounded font-medium', 'bg-slate-100 text-slate-400')}>
                          {step.tool}
                        </span>
                      </div>
                      <p className={clsx('text-sm font-semibold truncate', 'text-slate-700')}>
                        {step.name}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setEditingId(step.id)}
                        className={clsx('p-1.5 rounded-lg transition-colors', 'hover:bg-slate-100 text-slate-400 hover:text-slate-600')}
                      >
                        <FiEdit2 className="text-xs" />
                      </button>
                      <button
                        onClick={() => removeStep(step.id)}
                        className="p-1.5 rounded-lg transition-colors text-rose-400/60 hover:text-rose-400 hover:bg-rose-500/10"
                      >
                        <FiTrash2 className="text-xs" />
                      </button>
                      <div className={clsx('p-1.5 rounded-lg cursor-grab', 'text-slate-300')}>
                        <FiMove className="text-xs" />
                      </div>
                    </div>

                    <FiChevronRight className={clsx('flex-shrink-0 text-xs ml-1', 'text-slate-300')} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
