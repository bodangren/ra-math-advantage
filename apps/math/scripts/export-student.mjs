#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Run with the operator's Convex login. Never print student data to the terminal.
export function writeStudentExport(args, run = execFileSync, write = writeFileSync) {
  const [deployment, studentId, destination] = args;
  if (
    args.length !== 3 ||
    !/^[a-z0-9][a-z0-9-]*$/.test(deployment) ||
    !studentId?.trim() ||
    !destination
  )
    throw new Error("Specify the deployment name, student ID and a new private file.");
  const raw = run(
    "npx",
    [
      "--no-install",
      "convex",
      "run",
      "studentData:exportStudent",
      JSON.stringify({ studentId }),
      "--deployment-name",
      deployment,
    ],
    {
      cwd: fileURLToPath(new URL("../", import.meta.url)),
      encoding: "utf8",
      maxBuffer: 32 * 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  const student = JSON.parse(raw);
  if (
    student?.profile?.studentId !== studentId ||
    student.profile.role !== "student" ||
    !student.records
  )
    throw new Error("The export does not match the requested student.");
  write(destination, JSON.stringify(student, null, 2) + "\n", { flag: "wx", mode: 0o600 });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    writeStudentExport(process.argv.slice(2));
  } catch {
    console.error(
      "Export failed. Use node scripts/export-student.mjs <deployment-name> <student-id> <new-file>. Check operator access and the file path.",
    );
    process.exitCode = 1;
  }
}
