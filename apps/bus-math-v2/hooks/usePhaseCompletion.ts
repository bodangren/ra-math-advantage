"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import type { CompletePhaseResponse } from "@/types/api";
import { completePhaseRequest, PhaseCompletionError } from "@/lib/phase-completion/client";

interface QueuedCompletion {
  userId: string;
  lessonId: string;
  phaseNumber: number;
  timeSpent: number;
  idempotencyKey: string;
  completedAt: string;
  retryCount: number;
}

interface UsePhaseCompletionOptions {
  studentId?: string;
  lessonId: string;
  phaseNumber: number;
  phaseType: "read" | "do";
  disabled?: boolean;
  replayQueue?: boolean | "others";
  onSuccess?: (response: CompletePhaseResponse) => void;
  onError?: (error: Error) => void;
  linkedStandardId?: string;
}

interface UsePhaseCompletionResult {
  completePhase: () => Promise<void>;
  isCompleting: boolean;
  error: Error | null;
}

const COMPLETION_QUEUE_KEY = "completion-queue";
const CURRENT_USER_KEY = "completion-queue-user";
const MAX_RETRY_COUNT = 3;

/** Generates a random UUID for idempotent completion requests. */
function generateIdempotencyKey(): string {
  return crypto.randomUUID();
}

/** Extracts the lesson slug from the current URL pathname if it matches the student lesson route. */
function getLessonSlugFromPathname(): string | null {
  if (typeof window === "undefined") return null;

  const match = window.location.pathname.match(/^\/student\/lesson\/([^/]+)\/?$/);
  if (!match?.[1]) return null;

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/** Reads the cached current user ID from localStorage. */
function getCurrentUserId(): string | null {
  try {
    return localStorage.getItem(CURRENT_USER_KEY);
  } catch (error) {
    console.error("Failed to read current user ID:", error);
    return null;
  }
}

/** Saves the given user ID to localStorage for queue ownership tracking. */
function setCurrentUserId(userId: string): void {
  try {
    localStorage.setItem(CURRENT_USER_KEY, userId);
  } catch (error) {
    console.error("Failed to save current user ID:", error);
  }
}

/** Removes the offline completion queue from localStorage. */
function clearCompletionQueue(): void {
  try {
    localStorage.removeItem(COMPLETION_QUEUE_KEY);
  } catch (error) {
    console.error("Failed to clear completion queue:", error);
  }
}

/**
 * Reads the offline completion queue from localStorage, optionally filtered
 * by user ID. Clears the queue if legacy items without userId are detected.
 * @param userId - If provided, only returns completions for this user.
 * @returns The filtered list of queued completions.
 */
function getCompletionQueue(userId?: string): QueuedCompletion[] {
  try {
    const stored = localStorage.getItem(COMPLETION_QUEUE_KEY);
    const allQueue: QueuedCompletion[] = stored ? JSON.parse(stored) : [];

    const hasLegacyItems = allQueue.some((item) => !item.userId);
    if (hasLegacyItems) {
      console.warn(
        "Detected legacy completion queue items without userId. Clearing queue for safety.",
      );
      clearCompletionQueue();
      return [];
    }

    if (userId) {
      return allQueue.filter((item) => item.userId === userId);
    }

    return allQueue;
  } catch (error) {
    console.error("Failed to read completion queue:", error);
    return [];
  }
}

/** Persists the completion queue to localStorage. */
function saveCompletionQueue(queue: QueuedCompletion[]): void {
  try {
    localStorage.setItem(COMPLETION_QUEUE_KEY, JSON.stringify(queue));
  } catch (error) {
    console.error("Failed to save completion queue:", error);
  }
}

/** Adds a completion to the offline queue in localStorage. */
function enqueueCompletion(completion: QueuedCompletion): void {
  const queue = getCompletionQueue();
  if (queue.some((item) => item.idempotencyKey === completion.idempotencyKey)) return;
  queue.push(completion);
  saveCompletionQueue(queue);
}

/** Removes a completion from the offline queue by its idempotency key. */
function dequeueCompletion(idempotencyKey: string): void {
  const queue = getCompletionQueue();
  const filtered = queue.filter((c) => c.idempotencyKey !== idempotencyKey);
  if (filtered.length !== queue.length) saveCompletionQueue(filtered);
}

/**
 * Manages phase completion with an offline queue fallback. On success the
 * phase is marked complete via the API; on failure the request is queued in
 * localStorage and retried when the user returns.
 * @param options - Lesson ID, phase number, phase type, and callbacks.
 * @returns An object with `completePhase`, `isCompleting`, and `error`.
 */
export function usePhaseCompletion({
  studentId,
  lessonId,
  phaseNumber,
  phaseType: _phaseType, // eslint-disable-line @typescript-eslint/no-unused-vars
  onSuccess,
  onError,
  disabled = false,
  replayQueue = true,
  linkedStandardId,
}: UsePhaseCompletionOptions): UsePhaseCompletionResult {
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const { user } = useAuth();
  const userId = studentId ?? user?.id ?? null;

  const startTimeRef = useRef<number>(0);
  const idempotencyKeyRef = useRef<string | null>(null);
  const processedQueueRef = useRef(false);
  const inFlight = useRef(false);

  useEffect(() => {
    if (disabled || !replayQueue || !userId || processedQueueRef.current) return;

    const processQueuedCompletions = async () => {
      processedQueueRef.current = true;

      const lastUserId = getCurrentUserId();
      if (lastUserId && lastUserId !== userId) {
        clearCompletionQueue();
      }

      setCurrentUserId(userId);

      const queue = getCompletionQueue(userId);
      if (queue.length === 0) return;

      const seen = new Set<string>();
      for (const completion of queue) {
        if (seen.has(completion.idempotencyKey)) continue;
        seen.add(completion.idempotencyKey);
        const current = completion.lessonId === lessonId && completion.phaseNumber === phaseNumber;
        if (current && replayQueue === "others") continue;
        if (completion.userId !== userId) {
          dequeueCompletion(completion.idempotencyKey);
          continue;
        }

        if (completion.retryCount >= MAX_RETRY_COUNT) {
          console.warn(`Max retries exceeded for completion ${completion.idempotencyKey}`);
          dequeueCompletion(completion.idempotencyKey);
          continue;
        }

        try {
          const result = await completePhaseRequest({
            studentId: userId,
            lessonId: completion.lessonId,
            phaseNumber: completion.phaseNumber,
            timeSpent: completion.timeSpent,
            idempotencyKey: completion.idempotencyKey,
          });

          dequeueCompletion(completion.idempotencyKey);
          if (current) onSuccess?.(result);
        } catch (err) {
          if (err instanceof PhaseCompletionError && !err.transient) {
            dequeueCompletion(completion.idempotencyKey);
            continue;
          }
          console.error(`Failed to process queued completion ${completion.idempotencyKey}:`, err);

          const updatedQueue = getCompletionQueue().map((c) =>
            c.idempotencyKey === completion.idempotencyKey
              ? { ...c, retryCount: c.retryCount + 1 }
              : c,
          );
          saveCompletionQueue(updatedQueue);
        }
      }
    };

    processQueuedCompletions();
  }, [userId, disabled, replayQueue, lessonId, phaseNumber, onSuccess]);

  const completePhase = useCallback(async () => {
    if (disabled || inFlight.current) return;

    if (!userId) {
      const errorObj = new Error("User not authenticated");
      setError(errorObj);
      onError?.(errorObj);
      return;
    }

    inFlight.current = true;
    setIsCompleting(true);
    setError(null);

    try {
      if (startTimeRef.current === 0) {
        startTimeRef.current = Date.now();
      }
      const queued = getCompletionQueue(userId).find(
        (item) => item.lessonId === lessonId && item.phaseNumber === phaseNumber,
      );
      const timeSpent = queued?.timeSpent ?? Math.floor((Date.now() - startTimeRef.current) / 1000);
      idempotencyKeyRef.current ??= queued?.idempotencyKey ?? generateIdempotencyKey();
      const idempotencyKey = idempotencyKeyRef.current;

      let effectiveLessonId = lessonId;

      try {
        const result = await completePhaseRequest({
          studentId: userId,
          lessonId: effectiveLessonId,
          phaseNumber,
          timeSpent,
          idempotencyKey,
          linkedStandardId,
        });

        dequeueCompletion(idempotencyKey);
        idempotencyKeyRef.current = null;

        const response: CompletePhaseResponse = {
          success: result.success,
          nextPhaseUnlocked: result.nextPhaseUnlocked ?? true,
        };

        onSuccess?.(response);
      } catch (mutationError: unknown) {
        console.error("Failed to complete phase:", mutationError);

        const errorMessage = mutationError instanceof Error ? mutationError.message : "";
        const isLessonNotFound = errorMessage.includes("Lesson not found");

        if (isLessonNotFound) {
          const fallbackSlug = getLessonSlugFromPathname();
          if (fallbackSlug && fallbackSlug !== effectiveLessonId) {
            effectiveLessonId = fallbackSlug;
            try {
              const result = await completePhaseRequest({
                studentId: userId,
                lessonId: effectiveLessonId,
                phaseNumber,
                timeSpent,
                idempotencyKey,
                linkedStandardId,
              });

              dequeueCompletion(idempotencyKey);
              idempotencyKeyRef.current = null;

              const response: CompletePhaseResponse = {
                success: result.success,
                nextPhaseUnlocked: result.nextPhaseUnlocked ?? true,
              };

              onSuccess?.(response);
              return;
            } catch (retryError) {
              console.error("Retry with slug also failed:", retryError);
            }
          }
        }

        if (mutationError instanceof PhaseCompletionError && !mutationError.transient) {
          dequeueCompletion(idempotencyKey);
          throw mutationError;
        }

        const queuedCompletion: QueuedCompletion = {
          userId,
          lessonId: effectiveLessonId,
          phaseNumber,
          timeSpent,
          idempotencyKey,
          completedAt: new Date().toISOString(),
          retryCount: 0,
        };

        enqueueCompletion(queuedCompletion);
        throw mutationError;
      }
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error("Failed to complete phase");
      setError(errorObj);
      onError?.(errorObj);
    } finally {
      inFlight.current = false;
      setIsCompleting(false);
    }
  }, [lessonId, phaseNumber, userId, onSuccess, onError, disabled, linkedStandardId]);

  return {
    completePhase,
    isCompleting,
    error,
  };
}
