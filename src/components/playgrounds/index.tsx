import type { Project } from "@/content/projects";
import { BanditsPlay } from "./BanditsPlay";
import { Cassette } from "./Cassette";
import { GroverNoisePlay } from "./GroverNoisePlay";
import { InsolePlay } from "./InsolePlay";
import { IsingPlay } from "./IsingPlay";
import { JavaArcade } from "./JavaArcade";
import { KymoPlay } from "./KymoPlay";
import { SkidpadPlay } from "./SkidpadPlay";

/** The playground for a project, if it has one. */
export function Playground({ kind }: { kind: NonNullable<Project["playground"]> }) {
  switch (kind) {
    case "kymo": return <KymoPlay />;
    case "skidpad": return <SkidpadPlay />;
    case "grover-noise": return <GroverNoisePlay />;
    case "insole": return <InsolePlay />;
    case "ising": return <IsingPlay />;
    case "bandits": return <BanditsPlay />;
    case "cassette": return <Cassette />;
    case "java": return <JavaArcade />;
  }
}
