"use client";

import type { ToolExecution } from "../../lib/client/chat";

export function ToolExecutionTimeline({
  executions,
}: {
  executions: ToolExecution[];
}) {
  if (executions.length === 0) return null;

  return (
    <div
      className="mt-3 space-y-2"
      aria-label="Tool execution timeline"
      aria-live="polite"
    >
      {executions.map((execution) => (
        <div
          key={execution.key}
          className="rounded-[20px] border border-[#e7d8c9] bg-[#f5f2ec] px-3 py-3"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-black text-[#1f1f1f]">
              {execution.name.replaceAll("_", " ")}
            </p>
            <span
              className={`rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${
                execution.status === "completed"
                  ? "bg-[#dcefc0] text-[#2f7d4a]"
                  : execution.status === "failed"
                    ? "bg-[#fbc4da] text-[#1f1f1f]"
                    : "bg-[#fcefa1] text-[#1f1f1f]"
              }`}
            >
              {execution.status}
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-[#6b6b6b]">
            {execution.summary}
          </p>
        </div>
      ))}
    </div>
  );
}
