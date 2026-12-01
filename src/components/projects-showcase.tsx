"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { LanguagePill } from "@/components/language-pill";
import { ProjectTabs } from "@/components/project-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { projects, type Project } from "@/lib/mock";

const projectVisuals: Record<string, string> = {
  "risc-v-cpu":
    "bg-[radial-gradient(circle_at_top_left,rgba(88,166,255,0.6),transparent_48%),linear-gradient(135deg,#0f172a,#111827_52%,#1e3a8a)]",
  firefox:
    "bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.58),transparent_44%),linear-gradient(135deg,#1f2937,#0f172a_52%,#7c2d12)]",
  "fpga-devboard":
    "bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.55),transparent_46%),linear-gradient(135deg,#111827,#0b1220_52%,#134e4a)]",
};

const getProjectTags = (project: Project) =>
  Array.from(new Set([...project.tags, ...project.techStack]));

export function ProjectsShowcase() {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            onClick={() => setSelected(project)}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] text-left transition-colors hover:border-[var(--utoss-border-strong)]"
          >
            <div
              className={`relative flex aspect-[16/9] flex-col justify-between overflow-hidden border-b border-[var(--utoss-border)] p-6 ${
                projectVisuals[project.slug] ?? "bg-[var(--utoss-surface-2)]"
              }`}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.65),rgba(0,0,0,0.18))]"
              />
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/15"
              />
              <div
                aria-hidden="true"
                className="absolute -right-4 -top-4 h-32 w-32 rounded-full border border-white/15"
              />
              <div className="relative flex items-start justify-between gap-4">
                <span className="u-label u-label-inverse">
                  Project {String(index + 1).padStart(2, "0")}
                </span>
                <Badge className="border-white/25 bg-black/25 text-white">
                  {project.status}
                </Badge>
              </div>
              <div className="relative">
                <h3 className="text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
                  {project.name}
                </h3>
                <div className="mt-3">
                  <LanguagePill language={project.language} inverted />
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-6 p-6">
              <p className="text-sm leading-7 text-[var(--utoss-muted)]">
                {project.description}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {getProjectTags(project)
                    .slice(0, 4)
                    .map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                </div>
                <span className="flex items-center gap-2 text-sm font-medium transition-transform duration-300 group-hover:translate-x-1">
                  Open project <span aria-hidden="true">→</span>
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} details` : "Project details"}
        className="max-w-5xl"
      >
        {selected ? (
          <div className="space-y-8">
            {selected.imageSrc ? (
              <div className="relative aspect-[21/9] overflow-hidden rounded-2xl border border-[var(--utoss-border)]">
                <Image
                  src={selected.imageSrc}
                  alt={`${selected.name} team`}
                  fill
                  className="object-cover"
                  sizes="(min-width: 1024px) 900px, 100vw"
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.5),transparent_60%)]" />
              </div>
            ) : null}

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="u-label">Project</span>
                <Badge variant="accent">{selected.status}</Badge>
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
                {selected.name}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--utoss-muted)]">
                {selected.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[var(--utoss-muted)]">
                <LanguagePill language={selected.language} />
                <span>{selected.stars} stars</span>
                <span>{selected.forks} forks</span>
                <span>Updated {selected.lastUpdated}</span>
                <span>{selected.difficulty}</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {getProjectTags(selected).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>

            <ProjectTabs project={selected} />

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link
                  href="https://github.com/UTOSS"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on GitHub
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
