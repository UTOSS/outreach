import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 px-6 pt-24 text-center">
      <p className="u-label">404</p>
      <h1 className="u-heading">This page is not in the repo.</h1>
      <p className="max-w-md text-sm leading-7 text-[var(--utoss-muted)]">
        Everything at UTOSS lives on a single page now. Head back to the landing
        page and use the header to find what you need.
      </p>
      <Button asChild>
        <Link href="/#hero">Back to home</Link>
      </Button>
    </div>
  );
}
