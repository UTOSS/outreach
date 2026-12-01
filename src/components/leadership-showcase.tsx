"use client";

import Image from "next/image";
import { useState } from "react";

import { Modal } from "@/components/ui/modal";
import type { LeadershipProfile } from "@/lib/leadership";

type LeadershipShowcaseProps = {
  leadership: readonly LeadershipProfile[];
};

export function LeadershipShowcase({ leadership }: LeadershipShowcaseProps) {
  const [selected, setSelected] = useState<LeadershipProfile | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {leadership.map((leader) => (
          <button
            key={leader.id}
            type="button"
            onClick={() => setSelected(leader)}
            className="group overflow-hidden rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface)] text-left transition-colors hover:border-[var(--utoss-border-strong)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden border-b border-[var(--utoss-border)] bg-[var(--utoss-surface-2)]">
              {leader.imageSrc ? (
                <Image
                  src={leader.imageSrc}
                  alt={leader.name}
                  fill
                  className="u-photo object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[var(--utoss-surface-2)]">
                  <span className="text-3xl font-semibold tracking-[0.14em] text-[var(--utoss-muted)] sm:text-4xl">
                    {leader.initials}
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-start justify-between gap-3 p-3 sm:p-4">
              <div>
                <p className="text-xs font-semibold sm:text-sm">
                  {leader.name}
                </p>
                <p className="mt-1 text-[11px] text-[var(--utoss-muted)] sm:text-xs">
                  {leader.role}
                </p>
              </div>
              <span className="mt-0.5 text-xs text-[var(--utoss-muted)] transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
          </button>
        ))}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} profile` : "Profile"}
        className="max-w-2xl"
      >
        {selected ? (
          <div className="grid gap-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--utoss-border)] bg-[var(--utoss-surface-2)]">
              {selected.imageSrc ? (
                <Image
                  src={selected.imageSrc}
                  alt={selected.name}
                  fill
                  className="u-photo object-cover"
                  sizes="180px"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <span className="text-4xl font-semibold tracking-[0.14em] text-[var(--utoss-muted)]">
                    {selected.initials}
                  </span>
                </div>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {selected.name}
              </h2>
              <p className="mt-2 text-sm text-[var(--utoss-muted)]">
                {selected.role}
              </p>
              <p className="mt-6 text-sm leading-7 text-[var(--utoss-text)]">
                {selected.blurb}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
