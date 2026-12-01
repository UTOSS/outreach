"use client";

import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Project } from "@/lib/mock";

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
};

export function ProjectTabs({ project }: { project: Project }) {
  return (
    <Tabs defaultValue="overview">
      <TabsList className="flex-wrap">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="contributing">Contributing</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <Card className="p-5">
          <div className="space-y-3">
            <ReactMarkdown components={markdownComponents}>{project.readme}</ReactMarkdown>
          </div>
        </Card>
      </TabsContent>

      <TabsContent value="contributing">
        <Card className="p-4">
          <ol className="space-y-3 text-sm text-[var(--utoss-muted)]">
            <li>1. Fork the repository and clone locally.</li>
            <li>2. Run `bun install` and `bun dev` to start the project.</li>
            <li>3. Pick a scoped task and comment to claim it.</li>
            <li>4. Open a draft PR early for feedback.</li>
            <li>5. Request review from a maintainer.</li>
            <li>6. Celebrate your first UTOSS contribution.</li>
          </ol>
        </Card>
      </TabsContent>
    </Tabs>
  );
}


