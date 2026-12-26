"use client";
import {
  ConfirmInstruction,
  useInstructionConfirmation,
} from "@math-platform/app-shell/components";

export function PerpendicularBisectorExposureForm(props: {
  classId: string;
  studentId: string;
  submissionId: string;
}) {
  const { status, confirm } = useInstructionConfirmation(
    "/api/teacher/perpendicular-bisector-exposure",
  );
  if (status === "saved") return <ConfirmInstruction status="saved" />;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void confirm(props);
      }}
      className="space-y-3 mt-3"
    >
      <ConfirmInstruction status={status} />
    </form>
  );
}
