"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { ProjectContributor } from "@/lib/project-contributors";

type Status = "loading" | "ready" | "error";

const contributorCache = new Map<string, ProjectContributor[]>();

export function ProjectContributorAvatars({
  slug,
  projectName,
}: {
  slug: string;
  projectName: string;
}) {
  const [status, setStatus] = useState<Status>(() =>
    contributorCache.has(slug) ? "ready" : "loading",
  );
  const [contributors, setContributors] = useState<ProjectContributor[]>(
    () => contributorCache.get(slug) ?? [],
  );
  const requestId = useRef(0);

  useEffect(() => {
    if (contributorCache.has(slug)) return;

    const currentRequest = ++requestId.current;
    const controller = new AbortController();

    fetch(`/api/projects/${slug}/contributors`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        return response.json() as Promise<{
          contributors?: ProjectContributor[];
        }>;
      })
      .then((data) => {
        if (requestId.current !== currentRequest) return;
        const list = Array.isArray(data.contributors) ? data.contributors : [];
        contributorCache.set(slug, list);
        setContributors(list);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (
          requestId.current !== currentRequest ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }
        setStatus("error");
      });

    return () => controller.abort();
  }, [slug]);

  if (status === "error") {
    return (
      <p className="text-xs text-[var(--utoss-muted)]">
        Contributors are temporarily unavailable.
      </p>
    );
  }

  if (status === "ready" && contributors.length === 0) return null;

  return (
    <div
      aria-label={`${projectName} contributors`}
      aria-busy={status === "loading"}
      className="flex flex-wrap items-center gap-2"
    >
      {status === "loading"
        ? Array.from({ length: 6 }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="h-9 w-9 animate-pulse rounded-full bg-[var(--utoss-surface-2)]"
            />
          ))
        : contributors.map((contributor) => (
            <a
              key={contributor.login}
              href={contributor.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={contributor.login}
              title={contributor.login}
              className="rounded-full transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--utoss-border-strong)]"
            >
              <Image
                src={contributor.avatarUrl}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 rounded-full border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)]"
              />
            </a>
          ))}
    </div>
  );
}