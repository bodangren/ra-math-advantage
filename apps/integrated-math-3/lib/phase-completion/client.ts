import type {
  CompletePhaseRequest,
  CompletePhaseResponse,
  SkipPhaseRequest,
  SkipPhaseResponse,
} from "@/types/api";

export class PhaseCompletionError extends Error {
  status?: number;
  details?: unknown;
  transient: boolean;

  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message);
    this.name = "PhaseCompletionError";
    this.status = options?.status;
    this.details = options?.details;
    this.transient = isTransientStatus(options?.status);
  }
}

/** Checks whether an HTTP status code indicates a transient (retryable) error. */
function isTransientStatus(status?: number): boolean {
  if (!status) return true;
  if (status >= 500 && status < 600) return true;
  if (status === 408 || status === 429) return true;
  return false;
}

/** Extracts an error message string from an unknown payload, falling back to a default. */
function extractMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (typeof record.error === "string" && record.error.length > 0) {
      return record.error;
    }
  }

  return fallback;
}

function confirmedSave(payload: unknown): payload is { success: true } {
  return (
    typeof payload === "object" &&
    payload !== null &&
    "success" in payload &&
    payload.success === true
  );
}

/**
 * Sends a phase-completion request to the API and returns the response.
 * @throws {PhaseCompletionError} Thrown when the operation fails.
 */
export async function completePhaseRequest(
  payload: CompletePhaseRequest,
): Promise<CompletePhaseResponse> {
  const response = await fetch("/api/phases/complete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    keepalive: true,
  });

  let responsePayload: unknown = null;
  try {
    responsePayload = await response.json();
  } catch {
    responsePayload = null;
  }

  if (!response.ok) {
    throw new PhaseCompletionError(
      extractMessage(responsePayload, `HTTP error! status: ${response.status}`),
      { status: response.status, details: responsePayload },
    );
  }

  if (!confirmedSave(responsePayload)) {
    throw new PhaseCompletionError("We could not confirm the save. Try again.");
  }
  return responsePayload;
}

export class PhaseSkipError extends Error {
  status?: number;
  details?: unknown;
  transient: boolean;

  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message);
    this.name = "PhaseSkipError";
    this.status = options?.status;
    this.details = options?.details;
    this.transient = isTransientStatus(options?.status);
  }
}

/**
 * Sends a phase-skip request to the API and returns the response.
 * @throws {PhaseSkipError} Thrown when the operation fails.
 */
export async function skipPhaseRequest(payload: SkipPhaseRequest): Promise<SkipPhaseResponse> {
  const response = await fetch("/api/phases/skip", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    keepalive: true,
  });

  let responsePayload: unknown = null;
  try {
    responsePayload = await response.json();
  } catch {
    responsePayload = null;
  }

  if (!response.ok) {
    throw new PhaseSkipError(
      extractMessage(responsePayload, `HTTP error! status: ${response.status}`),
      { status: response.status, details: responsePayload },
    );
  }

  if (!confirmedSave(responsePayload)) {
    throw new PhaseSkipError("We could not confirm the save. Try again.");
  }
  return responsePayload;
}
