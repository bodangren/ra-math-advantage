"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AlertCircle, Send, Star } from "lucide-react";

import { type PeerCritiqueActivityProps } from "@/types/activities";
import { type Activity } from "@/lib/schemas/validators";
import {
  buildPracticeSubmissionEnvelope,
  normalizePracticeValue,
  type PracticeSubmissionCallbackPayload,
} from "@math-platform/practice-core/contract";

const DEFAULT_CATEGORIES: PeerCritiqueActivityProps["categories"] = [
  {
    id: "strengths",
    title: "Strengths & Highlights",
    description: "What went especially well?",
    prompt: "Celebrate the most impressive parts of their work.",
    placeholder: "Call out specific examples that stood out...",
  },
  {
    id: "improvements",
    title: "Areas for Growth",
    description: "Where could they improve?",
    prompt: "Offer actionable, kind suggestions.",
    placeholder: "Share concrete ideas that would level up the work...",
  },
  {
    id: "excelSkills",
    title: "Workbook Skills",
    description: "Check the formulas and results.",
    prompt: "Which workbook cells support their conclusion?",
    placeholder: "Give a cell address and describe what it shows.",
  },
  {
    id: "businessInsight",
    title: "Business Insight",
    description: "Strategic thinking and real-world relevance.",
    prompt: "Did the analysis drive clear decisions?",
    placeholder: "Explain how their recommendations land with executives...",
  },
  {
    id: "presentation",
    title: "Presentation & Delivery",
    description: "Clarity, confidence, and story arc.",
    prompt: "How well did they communicate their ideas?",
    placeholder: "Describe how they engaged the audience...",
  },
];

const textareaClasses =
  "mt-2 w-full min-h-[120px] rounded-md border border-input bg-background p-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export type PeerCritiqueActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "peer-critique-form";
  props: PeerCritiqueActivityProps;
  peerReview?: {
    peerName?: string;
    ratings?: Record<string, number>;
    comments?: Record<string, string>;
    overallComments?: string;
    reviewerName?: string | null;
  };
};

export const PEER_CRITIQUE_SUPPORTED_MODES = ["guided_practice", "independent_practice"] as const;
const PEER_CRITIQUE_DEFAULT_MODE = "independent_practice" as const;

interface PeerCritiqueFormProps {
  activity: PeerCritiqueActivity;
  preview?: boolean;
  className?: string;
  onSubmit?: (
    payload: PracticeSubmissionCallbackPayload,
  ) => boolean | void | Promise<boolean | void>;
}

/**
 * Structured peer critique form for rubric-aligned feedback with ratings and
 * comments across multiple categories.
 *
 * @param props - Activity configuration, optional class name, and submit
 *   callback.
 * @returns A Card with category sections, star ratings, and comment fields.
 */
export function PeerCritiqueForm({
  activity,
  preview = false,
  className = "",
  onSubmit,
}: PeerCritiqueFormProps) {
  const projectTitle = activity.props.projectTitle ?? activity.displayName ?? "Project Review";
  const [group, setGroup] = useState("");
  const peerName = group.trim();
  const unitNumber = activity.props.unitNumber;
  const categories = activity.props.categories.length
    ? activity.props.categories
    : DEFAULT_CATEGORIES;

  const [ratings, setRatings] = useState<Record<string, number>>(() =>
    categories.reduce<Record<string, number>>((acc, category) => {
      acc[category.id] = 0;
      return acc;
    }, {}),
  );
  const [comments, setComments] = useState<Record<string, string>>(() =>
    categories.reduce<Record<string, string>>((acc, category) => {
      acc[category.id] = "";
      return acc;
    }, {}),
  );
  const [overallComments, setOverallComments] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retryAt, setRetryAt] = useState<Date>();
  const saved = submitted || !!activity.peerReview;
  const readOnly = preview || saving || saved;
  const shownRatings = activity.peerReview?.ratings ?? ratings;
  const shownComments = activity.peerReview?.comments ?? comments;

  const overallTextareaId = `${activity.id}-overall`;
  const reviewerInputId = `${activity.id}-reviewer`;
  const categoryIds = JSON.stringify(categories.map((category) => category.id));
  const [prevCategories, setPrevCategories] = useState(categoryIds);
  if (categoryIds !== prevCategories) {
    setPrevCategories(categoryIds);
    setRatings(
      categories.reduce<Record<string, number>>((acc, category) => {
        acc[category.id] = 0;
        return acc;
      }, {}),
    );
    setComments(
      categories.reduce<Record<string, string>>((acc, category) => {
        acc[category.id] = "";
        return acc;
      }, {}),
    );
    setSubmitted(false);
    setRetryAt(undefined);
  }

  const allComplete =
    peerName.length > 0 &&
    peerName !== activity.props.peerName &&
    Object.values(ratings).every((rating) => rating > 0) &&
    Object.values(comments).every((text) => text.trim().length > 0);

  /**
   * Submit the peer critique feedback, building the practice submission
   * envelope with per-category parts and artifact data.
   */
  const handleSubmit = async () => {
    if (!allComplete || readOnly || !onSubmit) return;
    // An unchanged retry must reuse the original request key.
    const submittedAt = retryAt ?? new Date();
    setSaving(true);
    setRetryAt(undefined);

    const answers = {
      projectTitle,
      peerName,
      unitNumber,
      reviewerName: reviewerName.trim() || undefined,
      ratings,
      comments,
      overallComments,
    };

    try {
      const confirmed = await onSubmit(
        buildPracticeSubmissionEnvelope({
          activityId: activity.id,
          mode: PEER_CRITIQUE_DEFAULT_MODE,
          status: "submitted",
          attemptNumber: 1,
          submittedAt,
          answers,
          parts: [
            {
              partId: "peerName",
              rawAnswer: peerName,
              normalizedAnswer: normalizePracticeValue(peerName),
            },
            ...categories.map((category) => {
              const rawAnswer = {
                rating: ratings[category.id],
                comment: comments[category.id],
              };

              return {
                partId: category.id,
                rawAnswer,
                normalizedAnswer: normalizePracticeValue(rawAnswer),
              };
            }),
            {
              partId: "overallComments",
              rawAnswer: overallComments,
              normalizedAnswer: normalizePracticeValue(overallComments),
            },
            {
              partId: "reviewerName",
              rawAnswer: reviewerName.trim(),
              normalizedAnswer: normalizePracticeValue(reviewerName.trim()),
            },
          ],
          artifact: {
            kind: "peer_critique",
            projectTitle,
            peerName,
            unitNumber,
            reviewerName: reviewerName.trim() || null,
            ratings,
            comments,
            overallComments,
          },
          analytics: {
            categoryCount: categories.length,
          },
        }),
      );
      if (confirmed === false) setRetryAt(submittedAt);
      else setSubmitted(true);
    } catch {
      setRetryAt(submittedAt);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardDescription>
          {activity.props.description ??
            "Review the other group’s work. Give a rating and a comment for each question."}
        </CardDescription>
        {preview && <p>You can read the questions. You cannot send feedback in this preview.</p>}
      </CardHeader>
      <CardContent className="space-y-6" onChange={() => setRetryAt(undefined)}>
        <div className="space-y-2">
          <Label htmlFor={`${activity.id}-group`}>Group you review</Label>
          <Input
            id={`${activity.id}-group`}
            required={!readOnly}
            readOnly={readOnly}
            value={activity.peerReview?.peerName ?? group}
            onChange={(event) => setGroup(event.target.value)}
          />
        </div>
        <p>Rate each item from 1 to 5. 1 = not yet. 5 = complete.</p>
        <div className="grid gap-5">
          {categories.map((category) => (
            <section
              key={category.id}
              className="min-w-0 rounded-lg border bg-muted p-4 text-foreground shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{category.title}</h3>
                  <p className="text-sm">{category.description}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Button
                    key={value}
                    type="button"
                    disabled={readOnly}
                    size="sm"
                    aria-pressed={shownRatings[category.id] === value}
                    variant={shownRatings[category.id] === value ? "default" : "outline"}
                    className="gap-1 disabled:opacity-100"
                    aria-label={`${category.title} rating ${value}`}
                    onClick={() => {
                      if (ratings[category.id] === value) return;
                      setRetryAt(undefined);
                      setRatings((prev) => ({
                        ...prev,
                        [category.id]: value,
                      }));
                    }}
                  >
                    <Star className="h-4 w-4" /> {value}
                  </Button>
                ))}
              </div>

              <Label
                className="mt-4 block text-sm font-medium text-foreground"
                htmlFor={`${category.id}-comment`}
              >
                {category.prompt}
              </Label>
              <textarea
                id={`${category.id}-comment`}
                readOnly={readOnly}
                value={shownComments[category.id] ?? ""}
                onChange={(event) =>
                  setComments((prev) => ({
                    ...prev,
                    [category.id]: event.target.value,
                  }))
                }
                placeholder={category.placeholder}
                rows={4}
                className={textareaClasses}
              />
            </section>
          ))}
        </div>

        <section className="space-y-3">
          <Label className="text-sm font-medium text-muted-foreground" htmlFor={overallTextareaId}>
            {activity.props.overallPrompt ?? "Overall comments for your peer"}
          </Label>
          <textarea
            id={overallTextareaId}
            readOnly={readOnly}
            value={activity.peerReview?.overallComments ?? overallComments}
            onChange={(event) => setOverallComments(event.target.value)}
            placeholder="Summarize your feedback and next steps..."
            rows={4}
            className={textareaClasses}
          />
        </section>

        <section className="grid gap-3">
          <Label className="text-sm font-medium text-muted-foreground" htmlFor={reviewerInputId}>
            {activity.props.reviewerNameLabel ?? "Your name (optional)"}
          </Label>
          <Input
            id={reviewerInputId}
            readOnly={readOnly}
            value={activity.peerReview?.reviewerName ?? reviewerName}
            onChange={(event) => setReviewerName(event.target.value)}
            placeholder={readOnly ? undefined : "Add your name"}
          />
        </section>

        {!readOnly && !allComplete && (
          <div className="flex items-center gap-2 rounded-md border border-dashed border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
            <AlertCircle className="h-4 w-4" /> Enter the group name. Complete each rating and
            comment.
          </div>
        )}

        {retryAt && <p role="alert">We could not save your feedback. Try again.</p>}
        {!preview && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
            <span>
              {saved ? "Saved for your teacher." : "Your teacher receives your feedback."}
            </span>
            <Button
              type="button"
              className="gap-2"
              disabled={!allComplete || !onSubmit}
              aria-disabled={readOnly || undefined}
              aria-busy={saving}
              onClick={handleSubmit}
            >
              <Send className="h-4 w-4" />
              <span aria-live="polite">
                {saved
                  ? "Feedback saved"
                  : saving
                    ? "Saving feedback"
                    : retryAt
                      ? "Try again"
                      : "Submit feedback"}
              </span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
