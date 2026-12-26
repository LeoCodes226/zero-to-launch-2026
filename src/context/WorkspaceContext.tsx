import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { calculateReadiness, type ReadinessResult } from '../domain/readiness.ts';
import { evaluateBidNoBid, type BidNoBidResult } from '../domain/bidNoBid.ts';
import type {
  ApprovalRecord,
  AuditEvent,
  BidNoBidState,
  ChecklistItem,
  ComplianceStatus,
  EvidenceRecord,
  Opportunity,
  ProposalSection,
  Requirement,
  SourceDocument,
  StageTrace,
  TaskStage,
  TeamRole,
  WorkflowTask,
  WorkspacePreferences,
  WorkspaceState,
} from '../domain/types.ts';
import { fetchServerHealth, type ServerHealth } from '../services/aiClient.ts';
import { loadWorkspace, resetWorkspaceStorage, saveWorkspace } from '../services/storage.ts';

interface ToastMessage {
  id: string;
  text: string;
  kind: 'info' | 'success' | 'warning' | 'error';
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  activeOpportunity: Opportunity;
  readiness: ReadinessResult;
  bidNoBid: BidNoBidResult;
  allReadiness: Record<string, ReadinessResult>;
  health: ServerHealth;
  currentPath: string;
  navigate: (path: string) => void;
  setActiveOpportunity: (id: string) => void;
  toggleTheme: () => void;
  updatePreferences: (patch: Partial<WorkspacePreferences>) => void;
  resetDemo: () => void;
  toast: ToastMessage | null;
  notify: (text: string, kind?: ToastMessage['kind']) => void;
  clearToast: () => void;

  // Opportunity mutators
  updateOpportunityMeta: (id: string, patch: Partial<Opportunity>) => void;
  createOpportunityFromIntake: (opp: Opportunity) => void;
  applyExtractionToActive: (
    doc: SourceDocument,
    metaPatch: Partial<Opportunity>,
    extractedReqs: Requirement[],
    trace: StageTrace,
    replaceExisting: boolean
  ) => void;

  // Requirement mutators
  addRequirement: (req: Requirement) => void;
  updateRequirement: (reqId: string, patch: Partial<Requirement>) => void;
  deleteRequirement: (reqId: string) => void;
  toggleEvidenceOnRequirement: (reqId: string, evidenceId: string) => void;

  // Evidence library mutators
  addEvidence: (ev: EvidenceRecord) => void;
  updateEvidence: (id: string, patch: Partial<EvidenceRecord>) => void;
  deleteEvidence: (id: string) => void;

  // Proposal mutators
  updateProposalSection: (
    sectionId: string,
    patch: Partial<ProposalSection>,
    revisionSummary?: string,
    revisionMode?: 'gemini' | 'deterministic' | 'manual'
  ) => void;

  // Collaboration mutators
  addTask: (task: WorkflowTask) => void;
  moveTask: (taskId: string, stage: TaskStage) => void;
  updateTask: (taskId: string, patch: Partial<WorkflowTask>) => void;
  addTaskComment: (taskId: string, author: TeamRole, text: string) => void;
  updateApproval: (approvalId: string, status: ApprovalRecord['status'], notes: string) => void;

  // Checklist & submission mutators
  toggleChecklistItem: (itemId: string) => void;
  addChecklistItem: (item: ChecklistItem) => void;
  updateBidNoBid: (next: BidNoBidState) => void;
  confirmManualSubmission: () => void;
  addStageTrace: (trace: StageTrace) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function makeAudit(
  actor: string,
  action: string,
  entity: string,
  detail: string,
  opportunityId?: string,
  kind: AuditEvent['kind'] = 'info'
): AuditEvent {
  return {
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    entity,
    opportunityId,
    detail,
    kind,
  };
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(() => loadWorkspace());
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const [health, setHealth] = useState<ServerHealth>({
    status: 'checking',
    geminiConfigured: false,
    model: null,
    checkedAt: new Date().toISOString(),
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, kind: ToastMessage['kind'] = 'info') => {
    setToast({ id: `${Date.now()}`, text, kind });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist state on change
  useEffect(() => {
    saveWorkspace(state);
  }, [state]);

  // Sync Tailwind v4 class-based dark mode on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  // Sync browser history
  useEffect(() => {
    const onPop = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Probe server Gemini configuration health
  useEffect(() => {
    fetchServerHealth().then(setHealth);
  }, []);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const updateActiveOpp = useCallback(
    (updater: (opp: Opportunity) => Opportunity, audit?: AuditEvent) => {
      setState((prev) => {
        const oppId = prev.activeOpportunityId;
        const opportunities = prev.opportunities.map((o) =>
          o.id === oppId ? updater(o) : o
        );
        return {
          ...prev,
          opportunities,
          auditLog: audit ? [audit, ...prev.auditLog].slice(0, 80) : prev.auditLog,
        };
      });
    },
    []
  );

  const activeOpportunity = useMemo(() => {
    return (
      state.opportunities.find((o) => o.id === state.activeOpportunityId) ||
      state.opportunities[0]
    );
  }, [state.opportunities, state.activeOpportunityId]);

  const allReadiness = useMemo(() => {
    const map: Record<string, ReadinessResult> = {};
    for (const opp of state.opportunities) {
      map[opp.id] = calculateReadiness(opp, state.evidenceLibrary);
    }
    return map;
  }, [state.opportunities, state.evidenceLibrary]);

  const readiness = useMemo(
    () => allReadiness[activeOpportunity.id] || calculateReadiness(activeOpportunity, state.evidenceLibrary),
    [allReadiness, activeOpportunity, state.evidenceLibrary]
  );

  const bidNoBid = useMemo(
    () => evaluateBidNoBid(activeOpportunity.bidNoBid),
    [activeOpportunity.bidNoBid]
  );

  const setActiveOpportunity = useCallback(
    (id: string) => {
      setState((prev) => {
        if (!prev.opportunities.some((o) => o.id === id)) return prev;
        return { ...prev, activeOpportunityId: id };
      });
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<WorkspacePreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    const fresh = resetWorkspaceStorage();
    setState((prev) => ({
      ...fresh,
      preferences: prev.preferences,
    }));
    notify('Demo workspace reset to default synthetic opportunities.', 'success');
  }, [notify]);

  const updateOpportunityMeta = useCallback(
    (id: string, patch: Partial<Opportunity>) => {
      setState((prev) => ({
        ...prev,
        opportunities: prev.opportunities.map((o) => (o.id === id ? { ...o, ...patch } : o)),
        auditLog: [
          makeAudit('Proposal Owner', 'Opportunity Updated', id, `Updated metadata fields: ${Object.keys(patch).join(', ')}`, id),
          ...prev.auditLog,
        ].slice(0, 80),
      }));
    },
    []
  );

  const createOpportunityFromIntake = useCallback(
    (opp: Opportunity) => {
      setState((prev) => ({
        ...prev,
        opportunities: [opp, ...prev.opportunities],
        activeOpportunityId: opp.id,
        auditLog: [
          makeAudit('Intake Engine', 'Opportunity Created', opp.referenceId, `Created "${opp.title}" from uploaded document.`, opp.id, 'success'),
          ...prev.auditLog,
        ].slice(0, 80),
      }));
      notify(`Created opportunity "${opp.title}"`, 'success');
    },
    [notify]
  );

  const applyExtractionToActive = useCallback(
    (
      doc: SourceDocument,
      metaPatch: Partial<Opportunity>,
      extractedReqs: Requirement[],
      trace: StageTrace,
      replaceExisting: boolean
    ) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          ...metaPatch,
          documents: [doc, ...opp.documents],
          requirements: replaceExisting
            ? extractedReqs
            : [...opp.requirements, ...extractedReqs],
          traces: [trace, ...opp.traces].slice(0, 30),
        }),
        makeAudit(
          doc.extractionMode === 'gemini' ? 'Gemini Extractor' : 'Deterministic Extractor',
          'Requirements Extracted',
          doc.name,
          `${replaceExisting ? 'Replaced' : 'Appended'} ${extractedReqs.length} structured requirement(s) from ${doc.name}.`,
          activeOpportunity.id,
          doc.injectionWarnings.length > 0 ? 'warning' : 'success'
        )
      );
    },
    [updateActiveOpp, activeOpportunity.id]
  );

  const addRequirement = useCallback(
    (req: Requirement) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          requirements: [req, ...opp.requirements],
        }),
        makeAudit('Compliance Reviewer', 'Requirement Added', req.id, req.title, activeOpportunity.id, 'info')
      );
      notify(`Added requirement ${req.id}`, 'success');
    },
    [updateActiveOpp, activeOpportunity.id, notify]
  );

  const updateRequirement = useCallback(
    (reqId: string, patch: Partial<Requirement>) => {
      updateActiveOpp(
        (opp) => {
          const updatedReqs = opp.requirements.map((r) =>
            r.id === reqId ? { ...r, ...patch } : r
          );
          return { ...opp, requirements: updatedReqs };
        },
        makeAudit(
          patch.owner || 'Workspace User',
          'Requirement Updated',
          reqId,
          patch.complianceStatus
            ? `Status changed to ${patch.complianceStatus}`
            : `Updated fields: ${Object.keys(patch).join(', ')}`,
          activeOpportunity.id,
          patch.complianceStatus === 'Compliant'
            ? 'success'
            : patch.complianceStatus === 'Missing'
              ? 'warning'
              : 'info'
        )
      );
    },
    [updateActiveOpp, activeOpportunity.id]
  );

  const deleteRequirement = useCallback(
    (reqId: string) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          requirements: opp.requirements.filter((r) => r.id !== reqId),
        }),
        makeAudit('Compliance Reviewer', 'Requirement Deleted', reqId, `Removed requirement ${reqId}.`, activeOpportunity.id, 'warning')
      );
      notify(`Removed requirement ${reqId}`, 'info');
    },
    [updateActiveOpp, activeOpportunity.id, notify]
  );

  const toggleEvidenceOnRequirement = useCallback(
    (reqId: string, evidenceId: string) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          requirements: opp.requirements.map((r) => {
            if (r.id !== reqId) return r;
            const exists = r.evidenceIds.includes(evidenceId);
            const nextEvidence = exists
              ? r.evidenceIds.filter((e) => e !== evidenceId)
              : [...r.evidenceIds, evidenceId];
            // Keep compliance honest: don't auto-mark Compliant, but nudge Missing -> Partial when linked
            let nextStatus: ComplianceStatus = r.complianceStatus;
            if (!exists && r.complianceStatus === 'Missing') {
              nextStatus = 'Partial';
            }
            return { ...r, evidenceIds: nextEvidence, complianceStatus: nextStatus };
          }),
        }),
        makeAudit('Compliance Reviewer', 'Evidence Link Updated', reqId, `Toggled evidence ${evidenceId} on ${reqId}.`, activeOpportunity.id, 'info')
      );
    },
    [updateActiveOpp, activeOpportunity.id]
  );

  const addEvidence = useCallback(
    (ev: EvidenceRecord) => {
      setState((prev) => ({
        ...prev,
        evidenceLibrary: [ev, ...prev.evidenceLibrary],
        auditLog: [
          makeAudit('Knowledge Manager', 'Evidence Added', ev.id, ev.title, prev.activeOpportunityId, 'success'),
          ...prev.auditLog,
        ].slice(0, 80),
      }));
      notify(`Added evidence record ${ev.id}`, 'success');
    },
    [notify]
  );

  const updateEvidence = useCallback((id: string, patch: Partial<EvidenceRecord>) => {
    setState((prev) => ({
      ...prev,
      evidenceLibrary: prev.evidenceLibrary.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      auditLog: [
        makeAudit('Knowledge Manager', 'Evidence Updated', id, `Updated fields: ${Object.keys(patch).join(', ')}`, prev.activeOpportunityId),
        ...prev.auditLog,
      ].slice(0, 80),
    }));
  }, []);

  const deleteEvidence = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        evidenceLibrary: prev.evidenceLibrary.filter((e) => e.id !== id),
        opportunities: prev.opportunities.map((o) => ({
          ...o,
          requirements: o.requirements.map((r) => ({
            ...r,
            evidenceIds: r.evidenceIds.filter((eid) => eid !== id),
          })),
        })),
        auditLog: [
          makeAudit('Knowledge Manager', 'Evidence Deleted', id, `Removed evidence ${id} and detached links.`, prev.activeOpportunityId, 'warning'),
          ...prev.auditLog,
        ].slice(0, 80),
      }));
      notify(`Deleted evidence ${id}`, 'info');
    },
    [notify]
  );

  const updateProposalSection = useCallback(
    (
      sectionId: string,
      patch: Partial<ProposalSection>,
      revisionSummary?: string,
      revisionMode: 'gemini' | 'deterministic' | 'manual' = 'manual'
    ) => {
      const now = new Date().toISOString();
      updateActiveOpp(
        (opp) => ({
          ...opp,
          proposalSections: opp.proposalSections.map((sec) => {
            if (sec.id !== sectionId) return sec;
            const nextContent = patch.content ?? sec.content;
            const nextRevisions = revisionSummary
              ? [
                  {
                    id: `${sec.id}-REV-${sec.revisions.length + 1}`,
                    timestamp: now,
                    author: patch.owner ?? sec.owner,
                    mode: revisionMode,
                    summary: revisionSummary,
                    content: nextContent,
                  },
                  ...sec.revisions,
                ].slice(0, 15)
              : sec.revisions;
            return {
              ...sec,
              ...patch,
              content: nextContent,
              revisions: nextRevisions,
              updatedAt: now,
            };
          }),
        }),
        makeAudit(
          revisionMode === 'gemini' ? 'Gemini Drafter' : revisionMode === 'deterministic' ? 'Deterministic Drafter' : 'Proposal Owner',
          'Section Updated',
          sectionId,
          revisionSummary || `Updated section metadata (${Object.keys(patch).join(', ')})`,
          activeOpportunity.id,
          'info'
        )
      );
    },
    [updateActiveOpp, activeOpportunity.id]
  );

  const addTask = useCallback(
    (task: WorkflowTask) => {
      updateActiveOpp(
        (opp) => ({ ...opp, tasks: [task, ...opp.tasks] }),
        makeAudit(task.owner, 'Task Created', task.id, task.title, activeOpportunity.id, 'info')
      );
      notify(`Created task "${task.title}"`, 'success');
    },
    [updateActiveOpp, activeOpportunity.id, notify]
  );

  const moveTask = useCallback(
    (taskId: string, stage: TaskStage) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          tasks: opp.tasks.map((t) => (t.id === taskId ? { ...t, stage } : t)),
        }),
        makeAudit('Workspace User', 'Task Moved', taskId, `Moved task to ${stage}.`, activeOpportunity.id, stage === 'Done' ? 'success' : 'info')
      );
    },
    [updateActiveOpp, activeOpportunity.id]
  );

  const updateTask = useCallback(
    (taskId: string, patch: Partial<WorkflowTask>) => {
      updateActiveOpp((opp) => ({
        ...opp,
        tasks: opp.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
      }));
    },
    [updateActiveOpp]
  );

  const addTaskComment = useCallback(
    (taskId: string, author: TeamRole, text: string) => {
      updateActiveOpp((opp) => ({
        ...opp,
        tasks: opp.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: `CMT-${Date.now()}`,
                    author,
                    text,
                    timestamp: new Date().toISOString(),
                  },
                ],
              }
            : t
        ),
      }));
    },
    [updateActiveOpp]
  );

  const updateApproval = useCallback(
    (approvalId: string, status: ApprovalRecord['status'], notes: string) => {
      updateActiveOpp(
        (opp) => ({
          ...opp,
          approvals: opp.approvals.map((a) =>
            a.id === approvalId
              ? { ...a, status, notes, updatedAt: new Date().toISOString() }
              : a
          ),
        }),
        makeAudit(
          'Approval Gate',
          `Approval ${status}`,
          approvalId,
          notes || `Approval state updated to ${status}.`,
          activeOpportunity.id,
          status === 'Approved' ? 'success' : status === 'Changes Requested' ? 'warning' : 'info'
        )
      );
      notify(`Approval updated to ${status}`, status === 'Approved' ? 'success' : 'info');
    },
    [updateActiveOpp, activeOpportunity.id, notify]
  );

  const toggleChecklistItem = useCallback(
    (itemId: string) => {
      updateActiveOpp((opp) => ({
        ...opp,
        checklist: opp.checklist.map((c) =>
          c.id === itemId ? { ...c, completed: !c.completed } : c
        ),
      }));
    },
    [updateActiveOpp]
  );

  const addChecklistItem = useCallback(
    (item: ChecklistItem) => {
      updateActiveOpp((opp) => ({
        ...opp,
        checklist: [...opp.checklist, item],
      }));
    },
    [updateActiveOpp]
  );

  const updateBidNoBid = useCallback(
    (next: BidNoBidState) => {
      updateActiveOpp((opp) => ({ ...opp, bidNoBid: next }));
    },
    [updateActiveOpp]
  );

  const confirmManualSubmission = useCallback(() => {
    const now = new Date().toISOString();
    updateActiveOpp(
      (opp) => ({
        ...opp,
        submissionStatus: 'Manually Submitted',
        stage: 'Submitted',
        manualSubmittedAt: now,
      }),
      makeAudit(
        'Final Approver',
        'Manual Submission Confirmed',
        activeOpportunity.referenceId,
        'User confirmed manual submission completed externally (BidAtlas AI never auto-submits).',
        activeOpportunity.id,
        'success'
      )
    );
    notify('Status updated to Manually Submitted.', 'success');
  }, [updateActiveOpp, activeOpportunity.referenceId, activeOpportunity.id, notify]);

  const addStageTrace = useCallback(
    (trace: StageTrace) => {
      updateActiveOpp((opp) => ({
        ...opp,
        traces: [trace, ...opp.traces].slice(0, 30),
      }));
    },
    [updateActiveOpp]
  );

  const value: WorkspaceContextValue = {
    state,
    activeOpportunity,
    readiness,
    bidNoBid,
    allReadiness,
    health,
    currentPath,
    navigate,
    setActiveOpportunity,
    toggleTheme,
    updatePreferences,
    resetDemo,
    toast,
    notify,
    clearToast,
    updateOpportunityMeta,
    createOpportunityFromIntake,
    applyExtractionToActive,
    addRequirement,
    updateRequirement,
    deleteRequirement,
    toggleEvidenceOnRequirement,
    addEvidence,
    updateEvidence,
    deleteEvidence,
    updateProposalSection,
    addTask,
    moveTask,
    updateTask,
    addTaskComment,
    updateApproval,
    toggleChecklistItem,
    addChecklistItem,
    updateBidNoBid,
    confirmManualSubmission,
    addStageTrace,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return ctx;
}
