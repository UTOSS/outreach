"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { ProjectContributorAvatars } from "@/components/project-contributors";
import { ProjectTabs } from "@/components/project-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  curatedContributors,
  usesGitHubContributors,
} from "@/lib/project-contributors";
import type { Project } from "@/lib/projects";

const projectVisuals: Record<string, string> = {
  "risc-v-cpu":
    "bg-[radial-gradient(circle_at_top_left,rgba(88,166,255,0.6),transparent_48%),linear-gradient(135deg,#0f172a,#111827_52%,#1e3a8a)]",
  firefox:
    "bg-[radial-gradient(circle_at_top,rgba(249,115,22,0.58),transparent_44%),linear-gradient(135deg,#1f2937,#0f172a_52%,#7c2d12)]",
  devboards:
    "bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.55),transparent_46%),linear-gradient(135deg,#111827,#0b1220_52%,#134e4a)]",
  STARfox:
    "bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.45),transparent_48%),linear-gradient(135deg,#172033,#111827_52%,#164e63)]",
};

const projectCardImages: Record<
  string,
  { src: string; alt: string; kind: "diagram" | "ascii" }
> = {
  "risc-v-cpu": {
    src: "https://raw.githubusercontent.com/UTOSS/risc-v/main/docs/diagrams/block/top.svg",
    alt: "RISC-V pipeline block diagram",
    kind: "diagram",
  },
  firefox: {
    src: "/firefox-ascii.svg",
    alt: "ASCII art background for Firefox",
    kind: "ascii",
  },
  devboards: {
    src: "/devboards-ascii.svg",
    alt: "ASCII art background for devboards",
    kind: "ascii",
  },
  STARfox: {
    src: "/starfox-ascii.svg",
    alt: "ASCII art background for STARfox",
    kind: "ascii",
  },
};

const projectGithubUrls: Record<string, string> = {
  "risc-v-cpu": "https://github.com/UTOSS/risc-v",
  devboards: "https://github.com/UTOSS/Devboards_PCB_2026",
};

const getProjectTags = (project: Project) =>
  Array.from(new Set([...project.tags, ...project.techStack]));

export function ProjectsShowcase({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<Project | null>(null);

  const curated = selected ? curatedContributors(selected.contributors) : [];
  const contributorsFromGitHub = selected
    ? usesGitHubContributors(selected.contributors)
    : false;

  const openProject = (project: Project) => setSelected(project);

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const cardImage = projectCardImages[project.slug];
          const cardBackground = cardImage?.kind === "diagram"
            ? "bg-black"
            : projectVisuals[project.slug] ?? "bg-[var(--utoss-surface-2)]";

          return (
            <article
              key={project.id}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] transition-colors hover:border-[var(--utoss-border-strong)]"
            >
              <button
                type="button"
                onClick={() => openProject(project)}
                className="flex flex-1 flex-col text-left"
              >
                <div
                  className={`relative flex aspect-[16/9] w-full flex-col justify-end overflow-hidden border-b border-[var(--utoss-border)] p-6 ${cardBackground}`}
                >
                  {cardImage?.kind === "diagram" ? (
                    <Image
                      src={cardImage.src}
                      alt={cardImage.alt}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
                      className="object-contain p-6 saturate-50 opacity-80 sm:p-8"
                    />
                  ) : cardImage?.kind === "ascii" ? (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-cover bg-center opacity-80 mix-blend-screen"
                      style={{ backgroundImage: `url("${cardImage.src}")` }}
                    />
                  ) : (
                    <>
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
                    </>
                  )}
                  <div className="relative">
                    <h3 className="text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">
                      {project.name}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-6 p-6">
                  <p className="text-sm leading-7 text-[var(--utoss-muted)]">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                </div>
              </button>

              <div className="flex items-center justify-between px-6 pb-5">
                {project.repo ? (
                  <Link
                    href={
                      projectGithubUrls[project.slug] ??
                      `https://github.com/${project.repo}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${project.name} on GitHub`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-opacity hover:opacity-70"
                  >
                    <Image
                      src="/GitHub_Invertocat_White_Clearspace.svg"
                      alt=""
                      width={24}
                      height={24}
                      className="u-mark h-6 w-6"
                    />
                  </Link>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => openProject(project)}
                  className="flex items-center gap-2 text-sm font-medium transition-transform duration-300 group-hover:translate-x-1"
                >
                  Open project <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          );
        })}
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
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
                {selected.name}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--utoss-muted)]">
                {selected.description}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {getProjectTags(selected).map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
              {selected.leads.length > 0 ? (
                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-[var(--utoss-border)] pt-5">
                  <span className="u-label">
                    {selected.leads.length === 1 ? "Lead" : "Leads"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selected.leads.map((lead) => (
                      <Badge
                        key={lead}
                        variant="accent"
                        className="normal-case tracking-normal"
                      >
                        {lead}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <ProjectTabs project={selected} />

            {contributorsFromGitHub ? (
              <ProjectContributorAvatars
                key={selected.slug}
                slug={selected.slug}
                projectName={selected.name}
              />
            ) : curated.length > 0 ? (
              <div>
                <span className="u-label">Contributors</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {curated.map((name) => (
                    <Badge key={name} className="normal-case tracking-normal">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link
                  href={
                    projectGithubUrls[selected.slug] ??
                    `https://github.com/${selected.repo ?? "UTOSS"}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${selected.name} on GitHub`}
                >
                  <Image
                    src="/GitHub_Invertocat_White_Clearspace.svg"
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 brightness-0 invert"
                  />
                  <span>View on GitHub</span>
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
