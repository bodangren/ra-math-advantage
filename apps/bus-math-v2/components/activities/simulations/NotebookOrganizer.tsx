"use client";

import { useMemo, useRef, useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import {
  type LucideIcon,
  DollarSign,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  CheckCircle,
  FileText,
  CreditCard,
  Briefcase,
  User,
  Scale,
} from "lucide-react";

import type { Activity } from "@/lib/schemas/validators";
import type { NotebookOrganizerActivityProps } from "@/types/activities";
import {
  buildPracticeSubmissionEnvelope,
  type PracticeSubmissionCallbackPayload,
} from "@/lib/practice/contract";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export const NOTEBOOK_ORGANIZER_SUPPORTED_MODES = [
  "guided_practice",
  "independent_practice",
] as const;

export type NotebookOrganizerActivity = Omit<Activity, "componentKey" | "props"> & {
  componentKey: "notebook-organizer";
  props: NotebookOrganizerActivityProps;
  notebookReview?: { answers: Record<string, string>; missedNoteIds: string[] };
};

export interface NotebookItem {
  id: string;
  label: string;
  amount: number;
  category: "asset" | "liability" | "equity";
  description: string;
  icon: "cash" | "bill" | "equipment" | "owner" | "receivable";
}

export interface NotebookOrganizerProps {
  activity: NotebookOrganizerActivity;
  preview?: boolean;
  missedNoteIds?: string[];
  onEdit?: () => void;
  submissionError?: string | null;
  onComplete?: (results: {
    totals: { asset: number; liability: number; equity: number };
    items: Record<string, string>;
  }) => void;
  onSubmit?: (payload: PracticeSubmissionCallbackPayload) => boolean | Promise<boolean>;
}

export const NOTEBOOK_QUEUE_DROPPABLE = "notebook-organizer-queue";
const NOTEBOOK_FOLDER_DROPPABLES = {
  asset: "notebook-organizer-folder-asset",
  liability: "notebook-organizer-folder-liability",
  equity: "notebook-organizer-folder-equity",
} as const;

const ITEM_ICONS: Record<string, LucideIcon> = {
  cash: DollarSign,
  bill: CreditCard,
  equipment: Briefcase,
  owner: User,
  receivable: FileText,
};

/**
 * Resolves a stable activity ID from the activity object, falling back
 * to a slugified title.
 *
 * @param activity - The notebook organizer activity
 * @returns A URL-safe activity ID string
 */
function resolveActivityId(activity: NotebookOrganizerProps["activity"]) {
  if (typeof activity.id === "string" && activity.id.trim()) {
    return activity.id;
  }

  return `${activity.props.title ?? activity.displayName ?? "notebook-organizer"}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

/**
 * Builds a practice submission envelope from the notebook organizer state.
 *
 * @param args - The submission data including activity, items, placements, and totals
 * @returns A PracticeSubmissionEnvelope ready to send
 */
function buildSubmission(args: {
  activity: NotebookOrganizerProps["activity"];
  items: NotebookItem[];
  placedItems: Record<string, string>;
  totals: { asset: number; liability: number; equity: number };
  submittedAt: Date;
  successMessage?: string;
  initialMessage?: string;
}) {
  const answers = Object.fromEntries(
    args.items.map((item) => [item.id, args.placedItems[item.id] ?? ""]),
  );
  return buildPracticeSubmissionEnvelope({
    activityId: resolveActivityId(args.activity),
    mode: args.activity.props.mode,
    status: "submitted",
    attemptNumber: 1,
    submittedAt: args.submittedAt,
    answers,
    artifact: {
      kind: "notebook_organizer",
      title: args.activity.props.title ?? args.activity.displayName ?? "The Notebook Organizer",
      description:
        args.activity.description ??
        "Help Sarah sort her messy desk into 'What she has' vs 'What she owes'.",
      items: args.items.map(({ id, label, amount, description, icon }) => ({
        id,
        label,
        amount,
        description,
        icon,
      })),
      placedItems: args.placedItems,
      totals: args.totals,
      successMessage: args.successMessage,
      initialMessage: args.initialMessage,
    },
    analytics: {
      assetTotal: args.totals.asset,
      liabilityTotal: args.totals.liability,
      equityTotal: args.totals.equity,
    },
  });
}

/**
 * Returns the droppable ID for a notebook folder category.
 *
 * @param category - The item category ('asset', 'liability', or 'equity')
 * @returns The droppable ID string for that folder
 */
export function getNotebookFolderDroppableId(category: NotebookItem["category"]) {
  return NOTEBOOK_FOLDER_DROPPABLES[category];
}

/**
 * Resolves a droppable ID back to its notebook category.
 *
 * @param droppableId - The droppable ID to resolve
 * @returns The category or null if not a folder droppable
 */
function resolveNotebookCategory(droppableId: string): NotebookItem["category"] | null {
  const entry = Object.entries(NOTEBOOK_FOLDER_DROPPABLES).find(
    ([, value]) => value === droppableId,
  );
  if (!entry) {
    return null;
  }

  return entry[0] as NotebookItem["category"];
}

/**
 * Renders a drag-and-drop notebook organizer where students sort financial
 * items into assets, liabilities, and equity to balance the accounting equation.
 *
 * @param activity - The notebook organizer activity configuration
 * @param onComplete - Callback with totals and item placements
 * @param onSubmit - Callback to submit practice results
 */
export function NotebookOrganizer({
  activity,
  preview = false,
  missedNoteIds = activity.notebookReview?.missedNoteIds,
  onEdit,
  submissionError,
  onComplete,
  onSubmit,
}: NotebookOrganizerProps) {
  const { items, successMessage, initialMessage } = activity.props;
  const guided = activity.props.mode === "guided_practice";
  const [placedItems, setPlacedItems] = useState<Record<string, string>>(
    activity.notebookReview?.answers ?? {},
  );
  const [showInstructions, setShowInstructions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retryAt, setRetryAt] = useState<Date>();
  const [savedPlacements, setSavedPlacements] = useState<Record<string, string> | undefined>(
    activity.notebookReview?.answers,
  );
  const submitted =
    savedPlacements === placedItems && Object.keys(placedItems).length === items.length;
  const queueHeading = useRef<HTMLHeadingElement>(null);

  const resolvedTitle = activity.props.title ?? activity.displayName ?? "The Notebook Organizer";
  const resolvedDescription =
    activity.description ??
    "Help Sarah sort her messy desk into 'What she has' vs 'What she owes'.";

  const totals = useMemo(() => {
    const counts = { asset: 0, liability: 0, equity: 0 };
    Object.entries(placedItems).forEach(([itemId, category]) => {
      const item = items.find((entry) => entry.id === itemId);
      if (item) {
        counts[category as keyof typeof counts] += item.amount;
      }
    });
    return counts;
  }, [items, placedItems]);

  const equationBalanced = totals.asset === totals.liability + totals.equity && totals.asset > 0;
  const allItemsPlaced = items.length > 0 && items.every((item) => placedItems[item.id]);

  const editPlacements = (next: Record<string, string>) => {
    if (saving) return;
    onEdit?.();
    setPlacedItems(next);
    if (Object.keys(next).length === 0) setSavedPlacements(undefined);
    setRetryAt(undefined);
  };

  const handlePlaceItem = (itemId: string, category: NotebookItem["category"]) => {
    if (placedItems[itemId] !== category) editPlacements({ ...placedItems, [itemId]: category });
  };

  const handleRemoveItem = (itemId: string) => {
    if (!placedItems[itemId]) return;
    const next = { ...placedItems };
    delete next[itemId];
    editPlacements(next);
  };

  /**
   * Handles the end of a drag operation, placing or removing items
   * based on the drop destination.
   *
   * @param destination - The drop destination
   * @param draggableId - The dragged item ID
   * @param source - The drag source
   */
  const handleDragEnd = ({ destination, draggableId, source }: DropResult) => {
    if (!destination || destination.droppableId === source.droppableId) {
      return;
    }

    if (destination.droppableId === NOTEBOOK_QUEUE_DROPPABLE) {
      handleRemoveItem(draggableId);
      return;
    }

    const category = resolveNotebookCategory(destination.droppableId);
    if (category) {
      handlePlaceItem(draggableId, category);
    }
  };

  const submitNow = async () => {
    if (preview || saving || submitted || !allItemsPlaced) return;
    const submittedAt = retryAt ?? new Date();
    setSaving(true);
    setRetryAt(undefined);
    try {
      if (onSubmit) {
        const saved = await onSubmit(
          buildSubmission({
            activity,
            items,
            placedItems,
            totals,
            submittedAt,
            successMessage,
            initialMessage,
          }),
        );
        if (!saved) {
          setRetryAt(submittedAt);
          return;
        }
      } else {
        onComplete?.({ totals, items: placedItems });
      }
      setSavedPlacements(placedItems);
    } catch {
      setRetryAt(submittedAt);
    } finally {
      setSaving(false);
    }
  };

  /**
   * Renders a droppable folder card for a given category.
   *
   * @param id - The category identifier
   * @param title - The display title for the folder
   * @param colorClass - Tailwind border/background classes
   * @param icon - The Lucide icon component
   * @returns The rendered folder JSX
   */
  const renderFolder = (
    id: "asset" | "liability" | "equity",
    title: string,
    colorClass: string,
    icon: LucideIcon,
  ) => {
    const Icon = icon;
    const folderItems = items.filter((item) => placedItems[item.id] === id);

    return (
      <Card
        className={`border-2 ${colorClass} flex h-full min-w-0 flex-col bg-muted text-foreground`}
      >
        <CardHeader className="min-w-0 p-3 pb-2">
          <CardTitle className="flex min-w-0 items-center gap-2 text-lg">
            <Icon className="h-5 w-5" />
            <span className="break-words">{title}</span>
          </CardTitle>
          <div className="whitespace-nowrap text-base font-bold sm:text-xl">
            ${totals[id].toLocaleString()}
          </div>
        </CardHeader>
        <Droppable droppableId={getNotebookFolderDroppableId(id)}>
          {(provided) => (
            <CardContent
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="min-w-0 flex-1 space-y-2 p-3 pt-0"
            >
              {folderItems.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed py-4 text-center text-sm italic text-foreground">
                  Select a category or drag a note here.
                </div>
              ) : (
                folderItems.map((item, index) => {
                  const ItemIcon = ITEM_ICONS[item.icon] || FileText;
                  return (
                    <Draggable
                      key={item.id}
                      draggableId={item.id}
                      index={index}
                      isDragDisabled={saving}
                    >
                      {(dragProvided, snapshot) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          className={cn(
                            "min-w-0 space-y-1 rounded border bg-card p-2 text-sm text-card-foreground shadow-sm [overflow-wrap:anywhere]",
                            snapshot.isDragging && "ring-2 ring-amber-400 shadow-lg",
                          )}
                        >
                          <div
                            {...dragProvided.dragHandleProps}
                            className="rounded focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <ItemIcon className="mr-1 inline size-4" />
                            <span className="font-medium">{item.label}</span>
                            <span className="block font-bold">${item.amount.toLocaleString()}</span>
                          </div>
                          {savedPlacements?.[item.id] === id &&
                            missedNoteIds?.includes(item.id) && (
                              <p className="font-bold text-red-800 dark:text-red-300">Incorrect</p>
                            )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={saving}
                            onClick={() => {
                              handleRemoveItem(item.id);
                              queueHeading.current?.focus();
                            }}
                            aria-label={`Remove ${item.label}`}
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </Draggable>
                  );
                })
              )}
              {provided.placeholder}
            </CardContent>
          )}
        </Droppable>
      </Card>
    );
  };

  const unplacedItems = items.filter((item) => !placedItems[item.id]);

  return (
    <div className="mx-auto w-full max-w-full space-y-4 px-3 py-4 sm:space-y-6 sm:px-4">
      <Card className="bg-muted text-foreground">
        <CardHeader className="space-y-4 text-center">
          <CardTitle className="flex flex-wrap items-center justify-center gap-2 text-xl [overflow-wrap:anywhere]">
            <FileText className="h-8 w-8 text-amber-600" />
            {resolvedTitle}
          </CardTitle>
          <CardDescription className="text-lg">{resolvedDescription}</CardDescription>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="outline" className="uppercase">
              {activity.props.mode.replace("_", " ")}
            </Badge>
            <Badge variant="secondary">
              {Object.keys(placedItems).length}/{items.length} sorted
            </Badge>
            {guided && (
              <Badge variant="outline">{equationBalanced ? "Balanced" : "Not balanced"}</Badge>
            )}
          </div>
          {guided && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowInstructions((value) => !value)}
                className="flex items-center gap-2"
              >
                <HelpCircle className="h-4 w-4" />
                How to Sort
                {showInstructions ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </CardHeader>
      </Card>

      {guided && showInstructions ? (
        <Card className="bg-muted text-foreground">
          <CardContent className="space-y-4 p-6">
            <p className="leading-relaxed">
              Sarah Chen just launched TechStart, and her notebook is full of scattered notes about
              cash, equipment, and bills. Sort each note into assets, liabilities, or equity so the
              equation stays in balance.
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
              <div className="rounded border border-blue-200 bg-card p-3 text-card-foreground">
                <h4 className="mb-1 font-bold text-blue-800 dark:text-blue-300">Assets</h4>
                <p className="text-xs text-foreground">
                  Assets: cash, equipment, or money customers owe us.
                </p>
              </div>
              <div className="rounded border border-red-200 bg-card p-3 text-card-foreground">
                <h4 className="mb-1 font-bold text-red-800 dark:text-red-300">Liabilities</h4>
                <p className="text-xs text-foreground">
                  Liabilities: credit card bills, loans, or unpaid invoices.
                </p>
              </div>
              <div className="rounded border border-purple-200 bg-card p-3 text-card-foreground">
                <h4 className="mb-1 font-bold text-purple-800 dark:text-purple-300">Equity</h4>
                <p className="text-xs text-foreground">
                  Equity: the money Sarah put in or the value left over for her.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {guided && (
        <Card className="bg-muted text-foreground">
          <CardContent className="p-6">
            <div className="flex flex-col items-center gap-4">
              <div className="flex w-full max-w-3xl flex-wrap items-center justify-center gap-4">
                <div className="flex-1 text-center">
                  <div className="text-sm font-bold uppercase text-foreground">Assets</div>
                  <div className="whitespace-nowrap text-base font-black sm:text-xl">
                    ${totals.asset.toLocaleString()}
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <Scale
                    className={`h-12 w-12 transition-transform duration-500 ${
                      totals.asset > totals.liability + totals.equity
                        ? "-rotate-12"
                        : totals.asset < totals.liability + totals.equity
                          ? "rotate-12"
                          : ""
                    }`}
                  />
                  <div className="text-2xl font-bold">{equationBalanced ? "=" : "≠"}</div>
                </div>

                <div className="flex-1 text-center">
                  <div className="text-sm font-bold uppercase text-foreground">
                    Liabilities + Equity
                  </div>
                  <div className="whitespace-nowrap text-base font-black sm:text-xl">
                    ${(totals.liability + totals.equity).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="w-full max-w-lg">
                <Progress
                  value={items.length ? (Object.keys(placedItems).length / items.length) * 100 : 0}
                  className="h-2"
                />
                <p className="mt-2 text-center text-xs text-foreground">
                  {Object.keys(placedItems).length} of {items.length} notes sorted
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-4">
          <div className="min-w-0 space-y-4">
            <h3
              ref={queueHeading}
              tabIndex={-1}
              className="flex items-center gap-2 px-2 font-bold text-foreground"
            >
              <RefreshCw className="h-4 w-4" />
              Sarah&apos;s Notes
            </h3>
            <Droppable droppableId={NOTEBOOK_QUEUE_DROPPABLE}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="min-w-0 space-y-3 rounded-xl border border-dashed bg-muted p-3"
                >
                  {unplacedItems.length === 0 ? (
                    <div className="rounded-xl border-2 border-dashed border-primary bg-card p-4 text-center">
                      <CheckCircle className="mx-auto mb-2 h-8 w-8 text-primary" />
                      <p className="text-sm font-medium text-foreground">
                        {preview || submitted || saving
                          ? "All notes are in folders."
                          : "Review your notes. Select Submit to save."}
                      </p>
                    </div>
                  ) : (
                    unplacedItems.map((item, index) => {
                      const ItemIcon = ITEM_ICONS[item.icon] || FileText;
                      return (
                        <Draggable key={item.id} draggableId={item.id} index={index}>
                          {(dragProvided, snapshot) => (
                            <Card
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              className={cn(
                                "min-w-0 transition-shadow hover:shadow-md",
                                snapshot.isDragging && "ring-2 ring-amber-400 shadow-lg",
                              )}
                            >
                              <CardContent className="space-y-2 p-3">
                                <div
                                  {...dragProvided.dragHandleProps}
                                  className="rounded [overflow-wrap:anywhere] focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <ItemIcon className="mr-1 inline size-4" />
                                  <span className="font-medium">{item.label}</span>
                                  <span className="block text-sm font-bold">
                                    ${item.amount.toLocaleString()}
                                  </span>
                                  <p className="text-sm">{item.description}</p>
                                </div>
                                <div
                                  role="group"
                                  aria-label={`Place ${item.label}`}
                                  className="flex flex-wrap gap-2 pt-2"
                                >
                                  {(["asset", "liability", "equity"] as const).map((category) => (
                                    <Button
                                      key={category}
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={(event) => {
                                        handlePlaceItem(item.id, category);
                                        if (event.detail === 0) queueHeading.current?.focus();
                                      }}
                                      className="text-xs capitalize"
                                    >
                                      {category}
                                    </Button>
                                  ))}
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </Draggable>
                      );
                    })
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>

          <div className="min-w-0">
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-4">
              {renderFolder("asset", "Assets", "border-blue-300", DollarSign)}
              {renderFolder("liability", "Liabilities", "border-red-300", CreditCard)}
              {renderFolder("equity", "Equity", "border-purple-300", User)}
            </div>
          </div>
        </div>
      </DragDropContext>

      {retryAt && (
        <p role="alert">{submissionError ?? "We could not save your notes. Try again."}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p role="status" className="text-sm">
          {submitted
            ? missedNoteIds?.length
              ? "Check the notes marked Incorrect. Remove a note to change its folder."
              : "Your notes are saved."
            : `${Object.keys(placedItems).length} of ${items.length} notes placed`}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => editPlacements({})}
          >
            Reset
          </Button>
          {!preview && (
            <Button
              type="button"
              onClick={submitNow}
              disabled={!allItemsPlaced}
              aria-disabled={saving || submitted || undefined}
              aria-busy={saving}
            >
              {submitted ? "Submitted" : saving ? "Saving" : "Submit"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
