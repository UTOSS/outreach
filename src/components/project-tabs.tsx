"use client";

import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Project } from "@/lib/projects";

const isAbsolute = (url: string) =>
  /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url);

/**
 * GitHub markdown is full of relative links and images. Resolve them against
 * the project repo so they work inside the modal.
 */
const resolveUrl = (
  repo: string | undefined,
  url: string | undefined,
  kind: "blob" | "raw",
) => {
  if (!url || !repo) return url;
  if (isAbsolute(url) || url.startsWith("#")) return url;

  const path = url.replace(/^\.?\//, "");
  return kind === "raw"
    ? `https://raw.githubusercontent.com/${repo}/HEAD/${path}`
    : `https://github.com/${repo}/blob/HEAD/${path}`;
};

const createMarkdownComponents = (repo?: string): Components => ({
  h1: ({ children }) => <h2 className="text-lg font-semibold">{children}</h2>,
  h2: ({ children }) => <h3 className="text-base font-semibold">{children}</h3>,
  h3: ({ children }) => (
    <h4 className="text-sm font-semibold text-[var(--utoss-text)]">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-sm leading-7 text-[var(--utoss-muted)]">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--utoss-muted)]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--utoss-muted)]">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-sm text-[var(--utoss-muted)]">{children}</li>
  ),
  a: ({ children, href }) => (
    <a
      href={resolveUrl(repo, href, "blob")}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-[var(--utoss-border-strong)] underline-offset-2 transition-colors hover:text-[var(--utoss-text)]"
    >
      {children}
    </a>
  ),
  img: ({ src, alt }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolveUrl(repo, typeof src === "string" ? src : undefined, "raw")}
      alt={alt ?? ""}
      loading="lazy"
      className="max-w-full rounded-xl border border-[var(--utoss-border)]"
    />
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[var(--utoss-border-strong)] pl-4 text-sm italic text-[var(--utoss-muted)]">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="u-scrollbar overflow-x-auto rounded-xl border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)] p-4 text-xs leading-6">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="u-scrollbar overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-[var(--utoss-border-strong)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[var(--utoss-border)] px-3 py-2 text-sm text-[var(--utoss-muted)]">
      {children}
    </td>
  ),
  hr: () => <hr className="border-[var(--utoss-border)]" />,
});

export function ProjectTabs({ project }: { project: Project }) {
  const markdownComponents = createMarkdownComponents(project.repo);
  const repoLabel = project.repo ?? "this repository";

  return (
    <Tabs defaultValue="overview">
      <TabsList className="flex-wrap">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributing">Contributing</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <Card className="p-5">
          {project.readmeSource === "missing" ? (
            <MissingMarkdown
              fileName="README.md"
              repo={project.repo}
              hint={`We looked for a README.md at the root of ${repoLabel} but couldn't find one, so there's no project overview to show yet.`}
            />
          ) : (
            <div className="space-y-3">
              <ReactMarkdown components={markdownComponents}>
                {project.readme}
              </ReactMarkdown>
            </div>
          )}
        </Card>
      </TabsContent>

      <TabsContent value="contributing">
        <Card className="p-5">
          {project.contributingSource === "github" ||
          project.contributingSource === "local" ? (
            <div className="space-y-3">
              <ReactMarkdown components={markdownComponents}>
                {project.contributing}
              </ReactMarkdown>
            </div>
          ) : project.contributingSource === "missing" ? (
            <MissingMarkdown
              fileName="CONTRIBUTING.md"
              repo={project.repo}
              hint={`We looked for a CONTRIBUTING.md at the root, in .github/, and in docs/ of ${repoLabel} but couldn't find one, so there's no contributing guide to show yet.`}
            />
          ) : (
            <ol className="space-y-3 text-sm text-[var(--utoss-muted)]">
              <li>1. Fork the repository and clone locally.</li>
              <li>2. Run `bun install` and `bun dev` to start the project.</li>
              <li>3. Pick a scoped task and comment to claim it.</li>
              <li>4. Open a draft PR early for feedback.</li>
              <li>5. Request review from a maintainer.</li>
              <li>6. Celebrate your first UTOSS contribution.</li>
            </ol>
          )}
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function MissingMarkdown({
  fileName,
  repo,
  hint,
}: {
  fileName: string;
  repo?: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--utoss-border-strong)] p-5">
      <p className="text-sm font-medium">No {fileName} found</p>
      <p className="mt-2 text-sm leading-6 text-[var(--utoss-muted)]">{hint}</p>
      {repo ? (
        <a
          href={`https://github.com/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex text-sm underline decoration-[var(--utoss-border-strong)] underline-offset-2 transition-colors hover:text-[var(--utoss-text)]"
        >
          Browse {repo} <span aria-hidden="true">→</span>
        </a>
      ) : null}
    </div>
  );
}
