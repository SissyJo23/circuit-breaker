import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  FileCheck2,
  Fingerprint,
  Gauge,
  Layers3,
  LockKeyhole,
  Shield,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useLocation } from 'wouter';
import {
  assessClause,
  clausePresets,
  contractTypes,
  evaluationProfiles,
  initialAudit,
  initialDecisions,
  type AuditLog,
  type Decision,
  type Evaluation,
  type Rule,
} from './data';

type Role = 'operator-admin' | 'auditor-guest';
type Tab = 'Queue' | 'Metrics' | 'Matrix';
type QueueFilter = 'mine' | 'all';
type EvaluationProfile = (typeof evaluationProfiles)[number];

const decisionStorageKey = 'envictica-decisions-v2';
const auditStorageKey = 'envictica-audit-v2';

function readStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function persist(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The current session remains usable if browser storage is unavailable.
  }
}

async function fingerprint(value: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(value),
    );
    return Array.from(new Uint8Array(digest), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
  }

  let hash = 2166136261;
  for (const char of value) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  return `local-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function Brand({ consoleMark = false }: { consoleMark?: boolean }) {
  return (
    <a
      href="/"
      className="brand"
      aria-label="Envictica home"
      data-testid="link-home"
    >
      <span className={`brandmark ${consoleMark ? 'shield-mark' : 'cube-mark'}`}>
        {consoleMark && <Shield size={15} aria-hidden="true" />}
      </span>
      <span>ENVICTICA</span>
      {consoleMark && <small>L4 GATE</small>}
    </a>
  );
}

function Button({
  children,
  onClick,
  kind = 'primary',
  disabled = false,
  testId,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: 'primary' | 'outline' | 'subtle';
  disabled?: boolean;
  testId?: string;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`btn ${kind}`}
      onClick={onClick}
      data-testid={testId}
    >
      {children}
    </button>
  );
}

function App() {
  const [path, setPath] = useLocation();
  const isConsole = path === '/reviews' || path.startsWith('/reviews/');
  const [decisions, setDecisions] = useState<Decision[]>(() =>
    readStoredArray(decisionStorageKey, initialDecisions),
  );
  const [audit, setAudit] = useState<AuditLog[]>(() =>
    readStoredArray(auditStorageKey, initialAudit),
  );
  const [role, setRole] = useState<Role>('operator-admin');
  const [tab, setTab] = useState<Tab>('Queue');
  const [matrixInitialized, setMatrixInitialized] = useState(false);
  const [filter, setFilter] = useState<QueueFilter>('mine');
  const [showEmpty, setShowEmpty] = useState(false);
  const [selected, setSelected] = useState<Decision | null>(null);
  const [rationale, setRationale] = useState('');
  const [contractType, setContractType] = useState('SaaS');
  const [clause, setClause] = useState('Vendor liability is uncapped.');
  const [profile, setProfile] =
    useState<EvaluationProfile>('Tier-4 Fail-Closed');
  const [evaluation, setEvaluation] = useState<Evaluation>(
    clausePresets[0].result,
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isSavingDecision, setIsSavingDecision] = useState(false);
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<number | undefined>(undefined);

  useEffect(() => persist(decisionStorageKey, decisions), [decisions]);
  useEffect(() => persist(auditStorageKey, audit), [audit]);

  useEffect(() => {
    if (!selected) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selected]);

  useEffect(
    () => () => {
      if (noticeTimer.current !== undefined) {
        window.clearTimeout(noticeTimer.current);
      }
    },
    [],
  );

  const myDecisionCount = decisions.filter((item) => item.assignedToMe).length;
  const visibleDecisions = useMemo(
    () =>
      filter === 'mine'
        ? decisions.filter((item) => item.assignedToMe)
        : decisions,
    [decisions, filter],
  );
  const displayedDecisions =
    filter === 'mine' && showEmpty ? [] : visibleDecisions;

  function showToast(message: string) {
    setNotice(message);
    if (noticeTimer.current !== undefined) {
      window.clearTimeout(noticeTimer.current);
    }
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3600);
  }

  function navigate(nextPath: string) {
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchTab(nextTab: Tab) {
    if (nextTab === 'Matrix' && !matrixInitialized) {
      const firstPreset = clausePresets[0];
      setClause(firstPreset.text);
      setEvaluation(firstPreset.result);
      setMatrixInitialized(true);
    }
    setTab(nextTab);
    setSelected(null);
  }

  function changeRole(nextRole: Role, preserveOpenDecision = false) {
    setRole(nextRole);
    setTab(nextRole === 'operator-admin' ? 'Queue' : 'Metrics');
    if (!preserveOpenDecision) setSelected(null);
    showToast(
      nextRole === 'operator-admin'
        ? 'Operator-Admin mode · Decision actions enabled'
        : 'Auditor-Guest mode · Read-only inspection',
    );
  }

  async function evaluateClause() {
    if (!clause.trim()) {
      setError('Paste or type a clause before evaluating.');
      return;
    }

    setError('');
    setIsEvaluating(true);
    const startedAt = performance.now();
    try {
      const assessed = assessClause(clause.trim(), contractType, profile);
      const fullHash = await fingerprint(`${contractType}\n${clause.trim()}`);
      const latency = `${Math.max(0.1, performance.now() - startedAt).toFixed(1)}ms`;
      const result: Evaluation = {
        ...assessed,
        latency,
        evidenceHash: `${fullHash.slice(0, 8)}…${fullHash.slice(-6)}`,
      };
      setEvaluation(result);
      setHasSubmitted(true);

      if (role === 'operator-admin') {
        setAudit((current) => [
          {
            timestamp: new Date().toISOString().slice(11, 19) + ' UTC',
            clauseHash: result.evidenceHash,
            document: contractType,
            verdict: result.verdict,
            latency: result.latency,
            proofId: `LOCAL-${fullHash.slice(0, 8).toUpperCase()}`,
          },
          ...current,
        ]);
      }
      showToast(`Local rule check complete · ${result.action}`);
    } catch {
      setError('The local evaluation could not be completed. Try again.');
    } finally {
      setIsEvaluating(false);
    }
  }

  async function resolveDecision(verdict: 'APPROVE' | 'ESCALATE') {
    if (!selected || role !== 'operator-admin') return;
    const item = selected;
    setIsSavingDecision(true);
    try {
      const fullHash = await fingerprint(
        `${item.id}\n${item.clauseExcerpt}\n${rationale.trim()}`,
      );
      const log: AuditLog = {
        timestamp: new Date().toISOString().slice(11, 19) + ' UTC',
        clauseHash: `${fullHash.slice(0, 8)}…${fullHash.slice(-6)}`,
        document: item.title,
        verdict,
        latency: '—',
        proofId: `LOCAL-${fullHash.slice(0, 8).toUpperCase()}`,
        rationale: rationale.trim() || undefined,
      };
      setAudit((current) => [log, ...current]);
      setDecisions((current) =>
        current.filter((decision) => decision.id !== item.id),
      );
      setSelected(null);
      setRationale('');
      showToast(
        verdict === 'APPROVE'
          ? `${item.id} marked approved · Local audit record added`
          : `${item.id} escalated · Local audit record added`,
      );
    } finally {
      setIsSavingDecision(false);
    }
  }

  function jumpToMatrix() {
    document
      .getElementById('risk-matrix')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <>
      {isConsole ? (
        <main className="console-shell">
          <header className="console-header">
            <Brand consoleMark />
            <nav className="top-tabs" aria-label="Console sections">
              {(['Queue', 'Metrics', 'Matrix'] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  className={tab === item ? 'active' : ''}
                  onClick={() => switchTab(item)}
                  data-testid={`tab-${item.toLowerCase()}`}
                  aria-current={tab === item ? 'page' : undefined}
                >
                  <span className="tab-icon" aria-hidden="true">
                    {item === 'Queue' ? (
                      <Layers3 size={14} />
                    ) : item === 'Metrics' ? (
                      <Activity size={14} />
                    ) : (
                      <Gauge size={14} />
                    )}
                  </span>
                  {item}
                  {item === 'Queue' && (
                    <span className="tab-count">
                      {showEmpty ? 0 : myDecisionCount}
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <div className="role-switch" aria-label="Demo role">
              <span>ROLE</span>
              <button
                type="button"
                onClick={() => changeRole('operator-admin')}
                className={role === 'operator-admin' ? 'selected' : ''}
                data-testid="role-operator"
                aria-pressed={role === 'operator-admin'}
              >
                operator-admin
              </button>
              <button
                type="button"
                onClick={() => changeRole('auditor-guest')}
                className={role === 'auditor-guest' ? 'selected' : ''}
                data-testid="role-auditor"
                aria-pressed={role === 'auditor-guest'}
              >
                auditor-guest
              </button>
            </div>
          </header>

          <div className="statusbar">
            <span>
              <i /> Local rule demo
            </span>
            <span>
              <Activity size={13} /> Clause text stays here
            </span>
            <span>
              <Shield size={13} /> No API calls
            </span>
            <span>
              <LockKeyhole size={13} /> Sample workspace
            </span>
            <button
              type="button"
              onClick={() => navigate('/')}
              data-testid="link-landing"
            >
              Landing <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="console-backdrop" aria-hidden="true" />
          <section className="console-content">
            {role === 'auditor-guest' && (
              <div className="auditor-banner" role="status">
                <LockKeyhole size={15} />
                <span>
                  <strong>Read-only inspection mode.</strong> Evaluation is
                  local; decision changes are disabled for this role.
                </span>
              </div>
            )}

            {tab === 'Queue' && (
              <QueueTab
                decisions={displayedDecisions}
                myCount={showEmpty ? 0 : myDecisionCount}
                restoreCount={myDecisionCount}
                allCount={decisions.length}
                filter={filter}
                showEmpty={showEmpty}
                onToggleEmpty={() => {
                  setShowEmpty((current) => !current);
                  setFilter('mine');
                }}
                onFilter={setFilter}
                onOpen={(item) => {
                  setSelected(item);
                  setRationale('');
                }}
              />
            )}

            {tab === 'Metrics' && (
              <MetricsTab
                decisions={decisions}
                audit={audit}
                onJumpToQueue={() => switchTab('Queue')}
              />
            )}

            {tab === 'Matrix' && (
              <MatrixTab
                clause={clause}
                setClause={setClause}
                contractType={contractType}
                setContractType={setContractType}
                profile={profile}
                setProfile={setProfile}
                error={error}
                evaluation={evaluation}
                readOnlyProfile={role === 'auditor-guest'}
                isEvaluating={isEvaluating}
                onEvaluate={evaluateClause}
                onPreset={(preset) => {
                  setClause(preset.text);
                  setEvaluation(preset.result);
                  setError('');
                }}
              />
            )}
          </section>

          <footer className="console-footer">
            <span>ENVICTICA <i>·</i> L4 FIDUCIARY GATE</span>
            <span>LOCAL DEMO DATA · STORED IN THIS BROWSER</span>
          </footer>

          {selected && (
            <DecisionDrawer
              decision={selected}
              rationale={rationale}
              setRationale={setRationale}
              role={role}
              saving={isSavingDecision}
              onClose={() => setSelected(null)}
              onResolve={resolveDecision}
              onSwitchRole={() => changeRole('operator-admin', true)}
            />
          )}
        </main>
      ) : (
        <main className="landing">
          <header className="landing-header">
            <Brand />
            <div className="landing-links">
              <a
                className="header-link"
                href="https://github.com/SissyJo23/circuit-breaker"
                target="_blank"
                rel="noreferrer"
                data-testid="link-source"
              >
                GitHub Source <ArrowUpRight size={13} />
              </a>
              <a
                className="header-link"
                href="/reviews"
                onClick={(event) => {
                  event.preventDefault();
                  navigate('/reviews');
                }}
                data-testid="link-reviews"
              >
                Reviews Queue <ArrowRight size={13} />
              </a>
            </div>
          </header>

          <section className="hero wrap">
            <div className="eyebrow hero-eyebrow">
              <i /> OPERATIONAL DECISION INTELLIGENCE · L4 FIDUCIARY GATE
            </div>
            <h1>
              Risk, made <em>legible.</em>
            </h1>
            <p>
              Review illustrative contract signals, make accountable decisions,
              and keep sample evidence attached to the work. Clause text stays
              in this browser.
            </p>
            <div className="hero-actions">
              <Button onClick={jumpToMatrix} testId="button-open-matrix">
                Open Risk Matrix <ArrowDown size={15} />
              </Button>
              <a
                className="btn outline"
                href="https://github.com/SissyJo23/circuit-breaker/blob/main/docs/ENV-BENCH-2026-CS01.md"
                target="_blank"
                rel="noreferrer"
                data-testid="link-case-study"
              >
                Audit Case Study <ArrowUpRight size={15} />
              </a>
            </div>

            <section className="matrix-card" id="risk-matrix">
              <div className="matrix-title">
                <span>INTERACTIVE RISK MATRIX</span>
                <span className="engine-status">
                  <i /> Local Rules Ready
                </span>
              </div>
              <MatrixForm
                variant="landing"
                clause={clause}
                setClause={setClause}
                contractType={contractType}
                setContractType={setContractType}
                profile={profile}
                setProfile={setProfile}
                error={error}
                evaluation={evaluation}
                showResult={hasSubmitted}
                isEvaluating={isEvaluating}
                onEvaluate={evaluateClause}
              />
            </section>

            <div className="metric-strip">
              <Metric label="CLAUSE TEXT EGRESS" value="0" />
              <Metric label="MODEL BENCHMARK" value="Not measured" />
              <Metric label="RULE PROFILE" value="Tier-4" />
              <Metric label="EVALUATOR" value="Local demo" />
            </div>
          </section>

          <footer className="landing-footer">
            <span>
              © 2026 Envictica <i>·</i> L4 Fiduciary Gate
            </span>
            <span>
              Local demo · Not legal advice · No clause text leaves this browser
            </span>
          </footer>
        </main>
      )}

      {notice && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span className="toast-dot" />
          {notice}
        </div>
      )}
    </>
  );
}

function QueueTab({
  decisions,
  myCount,
  restoreCount,
  allCount,
  filter,
  showEmpty,
  onToggleEmpty,
  onFilter,
  onOpen,
}: {
  decisions: Decision[];
  myCount: number;
  restoreCount: number;
  allCount: number;
  filter: QueueFilter;
  showEmpty: boolean;
  onToggleEmpty: () => void;
  onFilter: (filter: QueueFilter) => void;
  onOpen: (decision: Decision) => void;
}) {
  const noMine = filter === 'mine' && decisions.length === 0;
  const noItems = filter === 'all' && decisions.length === 0;

  return (
    <>
      <div className="console-intro queue-intro">
        <div className="console-title-area">
          <span className="eyebrow">DECISION WORKSPACE</span>
          <h1>Decisions awaiting me</h1>
          <p>Clear reviews. Accountable decisions. Built-in proof.</p>
        </div>
        <div className="queue-tools">
          <Button
            kind="subtle"
            onClick={onToggleEmpty}
            testId="button-toggle-empty"
          >
            {showEmpty
              ? `Restore My Decisions (${restoreCount})`
              : 'Simulate Empty Personal Queue'}
          </Button>
          <div className="segmented" aria-label="Queue filter">
            <button
              type="button"
              className={filter === 'mine' ? 'on' : ''}
              onClick={() => onFilter('mine')}
              data-testid="filter-mine"
              aria-pressed={filter === 'mine'}
            >
              My decisions (<span>{myCount}</span>)
            </button>
            <button
              type="button"
              className={filter === 'all' ? 'on' : ''}
              onClick={() => onFilter('all')}
              data-testid="filter-all"
              aria-pressed={filter === 'all'}
            >
              All pending (<span>{allCount}</span>)
            </button>
          </div>
        </div>
      </div>

      {decisions.length > 0 ? (
        <div className="decision-list" data-testid="decision-list">
          {decisions.map((decision) => (
            <article
              className="decision-card"
              key={decision.id}
              data-testid={`decision-${decision.id}`}
            >
              <div className="card-main">
                <div className="meta-line">
                  <span className="mono">{decision.id}</span>
                  <span
                    className={`pill ${
                      decision.severity === 'critical'
                        ? 'critical'
                        : decision.severity === 'high'
                          ? 'high'
                          : 'elevated'
                    }`}
                  >
                    {decision.riskTier}
                  </span>
                  {decision.assignedToMe && (
                    <span className="pill mine-pill">My Decision</span>
                  )}
                  {!decision.assignedToMe && (
                    <span className="pill team-pill">Team Queue</span>
                  )}
                  <span className="sla">
                    <Clock3 size={13} /> {decision.sla} remaining
                  </span>
                </div>
                <h2>{decision.title}</h2>
                <div className="details-line">
                  <span>{decision.counterparty}</span>
                  <b>·</b>
                  <span>Submitted by {decision.submittedBy}</span>
                  <b>·</b>
                  <span className="reviewer">
                    Reviewer: {decision.independentReviewer}
                  </span>
                </div>
                <div className="evidence-line">
                  <FileCheck2 size={13} /> Evidence attached (
                  {decision.evidence.length})
                </div>
              </div>
              <Button
                onClick={() => onOpen(decision)}
                testId={`button-review-${decision.id}`}
              >
                Review &amp; Decide <ChevronRight size={15} />
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state" data-testid="queue-empty-state">
          <div className="empty-icon">
            {noMine && !showEmpty ? <Layers3 /> : <CheckCircle2 />}
          </div>
          <span className="eyebrow">DECISIONS AWAITING ME / CURRENT STATE</span>
          <h2>
            {noItems
              ? 'No pending decisions.'
              : showEmpty
                ? 'No decisions awaiting you.'
                : 'Your queue is clear.'}
          </h2>
          <p>
            {showEmpty
              ? 'Your personal queue is clear. Team decisions remain available in the all-pending view.'
              : 'When a request requires review, it will appear here with its submitter, independent reviewer, and decision context.'}
          </p>
          {noMine && (
            <button
              type="button"
              className="text-link"
              onClick={() => onFilter('all')}
              data-testid="button-view-team"
            >
              View all team pending ({allCount}) <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}
    </>
  );
}

function MetricsTab({
  decisions,
  audit,
  onJumpToQueue,
}: {
  decisions: Decision[];
  audit: AuditLog[];
  onJumpToQueue: () => void;
}) {
  return (
    <>
      <div className="console-intro metrics-intro">
        <div className="console-title-area">
          <span className="eyebrow">OPERATIONAL POSTURE</span>
          <h1>System Posture &amp; Control Telemetry</h1>
          <p>
            A local demonstration view. Production accuracy and telemetry are
            not connected.
          </p>
        </div>
        <div className="cluster-pill">
          <Gauge size={14} /> BROWSER-LOCAL DEMO
        </div>
      </div>

      <div className="metric-grid">
        <Metric
          icon={<Activity />}
          label="Evaluation latency"
          value="Measured locally"
          caption="Varies by browser and device"
        />
        <Metric
          icon={<CheckCircle2 />}
          label="Benchmark accuracy"
          value="Not measured"
          caption="No production benchmark is connected"
        />
        <Metric
          icon={<Shield />}
          label="Execution guardrail"
          value="Tier-4"
          caption="Illustrative local rule threshold"
        />
        <Metric
          icon={<LockKeyhole />}
          label="Contract text egress"
          value="0"
          caption="Clause text is not sent to an API"
        />
      </div>

      <div className="audit-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LOCAL DECISION TRAIL</span>
            <h2>Recent evaluation &amp; audit records</h2>
            <p>
              Sample records and actions created in this browser only.
            </p>
          </div>
          <Button
            kind="subtle"
            onClick={onJumpToQueue}
            testId="button-jump-queue"
          >
            Jump to Active Queue <ArrowUpRight size={14} />
          </Button>
        </div>
        <AuditTable audit={audit} />
      </div>

      <div className="panel-note">
        <Fingerprint size={17} />
        <div>
          <strong>Browser-local records</strong>
          <p>
            The {decisions.length} sample decisions and {audit.length} audit
            records are stored on this device, not on a shared server.
          </p>
        </div>
      </div>
    </>
  );
}

function MatrixTab({
  clause,
  setClause,
  contractType,
  setContractType,
  profile,
  setProfile,
  error,
  evaluation,
  readOnlyProfile,
  isEvaluating,
  onEvaluate,
  onPreset,
}: {
  clause: string;
  setClause: (value: string) => void;
  contractType: string;
  setContractType: (value: string) => void;
  profile: EvaluationProfile;
  setProfile: (value: EvaluationProfile) => void;
  error: string;
  evaluation: Evaluation;
  readOnlyProfile: boolean;
  isEvaluating: boolean;
  onEvaluate: () => Promise<void>;
  onPreset: (preset: (typeof clausePresets)[number]) => void;
}) {
  return (
    <>
      <div className="console-intro matrix-intro">
        <div className="console-title-area">
          <span className="eyebrow">LOCAL CLAUSE SANDBOX</span>
          <h1>Risk Matrix Sandbox</h1>
          <p>
            Try sample clauses against the illustrative rules. No text leaves
            this browser.
          </p>
        </div>
      </div>
      <div className="matrix-layout">
        <section className="matrix-input-panel">
          <MatrixForm
            variant="console"
            clause={clause}
            setClause={setClause}
            contractType={contractType}
            setContractType={setContractType}
            profile={profile}
            setProfile={setProfile}
            error={error}
            evaluation={evaluation}
            showResult={false}
            readOnlyProfile={readOnlyProfile}
            isEvaluating={isEvaluating}
            onEvaluate={onEvaluate}
            onPreset={onPreset}
          />
        </section>
        <EvaluationPanel evaluation={evaluation} />
      </div>
    </>
  );
}

function MatrixForm({
  variant,
  clause,
  setClause,
  contractType,
  setContractType,
  profile,
  setProfile,
  error,
  evaluation,
  showResult,
  readOnlyProfile = false,
  isEvaluating,
  onEvaluate,
  onPreset,
}: {
  variant: 'landing' | 'console';
  clause: string;
  setClause: (value: string) => void;
  contractType: string;
  setContractType: (value: string) => void;
  profile: EvaluationProfile;
  setProfile: (value: EvaluationProfile) => void;
  error: string;
  evaluation: Evaluation;
  showResult: boolean;
  readOnlyProfile?: boolean;
  isEvaluating: boolean;
  onEvaluate: () => Promise<void>;
  onPreset?: (preset: (typeof clausePresets)[number]) => void;
}) {
  const isLanding = variant === 'landing';
  const textareaId = isLanding ? 'landing-clause' : 'console-clause';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onEvaluate();
  }

  return (
    <>
      {isLanding ? (
        <form className="matrix-form landing-form" onSubmit={submit}>
          <label className="form-label" htmlFor="landing-contract">
            1. Contract Archetype
          </label>
          <div className="select-wrap">
            <select
              id="landing-contract"
              value={contractType}
              onChange={(event) => setContractType(event.target.value)}
              data-testid="select-contract-type"
            >
              {contractTypes.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>

          <label className="form-label clause-label" htmlFor={textareaId}>
            2. Clause Text to Evaluate
          </label>
          <textarea
            id={textareaId}
            className="clause-input"
            value={clause}
            onChange={(event) => setClause(event.target.value)}
            maxLength={5000}
            rows={3}
            placeholder="Paste a contract clause to analyze..."
            aria-describedby={error ? 'landing-error' : 'landing-local-note'}
            data-testid="input-clause"
          />
          {error && (
            <p className="form-error" id="landing-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="execute-btn"
            type="submit"
            disabled={isEvaluating}
            data-testid="button-evaluate"
          >
            {isEvaluating ? 'Evaluating locally…' : 'Execute Real-Time Analysis'}
          </button>
          <span className="sr-only" id="landing-local-note">
            Clause text remains in this browser. Local rules are illustrative.
          </span>

          {showResult && (
            <LandingResult evaluation={evaluation} />
          )}
        </form>
      ) : (
        <form className="matrix-form console-form" onSubmit={submit}>
          <div className="preset-row">
            <span className="form-label">Preset Simulation Clauses:</span>
            <div className="preset-buttons">
              {clausePresets.map((preset) => (
                <button
                  type="button"
                  className="preset-button"
                  key={preset.id}
                  onClick={() => onPreset?.(preset)}
                  data-testid={`preset-${preset.id}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="profile-row">
            <label className="form-label" htmlFor="evaluation-profile">
              Evaluation profile
            </label>
            <select
              id="evaluation-profile"
              value={profile}
              onChange={(event) =>
                setProfile(event.target.value as EvaluationProfile)
              }
              disabled={readOnlyProfile}
              data-testid="select-evaluation-profile"
            >
              {evaluationProfiles.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <label className="form-label" htmlFor={textareaId}>
            Contract Clause Excerpt for Local Evaluation
          </label>
          <textarea
            id={textareaId}
            className="clause-input"
            value={clause}
            onChange={(event) => setClause(event.target.value)}
            maxLength={5000}
            rows={6}
            placeholder="Paste or type a legal clause to evaluate..."
            aria-describedby={error ? 'console-error' : 'console-local-note'}
            data-testid="input-console-clause"
          />
          <div className="matrix-submit-row">
            <span className="route-indicator">
              <LockKeyhole size={12} /> LOCAL / NO API REQUEST
            </span>
            <button
              className="execute-btn compact"
              type="submit"
              disabled={isEvaluating}
              data-testid="button-console-evaluate"
            >
              {isEvaluating ? 'Evaluating…' : 'Evaluate Clause'}
              <ArrowRight size={14} />
            </button>
          </div>
          {error && (
            <p className="form-error" id="console-error" role="alert">
              {error}
            </p>
          )}
          <span className="sr-only" id="console-local-note">
            Clause text remains in this browser and is not sent to an API.
          </span>
        </form>
      )}
    </>
  );
}

function LandingResult({ evaluation }: { evaluation: Evaluation }) {
  return (
    <section className="landing-result" aria-live="polite">
      <div className="landing-result-head">
        <div className={`result-pill ${evaluation.action.toLowerCase()}`}>
          {evaluation.action}
        </div>
        <span className="result-score">
          Score: <strong>{evaluation.riskScore}/100</strong>
        </span>
        <span className="result-record">
          Local record #{evaluation.evidenceHash}
        </span>
      </div>
      <div className="redline-title">Illustrative Redline Suggestion</div>
      <div className="redline-box">{evaluation.redline}</div>
      <p className="rationale-text">{evaluation.rationale}</p>
      <p className="result-disclaimer">Not legal advice.</p>
    </section>
  );
}

function EvaluationPanel({ evaluation }: { evaluation: Evaluation }) {
  return (
    <section className="evaluation-panel" data-testid="evaluation-result">
      <div className="evaluation-panel-head">
        <span>Illustrative Rule Result</span>
        <span>{evaluation.latency}</span>
      </div>
      <div className="evaluation-score-row">
        <div>
          <small>RISK SCORE</small>
          <strong>{evaluation.riskScore}</strong>
          <span>/100</span>
        </div>
        <div className="evaluation-tier">
          <span className={`verdict ${evaluation.verdict.toLowerCase()}`}>
            {evaluation.verdict}
          </span>
          <small>{evaluation.tier}</small>
        </div>
      </div>
      <div className="evaluation-rules">
        <h2>
          Triggered demo rules ({evaluation.triggeredRules.length})
        </h2>
        {evaluation.triggeredRules.map((rule) => (
          <RuleCard rule={rule} key={rule.code} />
        ))}
      </div>
      <div className="evaluation-hash">
        <span>
          <Fingerprint size={14} /> Local record fingerprint
        </span>
        <code>{evaluation.evidenceHash}</code>
      </div>
      <p className="evaluation-disclaimer">
        Illustrative keyword rules only. Not legal advice or a legal-risk
        determination.
      </p>
    </section>
  );
}

function RuleCard({ rule }: { rule: Rule }) {
  return (
    <article className="rule-card">
      <div>
        <span className="rule-code">{rule.code}</span>
        <strong>{rule.title}</strong>
      </div>
      <p>{rule.detail}</p>
    </article>
  );
}

function AuditTable({ audit }: { audit: AuditLog[] }) {
  return (
    <div className="audit-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Clause Hash</th>
            <th>Document / Context</th>
            <th>Gate Verdict</th>
            <th>Latency</th>
            <th className="align-right">Local Record ID</th>
          </tr>
        </thead>
        <tbody>
          {audit.map((row, index) => (
            <tr key={`${row.proofId}-${index}`}>
              <td className="mono">{row.timestamp}</td>
              <td className="mono hash">{row.clauseHash}</td>
              <td>
                {row.document}
                {row.rationale && (
                  <small className="audit-rationale">
                    Rationale: {row.rationale}
                  </small>
                )}
              </td>
              <td>
                <span className={`verdict ${row.verdict.toLowerCase()}`}>
                  {row.verdict}
                </span>
              </td>
              <td className="mono">{row.latency}</td>
              <td className="mono proof align-right">{row.proofId}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {audit.length === 0 && (
        <p className="table-empty">No local audit entries yet.</p>
      )}
    </div>
  );
}

function DecisionDrawer({
  decision,
  rationale,
  setRationale,
  role,
  saving,
  onClose,
  onResolve,
  onSwitchRole,
}: {
  decision: Decision;
  rationale: string;
  setRationale: (value: string) => void;
  role: Role;
  saving: boolean;
  onClose: () => void;
  onResolve: (verdict: 'APPROVE' | 'ESCALATE') => Promise<void>;
  onSwitchRole: () => void;
}) {
  return (
    <div
      className="drawer-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-testid="decision-drawer-scrim"
    >
      <aside
        className="decision-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        data-testid="decision-drawer"
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">
              {decision.id} · {decision.riskTier}
            </span>
            <h2 id="drawer-title">Decision review</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close review drawer"
            onClick={onClose}
            data-testid="button-close-drawer"
          >
            <X />
          </button>
        </div>
        <div className="drawer-scroll">
          <h3>{decision.title}</h3>
          <p className="drawer-counterparty">{decision.counterparty}</p>
          <div className="drawer-stat">
            <span>Submitted by</span>
            <b>{decision.submittedBy}</b>
          </div>
          <div className="drawer-stat">
            <span>Independent reviewer</span>
            <b>{decision.independentReviewer}</b>
          </div>
          <div className="drawer-block">
            <label>FLAGGED CLAUSE EXCERPT</label>
            <blockquote>“{decision.clauseExcerpt}”</blockquote>
          </div>
          <div className="drawer-block">
            <label>CONTROL GATE RATIONALE</label>
            <p>{decision.gateRationale}</p>
          </div>
          <div className="drawer-block">
            <label>ATTACHED EVIDENCE ({decision.evidence.length})</label>
            {decision.evidence.map((item) => (
              <div className="evidence-item" key={item.id}>
                <FileCheck2 size={15} />
                <div>
                  <b>{item.label}</b>
                  <small>
                    {item.id} <code>{item.hash}</code>
                  </small>
                </div>
              </div>
            ))}
          </div>
          <div className="drawer-block">
            <label htmlFor="decision-rationale">
              OPTIONAL DECISION RATIONALE
            </label>
            <textarea
              id="decision-rationale"
              rows={3}
              maxLength={500}
              value={rationale}
              onChange={(event) => setRationale(event.target.value)}
              placeholder="Add a note to this local audit record…"
              disabled={role === 'auditor-guest'}
              data-testid="input-decision-rationale"
            />
            <small className="field-hint">
              {role === 'auditor-guest'
                ? 'Auditor access is read-only.'
                : 'Saved with the decision in this browser.'}
            </small>
          </div>
        </div>
        <div className="drawer-actions">
          {role === 'auditor-guest' ? (
            <div className="read-only">
              <LockKeyhole size={15} /> Auditor-Guest is read-only.
              <button
                type="button"
                className="text-link"
                onClick={onSwitchRole}
                data-testid="button-switch-operator"
              >
                Switch to Operator
              </button>
            </div>
          ) : (
            <>
              <Button
                kind="outline"
                disabled={saving}
                onClick={() => void onResolve('ESCALATE')}
                testId="button-escalate"
              >
                <ArrowUpRight size={15} /> Escalate / Redline
              </Button>
              <Button
                disabled={saving}
                onClick={() => void onResolve('APPROVE')}
                testId="button-approve"
              >
                <Check size={15} /> Approve with Record
              </Button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  caption,
}: {
  icon?: ReactNode;
  label: string;
  value: string;
  caption?: string;
}) {
  return (
    <div className={caption ? 'metric-card' : 'metric-tile'}>
      {icon && <div className="metric-icon">{icon}</div>}
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {caption && <p>{caption}</p>}
    </div>
  );
}

export default App;
