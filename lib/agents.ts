import {
  BrainCircuit,
  BriefcaseBusiness,
  Code2,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { AgentAccent, AgentId, DefenseAgent } from "@/types";

export const DEFENSE_AGENTS: DefenseAgent[] = [
  {
    id: "methodology",
    name: "Methodology Auditor",
    callsign: "AXIOM",
    role: "Research Design",
    description:
      "Interrogates baselines, validity, sample selection, and the logic between claims and evidence.",
    specialty: "Rigor & Validity",
    accent: "cyan",
    status: "standby",
  },
  {
    id: "innovation",
    name: "Novelty Analyst",
    callsign: "NOVA",
    role: "Innovation",
    description:
      "Pressure-tests the novelty claim against the state of the art and hunts for derivative thinking.",
    specialty: "Novelty & Impact",
    accent: "violet",
    status: "standby",
  },
  {
    id: "engineering",
    name: "Systems Architect",
    callsign: "FORGE",
    role: "Engineering",
    description:
      "Probes architecture choices, implementation debt, scalability limits, and failure modes.",
    specialty: "Feasibility & Scale",
    accent: "emerald",
    status: "standby",
  },
  {
    id: "security",
    name: "Security & Ethics",
    callsign: "SENTRY",
    role: "Trust",
    description:
      "Maps threat surfaces, data handling risk, misuse potential, and responsible AI constraints.",
    specialty: "Risk & Governance",
    accent: "magenta",
    status: "standby",
  },
  {
    id: "business",
    name: "Venture Strategist",
    callsign: "VECTOR",
    role: "Viability",
    description:
      "Challenges market pull, differentiation, adoption friction, and the path to real deployment.",
    specialty: "Market & Strategy",
    accent: "amber",
    status: "standby",
  },
];

export const AGENT_ICONS: Record<AgentId, LucideIcon> = {
  methodology: BrainCircuit,
  innovation: Sparkles,
  engineering: Code2,
  security: ShieldCheck,
  business: BriefcaseBusiness,
};

export const ACCENT_STYLES: Record<
  AgentAccent,
  {
    text: string;
    border: string;
    bg: string;
    dot: string;
    glow: string;
    hex: string;
  }
> = {
  cyan: {
    text: "text-cyan-300",
    border: "border-cyan-400/30",
    bg: "bg-cyan-400/[0.07]",
    dot: "bg-cyan-300",
    glow: "shadow-[0_0_20px_-4px_rgba(34,211,238,0.55)]",
    hex: "rgb(var(--accent-cyan))",
  },
  violet: {
    text: "text-violet-300",
    border: "border-violet-400/30",
    bg: "bg-violet-400/[0.07]",
    dot: "bg-violet-300",
    glow: "shadow-[0_0_20px_-4px_rgba(167,139,250,0.55)]",
    hex: "rgb(var(--accent-violet))",
  },
  emerald: {
    text: "text-emerald-300",
    border: "border-emerald-400/30",
    bg: "bg-emerald-400/[0.07]",
    dot: "bg-emerald-300",
    glow: "shadow-[0_0_20px_-4px_rgba(52,211,153,0.5)]",
    hex: "rgb(var(--accent-emerald))",
  },
  magenta: {
    text: "text-fuchsia-300",
    border: "border-fuchsia-400/30",
    bg: "bg-fuchsia-400/[0.07]",
    dot: "bg-fuchsia-300",
    glow: "shadow-[0_0_20px_-4px_rgba(232,121,249,0.5)]",
    hex: "rgb(var(--accent-fuchsia))",
  },
  amber: {
    text: "text-amber-300",
    border: "border-amber-400/30",
    bg: "bg-amber-400/[0.07]",
    dot: "bg-amber-300",
    glow: "shadow-[0_0_20px_-4px_rgba(251,191,36,0.45)]",
    hex: "rgb(var(--accent-amber))",
  },
};
