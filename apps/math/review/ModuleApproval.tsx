import { Component, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ActivityRenderer } from "@/components/lesson/ActivityRenderer";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { generateQuadraticFormula } from "@math-platform/math-content";
import { gradeQuadraticFormulaResponse } from "@/lib/activities/quadratic-formula-grader";
import { normalizeSeedProps } from "@/lib/activities/seed-props";
import {
  canApprove,
  decisionKey,
  reviewModes,
  type ApprovalCatalog,
  type Decisions,
  type ReviewMode,
  type ReviewStatus,
  type ReviewVariant,
  type SaveDecision,
} from "./types";

const modeLabels = { worked: "Worked", guided: "Guided", independent: "Independent" } as const;
const decisionLabels = { approved: "Approved", rejected: "Not approved" } as const;
const componentModes = { worked: "teaching", guided: "guided", independent: "practice" } as const;
const auditLabels = {
  meets: "Meets the objective",
  partial: "Partially meets the objective",
  fails: "Fails the objective",
  missing: "Missing",
  revised: "Revised for review",
} as const;
const rubricCriteria = [
  "Source objective",
  "Mathematics",
  "Representation",
  "Phase role",
  "Response and grading",
];
const rubricMarkLabels = { P: "Pass", F: "Fail", U: "Unverified", "—": "Inapplicable" } as const;

class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">The activity could not render. Record the issue in feedback.</p>
    ) : (
      this.props.children
    );
  }
}

function ModePreview({ variant, mode }: { variant: ReviewVariant; mode: ReviewMode }) {
  const [attempt, setAttempt] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const componentKey = variant.componentKey;
  const hasFormulaAttempt = componentKey === "quadratic-formula" && mode !== "worked";
  const activityProps = componentKey ? normalizeSeedProps(componentKey, variant.props ?? {}) : {};
  const previewProps = hasFormulaAttempt
    ? {
        ...activityProps,
        ...formulaAttemptProps(mode, activityProps.equation, variant.previewSeed),
      }
    : activityProps;
  return (
    <div className="approval-preview">
      {variant.markdown && <LessonMarkdownRenderer content={variant.markdown} />}
      {variant.blockReason && <p className="approval-empty">{variant.blockReason}</p>}
      {componentKey && !variant.blockReason && (
        <>
          <div className="approval-preview-tools">
            <span>Activity preview</span>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setAttempt((n) => n + 1);
              }}
            >
              Reset preview
            </button>
          </div>
          {hasFormulaAttempt && (
            <p className="approval-source">This preview uses a local learner attempt.</p>
          )}
          <PreviewBoundary key={attempt}>
            <ActivityRenderer
              componentKey={componentKey}
              activityId={variant.id}
              mode={componentModes[mode]}
              activityProps={previewProps}
              onSubmit={() => setSubmitted(true)}
            />
          </PreviewBoundary>
          {submitted && (
            <p className="approval-receipt" role="status">
              Preview response received.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function formulaAttemptProps(mode: ReviewMode, equation: unknown, seed?: number) {
  if (mode !== "guided" || seed === undefined) return { attemptOrdinal: 1 };
  const problem = generateQuadraticFormula({ seed });
  if (equation !== `${problem.quadratic} = 0`) return { attemptOrdinal: 1 };
  return {
    attemptOrdinal: 1,
    onCheckDiscriminant: async (discriminant: string) =>
      gradeQuadraticFormulaResponse(problem, { discriminant, x1: "", x2: "" }).parts[0].isCorrect,
  };
}

interface ModuleApprovalProps {
  catalog: ApprovalCatalog;
  initialDecisions: Decisions;
  previousDecisions?: Decisions;
  saveDecision: SaveDecision;
}

export function ModuleApproval({
  catalog,
  initialDecisions,
  previousDecisions,
  saveDecision,
}: ModuleApprovalProps) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [mode, setMode] = useState<ReviewMode>("worked");
  const [variantIndex, setVariantIndex] = useState(0);
  const [decisions, setDecisions] = useState(initialDecisions);
  const [drafts, setDrafts] = useState<Decisions>({});
  const [error, setError] = useState("");
  const [savedKey, setSavedKey] = useState("");
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const id = useId();
  const example = catalog.cases[caseIndex];

  if (!example)
    return (
      <main className="approval-shell">
        <h1>No examples to review</h1>
      </main>
    );

  const lesson = catalog.lessons.find((entry) => entry.number === example.lesson);
  const variants = example.modes[mode];
  const variant = variants[variantIndex];
  const isWorkedSequence = example.workedSequence && mode === "worked";
  const previews = isWorkedSequence ? variants : variant ? [variant] : [];
  const audit = example.phaseAudit;
  const rubric = example.rubricScores?.[mode];
  const findings = [
    ...(example.findings ?? []),
    ...previews.flatMap((preview) => (preview.finding ? [preview.finding] : [])),
  ];
  const currentKey = decisionKey(example.id, mode);
  const previousDecision = previousDecisions?.[currentKey];
  const current = drafts[currentKey] ?? decisions[currentKey];
  const selected = current?.status ?? "";
  const feedback = current?.feedback ?? "";
  const reviewed = Object.keys(decisions).length;
  const total = catalog.cases.length * reviewModes.length;
  const lessonExamples = catalog.cases.filter((item) => item.workedSequence);
  const attachedGuided = lessonExamples.filter((item) => item.modes.guided.length).length;
  const attachedIndependent = lessonExamples.filter((item) => item.modes.independent.length).length;

  const changeExample = (next: number, nextMode: ReviewMode = "worked") => {
    setCaseIndex(next);
    setMode(nextMode);
    setVariantIndex(0);
    setError("");
    requestAnimationFrame(() => heading.current?.focus());
  };
  const changeMode = (next: ReviewMode) => {
    setMode(next);
    setVariantIndex(0);
    setError("");
  };
  const edit = (status: ReviewStatus, text: string) => {
    setDrafts((all) => ({ ...all, [currentKey]: { status, feedback: text } }));
    setError("");
    setSavedKey("");
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) {
      setError("Select a decision.");
      return;
    }
    const text = selected === "rejected" ? feedback.trim() : "";
    if (selected === "rejected" && !text) {
      setError("Enter feedback before saving.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await saveDecision(example.id, mode, selected, text);
      setDecisions((all) => ({ ...all, [currentKey]: { status: selected, feedback: text } }));
      setDrafts((all) =>
        Object.fromEntries(Object.entries(all).filter(([key]) => key !== currentKey)),
      );
      setSavedKey(currentKey);
    } catch {
      setError("Your decision could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="approval-shell">
      <header className="approval-header">
        <div>
          <p className="approval-course">
            Integrated Math 3 <span> / </span> Module {catalog.module}
          </p>
          <h1>Practice approval</h1>
          <p className="approval-subtitle">{catalog.title}</p>
          <p className="approval-source">
            The report saves review decisions locally. Activity responses do not create student
            grades.
          </p>
          {lessonExamples.length > 0 && (
            <p className="approval-source">
              <strong>Lesson examples with attached practice</strong>{" "}
              <span>
                Guided {attachedGuided}/{lessonExamples.length} · Independent {attachedIndependent}/
                {lessonExamples.length}
              </span>
            </p>
          )}
        </div>
        <div className="approval-progress">
          <p>
            <strong>{reviewed}</strong> of {total} phases reviewed
          </p>
          <progress value={reviewed} max={total} aria-label="Report progress" />
        </div>
      </header>

      <div className="approval-layout">
        <nav className="approval-navigation" aria-label="Examples by lesson">
          <label htmlFor={`${id}-lesson`}>Lesson</label>
          <select
            id={`${id}-lesson`}
            value={example.lesson}
            disabled={saving}
            onChange={(event) => {
              const next = catalog.cases.findIndex(
                (item) => item.lesson === Number(event.target.value),
              );
              if (next !== -1) changeExample(next);
            }}
          >
            {catalog.lessons.map((entry) => (
              <option key={entry.number} value={entry.number}>
                {catalog.module}-{entry.number} {entry.title}
              </option>
            ))}
          </select>
          <div className="approval-example-list">
            {catalog.cases.map((item, index) => {
              if (item.lesson !== example.lesson) return null;
              const done = reviewModes.filter(
                (phase) => decisions[decisionKey(item.id, phase)],
              ).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={saving}
                  aria-current={index === caseIndex ? "step" : undefined}
                  onClick={() => changeExample(index)}
                >
                  <span>{item.title}</span>
                  <small>
                    {done}/{reviewModes.length}
                  </small>
                </button>
              );
            })}
          </div>
        </nav>

        <article className="approval-example">
          <header className="approval-example-header">
            <div>
              <p className="approval-location">
                Lesson {catalog.module}-{example.lesson} <span>·</span> {lesson?.title}
              </p>
              <h2 ref={heading} tabIndex={-1}>
                {example.title}
              </h2>
              {example.source && <p className="approval-source">{example.source}</p>}
              {example.skillId && (
                <details className="approval-source">
                  <summary>Graph skill ID</summary>
                  <code>{example.skillId}</code>
                </details>
              )}
            </div>
            <span className="approval-position">
              Example {caseIndex + 1} of {catalog.cases.length}
            </span>
          </header>
          <div className="approval-tabs" role="tablist" aria-label="Practice modes">
            {reviewModes.map((item, index) => {
              const status = decisions[decisionKey(example.id, item)]?.status;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  ref={(element) => {
                    tabs.current[index] = element;
                  }}
                  id={`${id}-tab-${item}`}
                  aria-controls={`${id}-panel`}
                  aria-selected={mode === item}
                  tabIndex={mode === item ? 0 : -1}
                  disabled={saving}
                  onClick={() => changeMode(item)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault();
                    const next =
                      (index + (event.key === "ArrowRight" ? 1 : 2)) % reviewModes.length;
                    changeMode(reviewModes[next]);
                    tabs.current[next]?.focus();
                  }}
                >
                  {modeLabels[item]}
                  <small data-status={status ?? "pending"}>
                    {example.modes[item].length
                      ? status
                        ? decisionLabels[status]
                        : "Pending"
                      : status
                        ? `Missing · ${decisionLabels[status]}`
                        : "Missing"}
                  </small>
                </button>
              );
            })}
          </div>

          <div
            className="approval-panel"
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${mode}`}
          >
            <div className="approval-content">
              {audit && (
                <section className="approval-phase-audit" aria-label="Phase audit">
                  <h3>The objective</h3>
                  <p>{audit.objective}</p>
                  <h3 data-outcome={audit[mode].status}>
                    {modeLabels[mode]} · {auditLabels[audit[mode].status]}
                  </h3>
                  <p>{audit[mode].finding}</p>
                  <details>
                    <summary>Source evidence</summary>
                    <ul>
                      {audit.sources.map((source) => (
                        <li key={source}>{source}</li>
                      ))}
                    </ul>
                  </details>
                </section>
              )}
              {rubric && (
                <section className="approval-phase-audit" aria-label="Rubric score">
                  <h3>
                    Luna rubric score · {rubric.marks.filter((mark) => mark === "P").length}/
                    {rubric.marks.filter((mark) => mark !== "—").length}
                  </h3>
                  <p>{rubric.note}</p>
                  {rubric.critical.length > 0 && (
                    <>
                      <h4>Critical defects</h4>
                      <ul>
                        {rubric.critical.map((defect) => (
                          <li key={defect}>{defect}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <details>
                    <summary>Rubric checks</summary>
                    <ul>
                      {rubricCriteria.map((criterion, index) => (
                        <li key={criterion}>
                          {criterion} · {rubricMarkLabels[rubric.marks[index]]}
                        </li>
                      ))}
                    </ul>
                  </details>
                </section>
              )}
              {!isWorkedSequence && variants.length > 1 && (
                <div className="approval-variant">
                  <label htmlFor={`${id}-version`}>Version</label>
                  <select
                    id={`${id}-version`}
                    value={variantIndex}
                    disabled={saving}
                    onChange={(event) => {
                      setVariantIndex(Number(event.target.value));
                    }}
                  >
                    {variants.map((option, index) => (
                      <option key={option.id} value={index}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {!isWorkedSequence && variants.length === 1 && (
                <p className="approval-variant-label">{variant?.label}</p>
              )}
              {previews.map((preview) => (
                <ModePreview key={`${currentKey}:${preview.id}`} variant={preview} mode={mode} />
              ))}
              {!previews.length && (
                <p className="approval-empty">
                  {example.workedSequence
                    ? `No ${modeLabels[mode]} activity is attached to this lesson example.`
                    : "This mode has no authored preview."}
                </p>
              )}
              {!variant &&
                example.relatedCases?.some((key) =>
                  catalog.cases.some((related) => related.id === key && related.modes[mode].length),
                ) && (
                  <div className="approval-related">
                    <p>{example.workedSequence ? "Related graph previews" : "Related previews"}</p>
                    {catalog.cases.map(
                      (related, index) =>
                        example.relatedCases?.includes(related.id) &&
                        related.modes[mode].length > 0 && (
                          <button
                            key={related.id}
                            type="button"
                            disabled={saving}
                            onClick={() => changeExample(index, mode)}
                          >
                            {related.title}
                          </button>
                        ),
                    )}
                  </div>
                )}
            </div>

            <aside className="approval-decision">
              {previousDecision && (
                <details className="approval-source">
                  <summary>Earlier review · {decisionLabels[previousDecision.status]}</summary>
                  {previousDecision.feedback && <p>{previousDecision.feedback}</p>}
                </details>
              )}
              <form
                aria-label={`${modeLabels[mode]} decision`}
                onSubmit={(event) => {
                  void submit(event);
                }}
              >
                <fieldset disabled={saving}>
                  <legend>Your {modeLabels[mode]} decision</legend>
                  {!isWorkedSequence && variants.length > 1 && (
                    <p className="approval-source">This decision applies to all versions.</p>
                  )}
                  <label className="approval-radio">
                    <input
                      type="radio"
                      name={`${id}-decision`}
                      checked={selected === "approved"}
                      disabled={!canApprove(variants)}
                      onChange={() => edit("approved", "")}
                    />
                    Approve
                  </label>
                  <label className="approval-radio">
                    <input
                      type="radio"
                      name={`${id}-decision`}
                      checked={selected === "rejected"}
                      onChange={() => edit("rejected", feedback)}
                    />
                    Do not approve
                  </label>
                  {selected === "rejected" && (
                    <label className="approval-feedback">
                      Feedback
                      <textarea
                        rows={4}
                        maxLength={4000}
                        value={feedback}
                        onChange={(event) => edit("rejected", event.target.value)}
                      />
                    </label>
                  )}
                  <button className="approval-save" type="submit" disabled={saving}>
                    {saving ? "Saving…" : "Save decision"}
                  </button>
                </fieldset>
                {error && (
                  <p className="approval-error" role="alert">
                    {error}
                  </p>
                )}
                {savedKey === currentKey && (
                  <p className="approval-receipt" role="status">
                    Decision saved.
                  </p>
                )}
              </form>

              {!audit && findings.length > 0 && (
                <section className="approval-findings" aria-label="Audit findings">
                  <h3>Audit findings</h3>
                  {findings.map((finding, index) => (
                    <div key={index}>
                      <p>{finding.text}</p>
                      {finding.source && <p className="approval-source">{finding.source}</p>}
                    </div>
                  ))}
                </section>
              )}
            </aside>
          </div>
          <footer className="approval-footer">
            <button
              type="button"
              disabled={caseIndex === 0 || saving}
              onClick={() => changeExample(caseIndex - 1)}
            >
              Previous example
            </button>
            <button
              type="button"
              disabled={caseIndex === catalog.cases.length - 1 || saving}
              onClick={() => changeExample(caseIndex + 1)}
            >
              Next example
            </button>
          </footer>
        </article>
      </div>
    </main>
  );
}
