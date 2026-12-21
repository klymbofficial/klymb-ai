"use client";

import { useEffect, useRef, useState } from "react";
import { BTN_SECONDARY } from "@/components/company/HiringParts";

// Keep practice work in this browser tab. The preview has no learner account.
export function Worksheet({ course, lesson, prompts, file, scope }: { course: string; scope: string; lesson: string; prompts: string[]; file: string }) {
  const key = `klymb.${course}.worksheet.${scope}.${lesson}`;
  const form = useRef<HTMLFormElement>(null);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      const values = JSON.parse(sessionStorage.getItem(key) ?? "{}");
      form.current?.querySelectorAll("textarea").forEach(field => {
        if (!field.value && typeof values[field.name] === "string") field.value = values[field.name];
      });
    } catch {
      // Ignore unreadable drafts. The next edit checks whether storage works.
    }
  }, [key]);

  function save() {
    if (!form.current) return;
    const entries = new FormData(form.current);
    try {
      sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(entries)));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }

  function download() {
    if (!form.current) return;
    const rows = Array.from(new FormData(form.current), ([prompt, value]) => `## ${prompt}\n\n${value}`);
    const title = lesson.startsWith("C.") ? "Project checklist" : "Lab";
    const body = [`# ${title} ${lesson}`, ...rows].join("\n\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([body], { type: "text/markdown;charset=utf-8" }));
    link.download = file;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <form ref={form} onChange={save} onSubmit={event => event.preventDefault()} className="mt-6">
      <h3 className="font-bold">Your worksheet</h3>
      <p role="status" className="mt-1 text-sm text-muted">
        {storageAvailable ? "Drafts stay in this tab until you close it. Download your notes to keep them." : "Browser storage is unavailable. Download your notes before leaving this page."}
      </p>
      <div className="my-4 grid gap-4">
        {prompts.map(prompt => (
          <label key={prompt} className="text-sm font-semibold">
            {prompt}
            <textarea
              name={prompt}
              rows={prompts.length === 1 ? 5 : 2}
              className="mt-1 block w-full rounded-md border border-line/60 bg-white p-3 text-base font-normal focus:outline-2 focus:outline-red-strong"
              placeholder={prompts.length === 1 ? "Record your work, results and observations here" : undefined}
            />
          </label>
        ))}
      </div>
      <button type="button" className={BTN_SECONDARY} onClick={download}>Download {file}</button>
    </form>
  );
}
