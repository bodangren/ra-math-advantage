"use client";
import { useState } from "react";

export function ClassCode({ code }: { code: string }) {
  const [message, setMessage] = useState("");
  async function copy() {
    setMessage("");
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Class code copied.");
    } catch {
      setMessage("Select the code and copy it.");
    }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <code className="select-all text-lg [overflow-wrap:anywhere]">{code}</code>
        <button type="button" className="btn-secondary min-h-11" onClick={copy}>
          Copy
        </button>
      </div>
      <p role="status">{message}</p>
    </div>
  );
}
