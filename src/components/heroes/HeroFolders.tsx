"use client";

import { projects } from "@/content/projects";
import { FolderRow } from "../folders/FolderRow";
import { HeroButton, HeroEyebrow, HeroLede, HeroTitle } from "./HeroCopy";

/**
 * Concept 1, "Folder stream": the work itself is the hero. Every project drifts past as a folder on an
 * endless diagonal; grab and throw the row, or open a folder to see what is inside.
 */
export function HeroFolders() {
  return (
    <div className="relative min-h-[100svh] overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-[10%] h-[60vw] w-[60vw] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)] blur-3xl" />
      <div className="relative z-10 mx-auto grid max-w-[84rem] gap-8 px-5 pt-28 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end md:px-10 md:pt-32">
        <div className="space-y-6">
          <HeroEyebrow />
          <HeroTitle className="!text-[clamp(3rem,8.6vw,8.4rem)]" />
        </div>
        <div className="space-y-6 md:pb-4">
          <HeroLede />
          <HeroButton label="See all work" />
        </div>
      </div>
      <FolderRow
        items={projects}
        movement="drift"
        size={190}
        height={430}
        gap={22}
        angle={-14}
        morph={false}
        click="navigate"
        hover="peek"
        label="below"
        showControls={false}
        className="-mt-4 md:-mt-10"
        ariaLabel="Project folders (drag to browse)"
      />
    </div>
  );
}
