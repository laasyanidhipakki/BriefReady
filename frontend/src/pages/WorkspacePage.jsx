import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, FolderOpen, Loader2, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { PageTransition } from '../components/motion/MotionPrimitives';
import { useProjectSession } from '../hooks/useProjectSession';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

const SAMPLE_BRIEF =
  'Build an e-commerce store to sell handmade jewelry online. Users must register with email. The platform must maintain 99.9% uptime. Make it modern and nice.';

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { activeProjectId, saveProjectId } = useProjectSession();

  const [description, setDescription] = useState('');
  const [lookupId, setLookupId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    const trimmed = description.trim();
    if (!trimmed) {
      setError('Please enter a client project description before analyzing.');
      return;
    }
    if (trimmed.length > 10000) {
      setError('Project description cannot exceed 10,000 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await api.analyzeProject(description);
      saveProjectId(result.project_id);
      navigate(`/projects/${result.project_id}/analysis`, {
        state: { initialAnalysis: result },
      });
    } catch (err) {
      setError(err.message || 'Failed to analyze project description.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenExisting = (e) => {
    e.preventDefault();
    const numericId = Number(lookupId.trim());
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Please enter a valid numeric project ID.');
      return;
    }
    saveProjectId(numericId);
    navigate(`/projects/${numericId}/analysis`);
  };

  return (
    <WorkspaceLayout>
      <PageTransition>
        <div className="container-narrow">
          <div style={{ marginBottom: '2rem' }}>
            <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--accent-primary)' }}>
              STEP 01 · PROJECT INTAKE
            </span>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.75rem)', margin: '0.35rem 0 0.55rem' }}>
              Describe the client’s project in their own words.
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
              Paste an informal email, call notes, or rough brief. BriefReady will extract
              requirements, verify evidence, detect missing decisions, and prepare
              clarification questions.
            </p>
          </div>

          <ErrorBanner message={error} />

          <div className="grid-asym">
            <form
              onSubmit={handleAnalyze}
              className="surface-elevated"
              style={{ padding: '1.65rem' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <label
                  htmlFor="project-description"
                  style={{ fontWeight: 600, fontSize: '0.92rem' }}
                >
                  Client Project Description
                </label>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setDescription(SAMPLE_BRIEF)}
                  style={{ padding: '0.35rem 0.8rem', fontSize: '0.78rem' }}
                >
                  <Sparkles size={13} color="var(--accent-primary)" />
                  Insert Sample Brief
                </button>
              </div>

              <textarea
                id="project-description"
                className="input-field"
                rows={9}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Build a booking portal for a local yoga studio where members can book classes, pay online, and receive reminders..."
                style={{ resize: 'vertical' }}
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '1rem',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {description.length} / 10,000 chars
                </span>

                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} />
                      Running Analysis...
                    </>
                  ) : (
                    <>
                      Run Initial Analysis
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Right Column: Resume or Lookup Existing Project */}
            <div style={{ display: 'grid', gap: '1rem' }}>
              {activeProjectId && (
                <div className="surface-panel" style={{ padding: '1.25rem' }}>
                  <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    RECENT WORKSPACE
                  </span>
                  <p style={{ margin: '0.45rem 0 1rem', fontSize: '0.9rem' }}>
                    Resume Project <strong>#{activeProjectId}</strong> where you left off.
                  </p>
                  <Link
                    to={`/projects/${activeProjectId}/analysis`}
                    className="btn-secondary"
                    style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem', width: '100%' }}
                  >
                    <FolderOpen size={14} />
                    Open Project #{activeProjectId}
                  </Link>
                </div>
              )}

              <form
                onSubmit={handleOpenExisting}
                className="surface-panel"
                style={{ padding: '1.25rem' }}
              >
                <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  OPEN BY PROJECT ID
                </span>
                <div style={{ display: 'grid', gap: '0.6rem', marginTop: '0.75rem' }}>
                  <input
                    type="number"
                    min={1}
                    className="input-field"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    placeholder="Project ID (e.g. 1)"
                    style={{ padding: '0.52rem 0.85rem', fontSize: '0.88rem' }}
                  />
                  <button type="submit" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}>
                    Open Project
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </PageTransition>
    </WorkspaceLayout>
  );
}
