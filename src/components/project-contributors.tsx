"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { ProjectContributor } from "@/lib/project-contributors";

type Status = "loading" | "ready" | "error";

export function ProjectContributors({
  open,
  onClose,
  slug,
  projectName,
  repo,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  projectName: string;
  repo?: string;
}) {
  const cache = useRef(new Map<string, ProjectContributor[]>());
  const [status, setStatus] = useState<Status>("loading");
  const [contributors, setContributors] = useState<ProjectContributor[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return;

    const cached = cache.current.get(slug);
    if (cached) {
      setContributors(cached);
      setStatus("ready");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    const load = async () => {
      try {
        const response = await fetch(`/api/projects/${slug}/contributors`);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);

        const data = (await response.json()) as {
          contributors?: ProjectContributor[];
        };
        if (cancelled) return;

        const list = Array.isArray(data.contributors) ? data.contributors : [];
        cache.current.set(slug, list);
        setContributors(list);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [open, slug, attempt]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${projectName} contributors`}
      className="max-w-2xl"
    >
      <div>
        <span className="u-label">Contributors</span>
        <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em]">
          Everyone who shipped {projectName}
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--utoss-muted)]">
          {status === "ready"
            ? `${contributors.length} ${
                contributors.length === 1 ? "person" : "people"
              } listed on ${repo ?? "GitHub"}.`
            : `Loaded live from ${repo ?? "GitHub"} when you opened this list.`}
        </p>
      </div>

      {status === "loading" ? (
        <ul
          className="mt-6 grid gap-2 sm:grid-cols-2"
          aria-busy="true"
          aria-live="polite"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <li
              key={index}
              className="flex items-center gap-3 rounded-xl border border-[var(--utoss-border)] p-3"
            >
              <span className="h-9 w-9 animate-pulse rounded-full bg-[var(--utoss-surface-2)]" />
              <span className="h-3 w-28 animate-pulse rounded-full bg-[var(--utoss-surface-2)]" />
            </li>
          ))}
          <span className="sr-only">Loading contributors…</span>
        </ul>
      ) : null}

      {status === "error" ? (
        <div className="mt-6 rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] p-5">
          <p className="text-sm leading-6 text-[var(--utoss-muted)]">
            GitHub didn&apos;t answer in time. This is usually temporary.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setStatus("loading");
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : null}

      {status === "ready" && contributors.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] p-5 text-sm text-[var(--utoss-muted)]">
          No contributors have been recorded for this repository yet.
        </p>
      ) : null}

      {status === "ready" && contributors.length > 0 ? (
        <ul className="u-scrollbar mt-6 grid max-h-[52svh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {contributors.map((contributor) => (
            <li key={contributor.login}>
              <a
                href={contributor.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-xl border border-[var(--utoss-border)] p-3 transition-colors hover:border-[var(--utoss-border-strong)]"
              >
                <Image
                  src={contributor.avatarUrl}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full bg-[var(--utoss-surface-2)]"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {contributor.login}
                </span>
                <span className="shrink-0 text-xs text-[var(--utoss-muted)]">
                  {contributor.contributions} commits
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </Modal>
  );
}
