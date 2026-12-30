"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ViewTransition } from "react";
import { sheetName, type Project, type Sheet } from "@/content/projects";
import { asset } from "@/lib/asset";

export type FolderHover = "peek" | "lift" | "none";
export type FolderOpening = "fan" | "peek";
export type FolderLabel = "below" | "front" | "none";
export type FolderImage = "inside" | "none";

const MAX_SHEETS = 4;

/**
 * Skeuomorphic macOS folder: a back panel with a tab, the project's sheets tucked inside, and a front flap
 * hinged along its bottom edge. The contents stay hidden until the folder opens (progressive disclosure).
 * Once it is open, each photo is a link to the project page and morphs into it as a shared element.
 */
export function MacFolder({
  project, size = 220, open = false, onToggle, hover = "peek", opening = "fan", label = "below",
  index = true, image = "inside", click = "open", morph = true, tabbable = true,
}: {
  project: Project;
  size?: number;
  open?: boolean;
  onToggle?: () => void;
  hover?: FolderHover;
  opening?: FolderOpening;
  label?: FolderLabel;
  index?: boolean;
  image?: FolderImage;
  click?: "open" | "navigate";
  /** Give the open folder's photos shared-element names. Only one row per page should do this. */
  morph?: boolean;
  tabbable?: boolean;
}) {
  const router = useRouter();
  const sheets = pickSheets(project.sheets, image).slice(0, MAX_SHEETS);
  const mid = (sheets.length - 1) / 2;
  const href = `/work/${project.slug}/`;
  const no = String(project.index).padStart(2, "0");

  const flap = (
    <>
      {index && <span className="folder-meta">{no} · {project.category}</span>}
      {label === "front" && <span className="folder-label">{project.label}</span>}
    </>
  );

  return (
    // The whole column is the pointer target: hit-testing inside nested 3D transforms is unreliable, so a click
    // anywhere on a closed folder opens it (or navigates). The flap button and sheet links stay for keyboards.
    <div
      className="folder-wrap flex flex-col items-center"
      onClick={(e) => {
        if (open || (e.target as HTMLElement).closest("a")) return;
        if (click === "navigate") router.push(href, { transitionTypes: ["nav-forward"] });
        else onToggle?.();
      }}
    >
      <div
        className="folder"
        data-open={open}
        data-hover={hover}
        data-opening={opening}
        data-tone={project.tone}
        data-featured={project.featured ? "true" : "false"}
        style={{ "--folder-size": `${size}px` } as React.CSSProperties}
      >
        <div className="folder-back" aria-hidden />
        <div className="folder-sheets">
          {sheets.map(({ sheet, i }, k) => {
            const style = { "--k": k, "--mid": mid } as React.CSSProperties;
            const body = sheet.kind === "photo" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset(sheet.src)} alt="" width={sheet.w} height={sheet.h} loading="lazy" decoding="async" draggable={false} />
            ) : (
              <>
                <b>{sheet.title}</b>
                {sheet.lines.slice(0, 5).map((l) => <span key={l} className="block truncate">{l}</span>)}
              </>
            );
            const cls = `folder-sheet ${sheet.kind === "note" ? "note" : ""}`;
            if (!open) return <div key={k} className={cls} style={style} aria-hidden>{body}</div>;
            const inner = <div className="h-full w-full">{body}</div>;
            return (
              <Link
                key={k}
                href={href}
                transitionTypes={["nav-forward"]}
                className={cls}
                style={style}
                aria-label={`${project.title}: open ${sheet.kind === "photo" ? sheet.alt : sheet.title}`}
              >
                {morph && sheet.kind === "photo" ? (
                  <ViewTransition name={sheetName(project.slug, i)} share="morph" default="none">{inner}</ViewTransition>
                ) : inner}
              </Link>
            );
          })}
        </div>
        {click === "navigate" ? (
          <Link href={href} transitionTypes={["nav-forward"]} className="folder-front" tabIndex={tabbable ? 0 : -1} aria-label={`${project.title}: open project page`}>
            {flap}
          </Link>
        ) : (
          <button
            type="button"
            className="folder-front"
            tabIndex={tabbable ? 0 : -1}
            aria-expanded={open}
            aria-label={`${project.title}: ${open ? "close folder" : "open folder"}`}
            onClick={(e) => { e.stopPropagation(); onToggle?.(); }}
          >
            {flap}
          </button>
        )}
      </div>
      {label === "below" && (
        <p className="mt-4 max-w-[calc(var(--w,220px)*1.1)] text-center" style={{ "--w": `${size}px` } as React.CSSProperties}>
          <span className="block text-[13px] font-medium leading-tight tracking-[-0.01em]">{project.label}</span>
          {open && (
            <Link href={href} transitionTypes={["nav-forward"]} className="mt-1 inline-block font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
              Open project →
            </Link>
          )}
        </p>
      )}
    </div>
  );
}

/** Photos first (they are what people want to see), then notes; remember each sheet's index in the project. */
function pickSheets(all: Sheet[], image: FolderImage) {
  const withIdx = all.map((sheet, i) => ({ sheet, i }));
  const photos = image === "none" ? [] : withIdx.filter((s) => s.sheet.kind === "photo");
  const notes = withIdx.filter((s) => s.sheet.kind === "note");
  const picked = [...notes, ...photos]; // last in DOM = top of the stack; photos on top
  return picked.length ? picked.slice(-MAX_SHEETS) : withIdx.slice(0, 1);
}
