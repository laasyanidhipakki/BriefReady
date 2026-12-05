import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { api } from '../api/client';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/SkeletonBlock';
import { StatusBadge } from '../components/common/StatusBadge';
import { ExpandableSection, PageTransition } from '../components/motion/MotionPrimitives';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

function reportToMarkdown(reportData) {
  const r = reportData.report;
  const lines = [
    `# ${r.project_overview.project_name || 'BriefReady Project Execution Specification'}`,
    '',
    `## 1. Project Overview`,
    r.project_overview.summary,
    '',
    `## 2. Features to Implement`,
    ...r.features_to_implement.map((f) => `- ${f.feature} (${f.source})`),
    '',
    `## 3. Functional Requirements`,
    ...r.functional_requirements.map((x) => `- ${x.statement} *(Evidence: ${x.evidence})*`),
    '',
    `## 4. Development Tasks`,
    ...r.development_tasks.map((t) => `- [${t.task_id}] (${t.phase}) ${t.title}`),
    '',
    `## 5. AI Recommendations (Advisory Only — Not Client-Confirmed)`,
    ...r.ai_recommendations.map((a) => `- **${a.category}**: ${a.recommendation}`),
  ];
  return lines.join('\n');
}

export default function ExecutionReportPage() {
  const { projectId } = useParams();
  const [reportData, setReportData] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [checkedItems, setCheckedItems] = useState({});
  const [showAi, setShowAi] = useState(true);
  const [copiedMd, setCopiedMd] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const existing = await api.getReport(projectId);
      setReportData(existing);
    } catch {
      setReportData(null);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleGenerate = async (regenerate = false) => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.generateReport(projectId, {
        project_name: projectName.trim() || null,
        regenerate,
      });
      setReportData(res);
    } catch (err) {
      setError(err.message || 'Failed to generate execution report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadJson = () => {
    if (!reportData) return;
    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `briefready-project-${projectId}-report-v${reportData.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    if (!reportData) return;
    await navigator.clipboard.writeText(reportToMarkdown(reportData));
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const report = reportData?.report;

  return (
    <WorkspaceLayout>
      <PageTransition>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
          <div>
            <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--accent-primary)' }}>
              DEVELOPER SPECIFICATION
            </span>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.55rem)', margin: '0.3rem 0 0' }}>
              Project Execution Report
            </h1>
          </div>

          {reportData && (
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-confirmed font-mono">
                v{reportData.version} · {reportData.report_status}
              </span>
              <button type="button" className="btn-secondary" onClick={handleCopyMarkdown} style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                {copiedMd ? <Check size={14} /> : <Copy size={14} />}
                {copiedMd ? 'Copied Markdown' : 'Copy Markdown'}
              </button>
              <button type="button" className="btn-secondary" onClick={handleDownloadJson} style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>
                <Download size={14} />
                Export JSON
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={generating}
                onClick={() => handleGenerate(true)}
                style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem' }}
              >
                {generating ? <Loader2 size={14} /> : <RefreshCw size={14} />}
                Regenerate
              </button>
            </div>
          )}
        </div>

        <ErrorBanner message={error} />

        {loading ? (
          <SkeletonBlock lines={6} />
        ) : !report ? (
          <div className="surface-elevated" style={{ padding: '2rem', maxWidth: '640px' }}>
            <FileText size={26} color="var(--accent-primary)" style={{ marginBottom: '0.75rem' }} />
            <h2 style={{ margin: '0 0 0.45rem', fontSize: '1.15rem', fontWeight: 600 }}>
              Generate Developer Execution Specification
            </h2>
            <p style={{ margin: '0 0 1.25rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Compile confirmed features, functional requirements, technical constraints,
              and ordered development tasks into a concise build plan.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="input-field"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Project name (optional)"
                style={{ flex: 1, minWidth: '220px' }}
              />
              <button
                type="button"
                className="btn-primary"
                disabled={generating}
                onClick={() => handleGenerate(false)}
              >
                {generating ? <Loader2 size={16} /> : null}
                Generate Execution Report
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1.35rem' }}>
            {/* 1. Project Overview */}
            <section className="surface-elevated" style={{ padding: '1.45rem' }}>
              <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                01 · PROJECT OVERVIEW
              </span>
              {report.project_overview.project_name && (
                <h2 className="font-display" style={{ fontSize: '1.6rem', margin: '0.35rem 0 0.45rem' }}>
                  {report.project_overview.project_name}
                </h2>
              )}
              <p style={{ margin: '0.4rem 0 0', color: 'var(--text-secondary)' }}>
                {report.project_overview.summary}
              </p>
            </section>

            {/* 2 & 3. Features to Implement & Functional Requirements */}
            <section className="grid-2">
              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--status-confirmed)' }}>
                  02 · FEATURES TO IMPLEMENT ({report.features_to_implement.length})
                </span>
                <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.85rem' }}>
                  {report.features_to_implement.map((f, i) => (
                    <div key={i} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 500 }}>{f.feature}</div>
                      <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {f.source}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--status-confirmed)' }}>
                  03 · FUNCTIONAL REQUIREMENTS ({report.functional_requirements.length})
                </span>
                <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.85rem' }}>
                  {report.functional_requirements.map((r, i) => (
                    <div key={i} style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 500 }}>{r.statement}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Evidence: {r.evidence}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 4 & 5. UI/Design Requirements & Technical Requirements */}
            <section className="grid-2">
              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                  04 · UI & DESIGN REQUIREMENTS
                </span>
                {report.ui_and_design_requirements.length === 0 ? (
                  <p style={{ margin: '0.75rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    No explicit UI or design preferences specified by the client.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.85rem' }}>
                    {report.ui_and_design_requirements.map((u, i) => (
                      <div key={i} style={{ fontSize: '0.9rem' }}>
                        • {u.requirement}{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>({u.evidence})</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                  05 · TECHNICAL REQUIREMENTS
                </span>
                <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.85rem', fontSize: '0.9rem' }}>
                  <div>
                    <strong>Confirmed Technologies:</strong>{' '}
                    {report.technical_requirements.technologies.length === 0
                      ? 'Unspecified'
                      : report.technical_requirements.technologies.map((t) => t.technology).join(', ')}
                  </div>
                  <div>
                    <strong>Non-Functional Specs:</strong>{' '}
                    {report.technical_requirements.non_functional_requirements.length}
                  </div>
                  <div>
                    <strong>Unspecified Details:</strong>{' '}
                    {report.technical_requirements.unspecified_technical_details.length === 0
                      ? 'None'
                      : report.technical_requirements.unspecified_technical_details.map((u) => u.category).join(', ')}
                  </div>
                </div>
              </div>
            </section>

            {/* 6 & 7. Deliverables & Ordered Development Tasks */}
            <section className="grid-2">
              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                  06 · DELIVERABLES
                </span>
                <div style={{ display: 'grid', gap: '0.65rem', marginTop: '0.85rem' }}>
                  {report.deliverables.map((d, i) => (
                    <div key={i}>
                      <strong style={{ fontSize: '0.94rem' }}>{d.deliverable}</strong>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{d.scope}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                  08 · DEPENDENCIES & CONSTRAINTS
                </span>
                {report.dependencies_and_constraints.length === 0 ? (
                  <p style={{ margin: '0.75rem 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    None identified.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.85rem', fontSize: '0.88rem' }}>
                    {report.dependencies_and_constraints.map((c, i) => (
                      <div key={i}>
                        <span className="badge badge-neutral" style={{ marginRight: '0.4rem' }}>{c.type}</span>
                        {c.description}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* 7. Development Tasks */}
            <section className="surface-panel" style={{ padding: '1.45rem' }}>
              <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                07 · DEVELOPMENT TASKS
              </span>
              <div style={{ display: 'grid', gap: '0.5rem', marginTop: '0.9rem' }}>
                {report.development_tasks.map((task) => (
                  <div
                    key={task.task_id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      padding: '0.7rem 0.9rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <span>
                      <code className="font-mono" style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>
                        {task.task_id}
                      </code>{' '}
                      <span className="badge badge-neutral" style={{ marginInline: '0.35rem' }}>
                        {task.phase}
                      </span>
                      {task.title}
                    </span>
                    {task.dependencies.length > 0 && (
                      <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        deps: {task.dependencies.join(', ')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 9. Unresolved Decisions & Optional AI Recommendations */}
            <section className="grid-2">
              <div className="surface-panel" style={{ padding: '1.4rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--status-review)' }}>
                  09 · UNRESOLVED DECISIONS
                </span>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.7rem' }}>
                  Unanswered Questions: {report.unresolved_decisions.unanswered_questions.length}
                  {' · '}
                  Missing Decisions: {report.unresolved_decisions.missing_decisions.length}
                </p>
              </div>

              <div
                className="surface-panel"
              style={{
                padding: '1.4rem',
                borderColor: 'var(--accent-coral-border)',
                background: 'var(--accent-coral-dim)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-coral-hover)' }}>
                    OPTIONAL AI RECOMMENDATIONS
                  </span>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowAi((v) => !v)}
                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.74rem' }}
                  >
                    {showAi ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    {showAi ? 'Hide' : 'Show'}
                  </button>
                </div>
                <ExpandableSection isOpen={showAi}>
                  <div style={{ display: 'grid', gap: '0.45rem', marginTop: '0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    <StatusBadge status="AI Recommendation" />
                    {report.ai_recommendations.map((rec, i) => (
                      <div key={i}>• <strong>{rec.category}:</strong> {rec.recommendation}</div>
                    ))}
                  </div>
                </ExpandableSection>
              </div>
            </section>

            {/* Actionable Checklist */}
            <section className="surface-panel" style={{ padding: '1.45rem' }}>
              <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-primary)' }}>
                IMPLEMENTATION CHECKLIST
              </span>
              <div style={{ display: 'grid', gap: '0.55rem', marginTop: '0.85rem' }}>
                {report.implementation_checklist.map((item, idx) => {
                  const isChecked = checkedItems[idx] ?? item.completed;
                  return (
                    <label
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        cursor: 'pointer',
                        fontSize: '0.92rem',
                        color: isChecked ? 'var(--text-muted)' : 'var(--text-primary)',
                        textDecoration: isChecked ? 'line-through' : 'none',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setCheckedItems((prev) => ({ ...prev, [idx]: !isChecked }))
                        }
                        style={{ accentColor: 'var(--accent-primary)' }}
                      />
                      <span>{item.item}</span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </PageTransition>
    </WorkspaceLayout>
  );
}
