"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { pasteTextAction, removeDocAction } from "@/app/org/[slug]/(workspace)/learning/custom/actions";
import { BTN_SECONDARY } from "@/components/company/HiringParts";
import { FIELD, fmtSize } from "@/components/custom-course/Parts";

export interface DocItem { id: string; name: string; kind: string; chars: number }

export const ACCEPT = ".pdf,.docx,.pptx,.xlsx,.txt,.md,.csv,.json,.html,.htm";
const MAX_MB = 4;
const KIND_LABEL: Record<string, string> = { pdf: "PDF", docx: "Word", pptx: "PowerPoint", xlsx: "Excel", txt: "Text", md: "Markdown", csv: "CSV", json: "JSON", html: "HTML", htm: "HTML" };

/** Sends one file to the workspace's document route. */
export async function uploadDoc(slug: string, requestId: string | null, file: File): Promise<string | null> {
  if (file.size > MAX_MB * 1024 * 1024) return `${file.name}: files can be up to ${MAX_MB} MB.`;
  const form = new FormData();
  form.set("slug", slug);
  if (requestId) form.set("request_id", requestId);
  form.set("file", file);
  try {
    const res = await fetch("/api/custom-courses/docs", { method: "POST", body: form });
    const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    return body?.ok ? null : `${file.name}: ${body?.error ?? "couldn't be uploaded."}`;
  } catch {
    return `${file.name}: the upload didn't finish. Check your connection.`;
  }
}

/** A drop zone that hands its files to `onFiles`. */
export function DropZone({ onFiles, disabled, compact }: { onFiles: (files: File[]) => void; disabled?: boolean; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) onFiles([...e.dataTransfer.files]); }}
      className={clsx(
        "flex flex-col items-center justify-center rounded-lg border-2 border-dashed text-center transition-colors",
        compact ? "px-4 py-5" : "px-6 py-8",
        over ? "border-red-strong bg-red-strong/5" : "border-line/40 bg-paper/50",
        disabled && "opacity-60",
      )}
    >
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="text-muted">
        <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
      </svg>
      <p className="mt-2 text-sm">
        <button type="button" disabled={disabled} onClick={() => input.current?.click()} className="font-bold underline underline-offset-4 hover:text-red-deep">Choose files</button>
        <span className="text-muted"> or drop them here</span>
      </p>
      <p className="mt-1 text-xs text-muted">PDF, Word, PowerPoint, Excel, text, Markdown, CSV, JSON or HTML · up to {MAX_MB} MB each</p>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }}
      />
    </div>
  );
}

export function DocRow({ doc, onRemove, busy }: { doc: { name: string; kind: string; chars?: number; size?: number }; onRemove?: () => void; busy?: boolean }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-surface text-[0.6rem] font-extrabold uppercase tracking-wide text-ink">
        {(KIND_LABEL[doc.kind] ?? doc.kind).slice(0, 4)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{doc.name}</p>
        <p className="text-xs text-muted">
          {KIND_LABEL[doc.kind] ?? doc.kind}
          {doc.chars !== undefined && ` · ${fmtSize(doc.chars)} read`}
          {doc.size !== undefined && ` · ${(doc.size / 1024 / 1024).toFixed(1)} MB, read when saved`}
        </p>
      </div>
      {onRemove && (
        <button type="button" onClick={onRemove} disabled={busy} className="rounded px-2 py-1 text-xs font-bold text-muted hover:bg-paper hover:text-error disabled:opacity-50">
          Remove
        </button>
      )}
    </li>
  );
}

/** Pasted text, as a named document. */
export function PasteBox({ onAdd, busy }: { onAdd: (name: string, text: string) => Promise<boolean> | boolean; busy?: boolean }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="text-sm font-bold underline underline-offset-4 hover:text-red-deep">Paste text instead</button>;
  return (
    <div className="rounded-lg border border-line/30 bg-paper/40 p-4">
      <label className="mb-1.5 block text-sm font-semibold" htmlFor="paste-name">Name</label>
      <input id="paste-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Returns policy (from intranet)" className={FIELD} maxLength={200} />
      <label className="mb-1.5 mt-3 block text-sm font-semibold" htmlFor="paste-text">Text</label>
      <textarea id="paste-text" value={text} onChange={(e) => setText(e.target.value)} rows={7} className={FIELD} placeholder="Paste the text here" />
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={busy || text.trim().length < 20}
          onClick={async () => { if (await onAdd(name || "Pasted text", text)) { setName(""); setText(""); setOpen(false); } }}
          className={BTN_SECONDARY}
        >
          Add text
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-3 text-sm font-semibold text-muted hover:text-ink">Cancel</button>
      </div>
    </div>
  );
}

/** The documents of one course (or of the library), managed in place. */
export function DocManager({ slug, requestId, docs, editable, empty }: { slug: string; requestId: string | null; docs: DocItem[]; editable: boolean; empty?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  async function onFiles(files: File[]) {
    const errs: string[] = [];
    for (const [i, f] of files.entries()) {
      setUploading(`Reading ${f.name}${files.length > 1 ? ` (${i + 1} of ${files.length})` : ""}…`);
      const e = await uploadDoc(slug, requestId, f);
      if (e) errs.push(e);
    }
    setUploading(null);
    setErrors(errs);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {docs.length > 0 ? (
        <ul className="divide-y divide-line/20 overflow-hidden rounded-lg border border-line/30 bg-white">
          {docs.map((d) => (
            <DocRow
              key={d.id}
              doc={d}
              busy={pending}
              onRemove={editable ? () => start(async () => { const r = await removeDocAction(slug, d.id, requestId); if (!r.ok) setErrors([r.error]); router.refresh(); }) : undefined}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{empty ?? "No documents yet."}</p>
      )}
      {editable && (
        <>
          <DropZone onFiles={onFiles} disabled={!!uploading} compact={docs.length > 0} />
          {uploading && <p role="status" className="text-sm font-semibold">{uploading}</p>}
          <PasteBox
            busy={pending}
            onAdd={async (name, text) => {
              const r = await pasteTextAction(slug, requestId, name, text);
              if (!r.ok) { setErrors([r.error]); return false; }
              setErrors([]);
              router.refresh();
              return true;
            }}
          />
        </>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-md bg-error-tint px-3 py-2 text-sm font-semibold text-error">
          {errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      )}
    </div>
  );
}
