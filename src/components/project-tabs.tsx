"use client";

import { isValidElement, useEffect, useId, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import mermaid from "mermaid";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

import { Card } from "@/components/ui/card";
import type { Project } from "@/lib/projects";

const TABLE_VALIGN_TAGS = new Set([
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
]);
const VALID_VALIGNS = new Set(["top", "middle", "bottom", "baseline"]);

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

const rehypeTableValign = () => (tree: HastNode) => {
  const visitNode = (node: HastNode) => {
    if (
      node.type === "element" &&
      node.properties &&
      "vAlign" in node.properties
    ) {
      const rawValign = node.properties.vAlign;
      delete node.properties.vAlign;

      if (
        node.tagName &&
        TABLE_VALIGN_TAGS.has(node.tagName) &&
        typeof rawValign === "string"
      ) {
        const valign = rawValign.toLowerCase();
        if (VALID_VALIGNS.has(valign)) {
          const existingStyle =
            typeof node.properties.style === "string"
              ? node.properties.style.trim()
              : "";
          const prefix =
            existingStyle && !existingStyle.endsWith(";")
              ? `${existingStyle}; `
              : existingStyle
                ? `${existingStyle} `
                : "";
          node.properties.style = `${prefix}vertical-align: ${valign}`;
        }
      }
    }

    node.children?.forEach(visitNode);
  };

  visitNode(tree);
};

const remarkPlugins = [remarkGfm];
const rehypePlugins = [rehypeRaw, rehypeSanitize, rehypeTableValign];

const isAbsolute = (url: string) =>
  /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url);

const resolveUrl = (
  repo: string | undefined,
  url: string | undefined,
  kind: "blob" | "raw",
) => {
  if (!url || !repo || isAbsolute(url) || url.startsWith("#")) return url;

  const path = url.replace(/^\.?\//, "");
  return kind === "raw"
    ? `https://raw.githubusercontent.com/${repo}/HEAD/${path}`
    : `https://github.com/${repo}/blob/HEAD/${path}`;
};

function MermaidDiagram({ chart }: { chart: string }) {
  const generatedId = useId();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const id = `mermaid-${generatedId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    let cancelled = false;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "neutral",
    });
    mermaid
      .render(id, chart)
      .then(({ svg: renderedSvg }) => {
        if (!cancelled) setSvg(renderedSvg);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  if (failed) {
    return (
      <pre className="overflow-x-auto rounded-md bg-[var(--utoss-surface-2)] p-4 text-xs">
        <code>{chart}</code>
      </pre>
    );
  }

  if (!svg) {
    return <div className="min-h-12" aria-label="Rendering Mermaid diagram" />;
  }

  return (
    <div
      className="my-5 overflow-x-auto rounded-md border border-[var(--utoss-border)] bg-white p-4 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
      role="img"
      aria-label="Mermaid diagram from project README"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

const createMarkdownComponents = (repo?: string): Components => ({
  h1: ({ children, ...props }) => (
    <h2 className="text-lg font-semibold" {...props}>
      {children}
    </h2>
  ),
  h2: ({ children, ...props }) => (
    <h3 className="text-base font-semibold" {...props}>
      {children}
    </h3>
  ),
  h3: ({ children, ...props }) => (
    <h4 className="text-sm font-semibold text-[var(--utoss-text)]" {...props}>
      {children}
    </h4>
  ),
  p: ({ children, ...props }) => (
    <p className="text-sm leading-7 text-[var(--utoss-muted)]" {...props}>
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="list-disc space-y-1 pl-5 text-sm text-[var(--utoss-muted)]"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="list-decimal space-y-1 pl-5 text-sm text-[var(--utoss-muted)]"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="text-sm text-[var(--utoss-muted)]" {...props}>
      {children}
    </li>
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
  img: ({ src, alt, width, height }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolveUrl(repo, typeof src === "string" ? src : undefined, "raw")}
      alt={alt ?? ""}
      width={width}
      height={height}
      loading="lazy"
      className="inline-block max-w-full rounded-xl border border-[var(--utoss-border)]"
    />
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-[var(--utoss-border-strong)] pl-4 text-sm italic text-[var(--utoss-muted)]">
      {children}
    </blockquote>
  ),
  code: ({ className, children, ...props }) => {
    if (className?.split(" ").includes("language-mermaid")) {
      return <MermaidDiagram chart={String(children).replace(/\n$/, "")} />;
    }

    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
  pre: ({ children }) => {
    if (isValidElement(children) && children.type === MermaidDiagram) {
      return children;
    }

    return (
      <pre className="u-scrollbar overflow-x-auto rounded-xl border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)] p-4 text-xs leading-6">
        {children}
      </pre>
    );
  },
  table: ({ children }) => (
    <div className="u-scrollbar my-5 max-w-full overflow-x-auto rounded-lg border border-[var(--utoss-border)]">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm [&_tbody_tr:last-child_td]:border-b-0 [&_thead]:border-b [&_thead]:border-[var(--utoss-border-strong)]">
        {children}
      </table>
    </div>
  ),
  th: ({ children, style, colSpan, rowSpan, scope, headers, abbr }) => (
    <th
      colSpan={colSpan}
      rowSpan={rowSpan}
      scope={scope}
      headers={headers}
      abbr={abbr}
      className="border-b border-r border-[var(--utoss-border)] bg-[var(--utoss-surface-2)] px-3 py-2 text-left text-xs font-semibold text-[var(--utoss-text)] last:border-r-0"
      style={style}
    >
      {children}
    </th>
  ),
  td: ({ children, style, colSpan, rowSpan, headers }) => (
    <td
      colSpan={colSpan}
      rowSpan={rowSpan}
      headers={headers}
      className="border-b border-r border-[var(--utoss-border)] px-3 py-2 align-top text-sm tabular-nums text-[var(--utoss-muted)] last:border-r-0"
      style={style}
    >
      {children}
    </td>
  ),
  hr: () => <hr className="border-[var(--utoss-border)]" />,
});

export function ProjectTabs({ project }: { project: Project }) {
  const markdownComponents = createMarkdownComponents(project.repo);

  return (
    <Card className="p-5">
      <div className="space-y-4">
        <p className="u-label">Overview</p>
        {project.readmeSource === "missing" ? (
          <div className="rounded-xl border border-dashed border-[var(--utoss-border-strong)] p-5">
            <p className="text-sm font-medium">No README.md found</p>
            <p className="mt-2 text-sm leading-6 text-[var(--utoss-muted)]">
              We could not load a README for {project.name}.
            </p>
            {project.repo ? (
              <a
                href={`https://github.com/${project.repo}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex text-sm underline underline-offset-2"
              >
                Browse {project.repo} <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            <ReactMarkdown
              components={markdownComponents}
              remarkPlugins={remarkPlugins}
              rehypePlugins={rehypePlugins}
            >
              {project.readme}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </Card>
  );
}
