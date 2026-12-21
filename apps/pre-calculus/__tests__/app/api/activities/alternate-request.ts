import { expect, type Mock } from "vitest";

// Reuse the exact accepted envelope and compare the writer arguments.
export async function checkPracticeForms(
  post: (request: Request) => Promise<Response>,
  original: Request,
  mutation: Mock,
) {
  const [writer, input] = mutation.mock.calls[0]!;
  expect(input).not.toHaveProperty("alternate");

  for (const form of ["", "A", "b", "3", "B, B"]) {
    const request = original.clone();
    request.headers.set("X-Practice-Form", form);
    expect((await post(request)).status).toBe(400);
  }
  expect(mutation).toHaveBeenCalledTimes(1);

  original.headers.set("X-Practice-Form", "B");
  original.headers.set("Idempotency-Key", "alternate-submission-key");
  const response = await post(original);
  if (input.submissionData.mode === "guided_practice") {
    expect(response.status).toBe(400);
    expect(mutation).toHaveBeenCalledTimes(1);
  } else {
    expect(response.status).toBe(200);
    expect(mutation).toHaveBeenCalledTimes(2);
    expect(mutation.mock.calls[1]).toStrictEqual([
      writer,
      { ...input, idempotencyKey: "alternate-submission-key", alternate: true },
    ]);
  }
}
