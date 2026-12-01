"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { BlogPost } from "@/lib/blog";

const markdownComponents: Components = {
  h2: ({ children, ...props }) => (
    <h2
      className="mt-9 text-xl font-semibold tracking-[-0.02em] first:mt-0 md:text-2xl"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="mt-7 text-base font-semibold md:text-lg" {...props}>
      {children}
    </h3>
  ),
  p: ({ children, ...props }) => (
    <p
      className="mt-4 text-sm leading-7 text-[var(--utoss-muted)] md:text-[15px] md:leading-8"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-[var(--utoss-muted)] md:text-[15px]"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-[var(--utoss-muted)] md:text-[15px]"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="pl-1" {...props}>
      {children}
    </li>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="mt-6 border-l-2 border-[var(--utoss-border-strong)] pl-4 text-sm italic leading-7 text-[var(--utoss-muted)]"
      {...props}
    >
      {children}
    </blockquote>
  ),
  a: ({ children, ...props }) => (
    <a
      className="font-medium text-[var(--utoss-text)] underline underline-offset-4"
      {...props}
    >
      {children}
    </a>
  ),
  strong: ({ children, ...props }) => (
    <strong className="font-semibold text-[var(--utoss-text)]" {...props}>
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic" {...props}>
      {children}
    </em>
  ),
  code: ({ children, className, ...props }) => (
    <code
      className={`rounded bg-[var(--utoss-surface-2)] px-1.5 py-0.5 font-mono text-[0.85em] ${className ?? ""}`}
      {...props}
    >
      {children}
    </code>
  ),
  pre: ({ children, ...props }) => (
    <pre
      className="mt-5 overflow-x-auto rounded-xl border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)] p-4 font-mono text-xs leading-6 [&>code]:bg-transparent [&>code]:p-0"
      {...props}
    >
      {children}
    </pre>
  ),
  hr: (props) => (
    <hr className="my-8 border-[var(--utoss-border)]" {...props} />
  ),
};

export function BlogShowcase({ posts }: { posts: BlogPost[] }) {
  const [selected, setSelected] = useState<BlogPost | null>(null);

  return (
    <>
      <div className="border-t border-[var(--utoss-border)]">
        {posts.map((post, index) => (
          <button
            key={post.slug}
            type="button"
            onClick={() => setSelected(post)}
            aria-label={`Read post: ${post.title}`}
            className="group grid w-full gap-4 border-b border-[var(--utoss-border)] py-8 text-left transition-colors hover:bg-[var(--utoss-surface-2)] md:grid-cols-[96px_minmax(0,1fr)_160px] md:items-start md:gap-8 md:px-4"
          >
            <span className="u-label pt-1">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--utoss-muted)]">
                <span>{post.date}</span>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime} min read</span>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Badge key={tag}>{tag}</Badge>
                  ))}
                </div>
              </div>
              <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] md:text-2xl">
                {post.title}
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--utoss-muted)]">
                {post.summary}
              </p>
            </div>
            <span className="flex items-center gap-2 text-sm font-medium underline-offset-4 transition-all group-hover:underline md:justify-end md:pt-1">
              Read post
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </button>
        ))}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? selected.title : "Blog post"}
        className="max-w-3xl"
      >
        {selected ? (
          <article>
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--utoss-muted)]">
              <span>{selected.date}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.readingTime} min read</span>
              <div className="flex flex-wrap gap-2">
                {selected.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>

            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] md:text-4xl">
              {selected.title}
            </h2>
            <p className="mt-4 text-sm text-[var(--utoss-muted)]">
              By {selected.author}
            </p>

            <div className="mt-8 border-t border-[var(--utoss-border)] pt-8">
              <ReactMarkdown components={markdownComponents}>
                {selected.content}
              </ReactMarkdown>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--utoss-border)] pt-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--utoss-muted)]">
                University of Toronto Open Source Students
              </p>
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close article
              </Button>
            </div>
          </article>
        ) : null}
      </Modal>
    </>
  );
}
