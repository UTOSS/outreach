# UTOSS Outreach

The public website for the **University of Toronto Open Source Students (UTOSS)**, maintained by the Outreach team.

The site is a single-page Next.js application with a fixed section header, a black-to-white scroll transition, project and leadership modals, and a schedule generated from the UTOSS Google Calendar.

## Stack

- [Next.js 16](https://nextjs.org/) App Router
- React 19 and TypeScript
- Tailwind CSS 4
- Radix UI primitives
- `react-markdown` for blog content
- `ical.js` for Google Calendar sync

## Getting started

> Commands run from `src/`, which is the Next.js app root.

```bash
cd src
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

`npm` also works:

```bash
cd src
npm install
npm run dev
```

Node.js 20+ or Bun is recommended.

## Scripts

Run these from `src/`:

| Command | Description |
| --- | --- |
| `bun dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run start` | Serve the production build |
| `bun run lint` | Run ESLint |

With npm, use `npm run dev`, `npm run build`, `npm run start`, and `npm run lint`.

## Project structure

```text
.
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── src
    ├── app                 # App Router entry, layout, global styles
    ├── components          # Page sections, modals, and UI primitives
    ├── content/blog        # Markdown blog posts
    ├── lib                 # Content, leadership, blog, and calendar data
    └── public              # Logos and static images
```

Only `/` is a page route. Legacy paths such as `/projects`, `/leadership`,
`/events`, and `/contact` redirect to the matching section in
`src/next.config.ts`.

## Updating content

### Projects

Each project is a Markdown file in `src/content/projects/`, named with its URL
slug (for example, `risc-v-cpu.md`). The file's frontmatter controls the project
card and metadata; the Markdown body is the fallback Overview content.

```md
---
name: RISC-V CPU
order: 1
description: An open source RISC-V core built by UTOSS.
tags: hardware, computer architecture, FPGA
languages: SystemVerilog
status: Active
difficulty: Intermediate
repo: UTOSS/risc-v
leads: Lead One, Lead Two
contributors: '*'
image:
  - /project-detail-1.png
  - /project-detail-2.png
cardImage: /project-card.png
techStack: FPGA, ASIC
---

Project overview in Markdown.
```

Supported frontmatter fields:

- `name` and `description` set the card's title and summary. `cardImage` sets
  the project-card image, while `image` sets the image shown in the project
  modal. Both fields accept one image or multiple images; when multiple are
  provided, one is chosen at random on each page load.
- Images can be a comma-separated value or a YAML list, and can use a path under
  `src/public/` (for example, `/project-card.png`) or an image URL.
- `order` controls card order (lower numbers appear first).
- `tags`, `languages`, `leads`, `contributors`, and `techStack` are
  comma-separated lists. `language` is also accepted as an alias for
  `languages`.
- `status` must be `Active`, `Looking for maintainers`, or `Maintenance`.
- `difficulty` must be `Beginner`, `Intermediate`, or `Advanced`.
- `repo` is an optional GitHub repository in `owner/name` format.

When `repo` is set, the site refreshes the repository's stars, forks, and last
push time, and uses its README and contributing guide in the project modal when
available. Without a repository README or contributing guide, local content
can be used as a fallback. To provide a local contributing guide, add
`<!-- contributing -->` to the Markdown body; content after it appears in the
Contributing tab.

Set `contributors: '*'` to load contributors from GitHub when a visitor opens
the contributors view (requires `repo`). Otherwise, list contributor names in
the frontmatter to display a curated list. The project loader and GitHub
fallback behavior are implemented in `src/lib/projects.ts`.

### Leadership

Leadership profiles live in `src/lib/leadership.ts`.

### Schedule

The Schedule section is generated from the public UTOSS Google Calendar ICS feed,
not embedded as an iframe.

- Calendar ID, feed URL, and timezone: `src/lib/calendar-config.ts`
- Sync, recurrence expansion, and event normalization: `src/lib/calendar.ts`
- Rendered schedule: `src/components/schedule-showcase.tsx`

The feed is expanded for the next 90 days and the page revalidates every three
minutes, so calendar changes appear without a redeploy. The calendar must remain
publicly readable for the feed to load.

### Blog

Blog posts are markdown files in `src/content/blog/` with frontmatter for
`title`, `date`, `author`, `tags`, and `summary`.

The blog UI and markdown loader are implemented, but the section is currently
hidden in `src/app/page.tsx` until the team is ready to publish posts. To enable
it, render `<BlogShowcase posts={getBlogPosts()} />` in a section and add the
desired navigation entry.

## Deployment

The project deploys cleanly to Vercel:

1. Import the repository in Vercel.
2. Set the project root directory to `src`.
3. Use the detected Next.js build settings.

If you prefer Bun on Vercel, follow the
[Bun Vercel guide](https://bun.com/docs/guides/deployment/vercel) and set the
Next.js scripts to run with `bun --bun next ...`.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the branch workflow, local checks,
and pull request guidance.

## License

Released under the [Apache License 2.0](./LICENSE).
