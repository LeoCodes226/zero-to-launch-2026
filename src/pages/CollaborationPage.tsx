import { useState } from 'react';
import { MessageSquare, Plus } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import type { ApprovalRecord, TaskPriority, TaskStage, TeamRole } from '../domain/types.ts';

const STAGES: TaskStage[] = ['To Do', 'In Progress', 'Review', 'Done'];
const ROLES: TeamRole[] = [
  'Proposal Owner',
  'Technical Lead',
  'Finance Reviewer',
  'Compliance Reviewer',
  'Final Approver',
];

export function CollaborationPage() {
  const { activeOpportunity, readiness, addTask, moveTask, addTaskComment, updateApproval } =
    useWorkspace();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState<TeamRole>('Technical Lead');
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [dueDate, setDueDate] = useState('');
  const [commentTaskId, setCommentTaskId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      id: `TSK-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      description: '',
      stage: 'To Do',
      priority,
      owner,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      comments: [],
    });
    setTitle('');
    setDueDate('');
    setShowAdd(false);
  };

  const handlePostComment = (taskId: string) => {
    if (!commentText.trim()) return;
    addTaskComment(taskId, 'Proposal Owner', commentText.trim());
    setCommentText('');
    setCommentTaskId(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
            Simulated Single-Browser Workspace Activity · Synchronized to Readiness Score
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Tasks & Approval Gates
          </h2>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Task
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddTask}
          className="p-5 rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center"
        >
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title *"
            className="lg:col-span-2 text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
          />
          <select
            value={owner}
            onChange={(e) => setOwner(e.target.value as TeamRole)}
            className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="text-xs px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
          >
            Add to To Do
          </button>
        </form>
      )}

      {/* Kanban Board */}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {STAGES.map((stage) => {
          const items = activeOpportunity.tasks.filter((t) => t.stage === stage);
          return (
            <div
              key={stage}
              className="rounded-lg bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-3 flex flex-col gap-3 min-h-[260px]"
            >
              <div className="flex items-center justify-between px-1">
                <h3 className="font-display text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {stage}
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="p-4 text-center text-[11px] text-slate-400">
                  No tasks
                </div>
              ) : (
                items.map((task) => (
                  <div
                    key={task.id}
                    className="p-3.5 rounded-md bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`font-semibold ${
                          task.priority === 'Critical'
                            ? 'text-red-700 dark:text-red-400'
                            : task.priority === 'High'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">{task.dueDate}</span>
                    </div>
                    <div className="font-medium text-slate-900 dark:text-white leading-snug">
                      {task.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {task.owner}
                      {task.linkedRequirementId ? ` · ${task.linkedRequirementId}` : ''}
                    </div>

                    <select
                      aria-label={`Move ${task.title}`}
                      value={task.stage}
                      onChange={(e) => moveTask(task.id, e.target.value as TaskStage)}
                      className="w-full text-[11px] px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          Stage: {s}
                        </option>
                      ))}
                    </select>

                    {task.comments.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                        {task.comments.map((c) => (
                          <div key={c.id} className="text-[11px] text-slate-600 dark:text-slate-400">
                            <strong className="text-slate-800 dark:text-slate-200">{c.author}:</strong> {c.text}
                          </div>
                        ))}
                      </div>
                    )}

                    {commentTaskId === task.id ? (
                      <div className="flex gap-1.5 pt-1">
                        <input
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Add comment..."
                          className="flex-1 text-[11px] px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                        />
                        <button
                          onClick={() => handlePostComment(task.id)}
                          className="px-2 py-1 text-[11px] font-semibold text-white bg-blue-600 rounded cursor-pointer"
                        >
                          Post
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setCommentTaskId(task.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Comment ({task.comments.length})
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          );
        })}
      </div>

      {/* Role Approval Gates */}
      <div className="rounded-lg bg-white dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Role Approval Gates (10% of Readiness Score)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current readiness: <span className="font-mono font-semibold">{readiness.score}/100</span> · {activeOpportunity.approvals.filter((a) => a.status === 'Approved').length}/{activeOpportunity.approvals.length} approved
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {activeOpportunity.approvals.map((app) => (
            <div
              key={app.id}
              className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {app.role} <span className="font-normal text-slate-500">· {app.label}</span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  {app.notes || 'No reviewer note recorded.'}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {(['Pending', 'Changes Requested', 'Approved'] as ApprovalRecord['status'][]).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => updateApproval(app.id, status, app.notes)}
                      className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        app.status === status
                          ? status === 'Approved'
                            ? 'bg-emerald-600 text-white'
                            : status === 'Changes Requested'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
