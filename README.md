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

Each project is one markdown file in `src/content/projects/`. The filename is the
slug used in URLs and visuals; the frontmatter drives the card and modal, and the
body is the project overview rendered in the modal.

```markdown
---
name: firefox
description: One-sentence summary shown on the project card.
tags: Software, Browser, Beginner-friendly
languages: JavaScript, Rust, C++, Python
status: Active
difficulty: Beginner
order: 2
stars: 84
forks: 16
activityScore: 91
updatedAt: 2026-03-11
leads: Edwyn Zhou, Diego Ciudad Real Escalante
contributors: edwyn-zhou, diego-ciudad-real-escalante
techStack: JavaScript, Selenium, PyTest
image: /firefox.jpg
repo: mozilla-firefox/firefox
---

# Firefox

Markdown overview goes here.
```

To add a project, copy an existing file, rename it to the new slug, and edit the
frontmatter and body. `src/lib/projects.ts` discovers files automatically and
sorts them by `order`; no code changes are needed.

`status` accepts `Active`, `Looking for maintainers`, or `Maintenance`;
`difficulty` accepts `Beginner`, `Intermediate`, or `Advanced`. List fields are
comma-separated, so `languages: JavaScript, Rust, C++` renders one pill per
language. `leads` lists the project leads by name and renders under the project
overview in the modal.

When `repo` is set (`owner/name`), stars, forks, and the "updated" label are
refreshed from the GitHub API at build/revalidation time, falling back to the
frontmatter values if the request fails. Set `GITHUB_TOKEN` to raise the API
rate limit.

`repo` also drives the modal tabs:

- **Overview** renders the repo's `README.md`. If the repo has none, the local
  markdown body is used; if that is empty too, the tab says so and links to the
  repository. The local body is also what you get when there is no `repo` or the
  repo can't be resolved (typo, private, network error).
- **Contributing** renders `CONTRIBUTING.md` when present (checked at the root,
  `.github/`, and `docs/`). If the repo has none, a local guide from the project
  file is used; failing that, the tab explains that no guide was found and links
  to the repository. Projects without a `repo` use the local guide or the
  built-in checklist.

#### Local contributing guide

To write a guide without adding a second file, split the project body with
`<!-- contributing -->`:

```markdown
# RISC-V CPU

Overview content shown in the Overview tab.

<!-- contributing -->

## How to contribute

Custom steps for this project.
```

Everything after the marker fills the Contributing tab. It beats the
"no CONTRIBUTING.md found" notice, but a `CONTRIBUTING.md` in the repo still
takes precedence. A project without the marker behaves exactly as before.

Content is read from `raw.githubusercontent.com` and cached for an hour, so
updates ship without a redeploy.

#### Contributors

`contributors` is a comma-separated list of names rendered in the project modal.
To show the real contributor list from GitHub instead, set `contributors: *` and
make sure the project also has a `repo`.

Nothing is fetched at build time or on page load: the modal shows a
"View contributors" button, and the list is requested from
`/api/projects/<slug>/contributors` only after a visitor opens it. The response
is cached for an hour and GitHub bots are filtered out.

This is opt-in per project on purpose — Firefox keeps its curated list because
its upstream repository has thousands of contributors. Projects without `*` never
hit the endpoint.

### Leadership

Leadership profiles live in `src/lib/leadership.ts`.

### Schedule

The Schedule section is generated from the public UTOSS Google Calendar ICS feed,
not embedded as an iframe.

- Calendar ID, feed URL, and timezone: `src/lib/calendar-config.ts`
- Sync, recurrence expansion, and event normalization: `src/lib/calendar.ts`
- Rendered schedule: `src/components/schedule-showcase.tsx`

The feed is expanded for the next 90 days and the page revalidates hourly, so
calendar changes appear without a redeploy. The calendar must remain publicly
readable for the feed to load.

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
