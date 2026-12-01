"use client";

import { isValidElement, useEffect, useId, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import mermaid from "mermaid";

import { Card } from "@/components/ui/card";
import type { Project } from "@/lib/mock";

const RISC_V_REPO_BLOB_URL = "https://github.com/UTOSS/risc-v/blob/main/";
const RISC_V_REPO_RAW_URL = "https://raw.githubusercontent.com/UTOSS/risc-v/main/";

const transformRiscVReadmeUrl = (url: string, key: string) => {
  if (/^(https?:|mailto:|#)/i.test(url)) return url;
  if (/^(data:|javascript:|vbscript:)/i.test(url)) return "";

  return new URL(
    url,
    key === "src" ? RISC_V_REPO_RAW_URL : RISC_V_REPO_BLOB_URL,
  ).href;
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

const markdownComponents: Components = {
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
  p: ({ children, ...props }) => (
    <p className="text-sm text-[var(--utoss-muted)]" {...props}>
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
  li: ({ children, ...props }) => (
    <li className="text-sm text-[var(--utoss-muted)]" {...props}>
      {children}
    </li>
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
      <pre className="overflow-x-auto rounded-md bg-[var(--utoss-surface-2)] p-4 text-xs">
        {children}
      </pre>
    );
  },
};

export function ProjectTabs({
  project,
  readme = project.readme,
}: {
  project: Project;
  readme?: string;
}) {
  return (
    <Card className="p-5">
      <div className="space-y-4">
        <p className="u-label">Overview</p>
        <ReactMarkdown
          components={markdownComponents}
          urlTransform={
            project.slug === "risc-v" ? transformRiscVReadmeUrl : undefined
          }
        >
          {readme}
        </ReactMarkdown>
      </div>
    </Card>
  );
}


