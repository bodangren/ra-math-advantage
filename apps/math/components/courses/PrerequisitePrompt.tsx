import Image from "next/image";
import { figures } from "@/curriculum/prerequisite-practice.json";

export function PrerequisitePrompt({ question }: { question: string }) {
  const [text, graph] = question.split(" @");
  return (
    <>
      <p>{text}</p>
      {graph && (
        <Image
          src={`/prerequisites/${graph}.svg`}
          alt={figures[graph as keyof typeof figures]}
          width={360}
          height={282}
          unoptimized
          className="mt-3 h-auto max-w-full rounded bg-white p-2"
        />
      )}
    </>
  );
}
