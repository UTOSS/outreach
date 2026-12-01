# UTOSS Website

Single-page website for the University of Toronto Open Source Students (UTOSS).

## Setup

```bash
bun install
bun dev
```

Open http://localhost:3000

## Structure

The site is one scrollable landing page at `/`. The fixed header links to each
section, and the page flips from the black hero to a light content theme as you
scroll, following the UTOSS community site aesthetic.

- `app/page.tsx` composes the landing page sections: About, Projects, Community, Schedule, Join
- `app/layout.tsx` defines the fixed header, footer, fonts, and metadata
- `components/` contains section components and shared UI primitives
- `lib/projects.ts` loads projects from markdown files in `content/projects/`
- `app/api/projects/[slug]/contributors` serves the on-demand GitHub contributor list
- `lib/leadership.ts` contains leadership profiles
- `lib/blog.ts` loads blog posts from markdown files in `content/blog/`
- `lib/calendar.ts` syncs and expands the public Google Calendar feed for the schedule

Blog posts are written as markdown files with simple frontmatter (`title`, `date`, `author`, `tags`, `summary`). The blog modal renders the markdown body with full typography. The blog section is currently hidden in `app/page.tsx` until the team has posts ready to publish.

The Schedule section is generated from the public UTOSS Google Calendar ICS feed. Recurring events are expanded server-side for the next 90 days and the page revalidates hourly.

Project details, event details, and leadership profiles open in modals so the
one-page layout stays intact. Old multi-page URLs redirect to the matching
section in `next.config.ts`.

## Notes

- The schedule is synced from the public UTOSS Google Calendar ICS feed at build/revalidation time; project content and stats are synced from GitHub for projects with a `repo` field
- Built with Next.js App Router, TypeScript, Tailwind CSS, and Radix UI primitives
