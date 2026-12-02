import fs from "node:fs";
import path from "node:path";

import type { ProjectContributor } from "@/lib/project-contributors";

export type { ProjectContributor };

export type ProjectStatus =
  | "Active"
  | "Looking for maintainers"
  | "Maintenance";
export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type Project = {
  id: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  languages: string[];
  stars: number;
  forks: number;
  contributors: string[];
  leads: string[];
  status: ProjectStatus;
  difficulty: Difficulty;
  activityScore: number;
  lastUpdated: string;
  updatedAt: string;
  readme: string;
  /** Where the Overview tab content came from. */
  readmeSource: "github" | "local" | "missing";
  /** Resolved CONTRIBUTING.md body from GitHub; empty when unavailable. */
  contributing: string;
  /** Where the Contributing tab content came from. */
  contributingSource: "github" | "local" | "fallback" | "missing";
  imageSrcs: string[];
  cardImageSrcs: string[];
  techStack: string[];
  /** Optional "owner/name" GitHub repo used to refresh content and stats. */
  repo?: string;
};

type Frontmatter = Record<string, string>;

const statuses: ProjectStatus[] = [
  "Active",
  "Looking for maintainers",
  "Maintenance",
];
const difficulties: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

const stripQuotes = (value: string) =>
  value.trim().replace(/^["']|["']$/g, "").trim();

const parseFrontmatter = (source: string) => {
  const normalized = source.replace(/\r\n/g, "\n").trim();
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);

  if (!match) {
    return { data: {} as Frontmatter, content: normalized };
  }

  const data: Frontmatter = {};
  let activeImageListKey: "image" | "cardImage" | null = null;

  for (const line of match[1].split("\n")) {
    const listItem = /^\s+-\s+(.+)$/.exec(line);
    if (listItem && activeImageListKey) {
      const item = stripQuotes(listItem[1]);
      data[activeImageListKey] = [data[activeImageListKey], item]
        .filter(Boolean)
        .join(", ");
      continue;
    }

    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    const value = stripQuotes(line.slice(separator + 1));

    if (key) {
      data[key] = value;
      activeImageListKey =
        (key === "image" || key === "cardImage") && !value ? key : null;
    }
  }

  return { data, content: match[2].trim() };
};

const splitList = (value: string | undefined) =>
  value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const splitImages = (value: string | undefined) =>
  value
    ? value
        .replace(/^\[/, "")
        .replace(/\]$/, "")
        .split(",")
        .map(stripQuotes)
        .filter(Boolean)
    : [];

const toNumber = (value: string | undefined, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toLanguages = (data: Frontmatter) =>
  splitList(data.languages).length
    ? splitList(data.languages)
    : splitList(data.language).length
      ? splitList(data.language)
      : ["Markdown"];

const toStatus = (value: string | undefined): ProjectStatus =>
  statuses.find((status) => status === value) ?? "Active";

const toDifficulty = (value: string | undefined): Difficulty =>
  difficulties.find((difficulty) => difficulty === value) ?? "Intermediate";

const formatRelativeTime = (isoDate: string) => {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "recently";

  const days = Math.floor((Date.now() - timestamp) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  if (days < 365) return `${Math.floor(days / 30)} months ago`;
  return `${Math.floor(days / 365)} years ago`;
};

const getProjectDirectory = () => {
  const localDirectory = path.join(process.cwd(), "content", "projects");
  if (fs.existsSync(localDirectory)) return localDirectory;

  return path.join(process.cwd(), "src", "content", "projects");
};

type GitHubRepo = {
  stargazers_count?: number;
  forks_count?: number;
  pushed_at?: string;
};

type GitHubContributor = {
  login?: string;
  avatar_url?: string;
  html_url?: string;
  contributions?: number;
  type?: string;
};

const githubHeaders = () => ({
  Accept: "application/vnd.github+json",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
});

async function fetchGitHubRepo(repo: string): Promise<GitHubRepo | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: githubHeaders(),
      next: { revalidate: 3600 },
    });

    if (!response.ok) return null;
    return (await response.json()) as GitHubRepo;
  } catch {
    return null;
  }
}

const isBot = (contributor: GitHubContributor) =>
  contributor.type === "Bot" ||
  (contributor.login?.endsWith("[bot]") ?? false);

const README_FILES = ["README.md", "readme.md", "README.markdown"];

/**
 * Optional divider inside a project's markdown body. Everything after it is the
 * local Contributing tab, so one file can hold both the overview and a custom
 * contributing guide.
 */
const LOCAL_CONTRIBUTING_MARKER = "<!-- contributing -->";

const CONTRIBUTING_FILES = [
  "CONTRIBUTING.md",
  "CONTRIBUTING.markdown",
  ".github/CONTRIBUTING.md",
  "docs/CONTRIBUTING.md",
];

type MarkdownLookup =
  | { status: "found"; markdown: string }
  | { status: "missing" }
  | { status: "error" };

/**
 * Reads a markdown file from a public repo through raw.githubusercontent.com,
 * which is CDN-backed and not subject to the REST API rate limit. Reports
 * "missing" only when every candidate path 404s, so callers can tell an absent
 * file apart from a failed request.
 */
async function fetchRepoMarkdown(
  repo: string,
  candidates: string[],
): Promise<MarkdownLookup> {
  let failed = false;

  for (const file of candidates) {
    try {
      const response = await fetch(
        `https://raw.githubusercontent.com/${repo}/HEAD/${file}`,
        { next: { revalidate: 3600 } },
      );

      if (response.status === 404) continue;

      if (!response.ok) {
        failed = true;
        continue;
      }

      const markdown = (await response.text()).trim();
      if (markdown) return { status: "found", markdown };

      failed = true;
    } catch {
      return { status: "error" };
    }
  }

  return failed ? { status: "error" } : { status: "missing" };
}

/**
 * Loads the contributor list for a repo. Projects opt in with `contributors: *`
 * in frontmatter; the list is only requested when a visitor opens the
 * contributors modal, never during the page build.
 */
export async function fetchRepoContributors(
  repo: string,
): Promise<ProjectContributor[] | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${repo}/contributors?per_page=100`,
      {
        headers: githubHeaders(),
        next: { revalidate: 3600 },
      },
    );

    if (!response.ok) return null;

    const data = (await response.json()) as GitHubContributor[];
    if (!Array.isArray(data)) return null;

    return data
      .filter(
        (contributor): contributor is GitHubContributor & { login: string } =>
          Boolean(contributor.login) && !isBot(contributor),
      )
      .map((contributor) => ({
        login: contributor.login,
        avatarUrl:
          contributor.avatar_url ??
          `https://github.com/${contributor.login}.png?size=80`,
        contributions: contributor.contributions ?? 0,
        profileUrl:
          contributor.html_url ?? `https://github.com/${contributor.login}`,
      }));
  } catch {
    return null;
  }
}

const readProject = (file: string): { project: Project; order: number } => {
  const slug = file.replace(/\.md$/, "");
  const source = fs.readFileSync(
    path.join(getProjectDirectory(), file),
    "utf8",
  );
  const { data, content } = parseFrontmatter(source);
  const updatedAt = data.updatedAt ?? "";
  const [overview, contributing = ""] = content.split(LOCAL_CONTRIBUTING_MARKER);
  const localContributing = contributing.trim();

  return {
    order: toNumber(data.order, 999),
    project: {
      id: slug,
      slug,
      name: data.name ?? slug,
      description: data.description ?? "",
      tags: splitList(data.tags),
      languages: toLanguages(data),
      stars: toNumber(data.stars),
      forks: toNumber(data.forks),
      contributors: splitList(data.contributors),
      leads: splitList(data.leads),
      status: toStatus(data.status),
      difficulty: toDifficulty(data.difficulty),
      activityScore: toNumber(data.activityScore),
      lastUpdated: data.lastUpdated ?? formatRelativeTime(updatedAt),
      updatedAt,
      readme: overview.trim(),
      readmeSource: "local",
      contributing: localContributing,
      contributingSource: localContributing ? "local" : "fallback",
      imageSrcs: splitImages(data.image),
      cardImageSrcs: splitImages(data.cardImage),
      techStack: splitList(data.techStack),
      repo: data.repo,
    },
  };
};

const resolveReadme = (
  lookup: MarkdownLookup,
  local: string,
  repoReachable: boolean,
) => {
  if (lookup.status === "found") {
    return { readme: lookup.markdown, readmeSource: "github" as const };
  }
  // A hand-written local overview fills in when the repo has no README.
  if (local) {
    return { readme: local, readmeSource: "local" as const };
  }
  // Only claim the README is absent when the repo itself resolved and there is
  // nothing local to show. An unreachable repo falls back to the (empty) body.
  if (lookup.status === "missing" && repoReachable) {
    return { readme: "", readmeSource: "missing" as const };
  }
  return { readme: local, readmeSource: "local" as const };
};

const resolveContributing = (
  lookup: MarkdownLookup,
  repoReachable: boolean,
  local: string,
) => {
  if (lookup.status === "found") {
    return {
      contributing: lookup.markdown,
      contributingSource: "github" as const,
    };
  }
  // A hand-written local guide fills in when the repo has none.
  if (local) {
    return { contributing: local, contributingSource: "local" as const };
  }
  if (lookup.status === "missing" && repoReachable) {
    return { contributing: "", contributingSource: "missing" as const };
  }
  return { contributing: "", contributingSource: "fallback" as const };
};

/**
 * Reads project entries from `content/projects/*.md`.
 *
 * Every project lives in one Markdown file: frontmatter holds the card and
 * metadata fields, the body is the fallback overview shown in the project modal.
 *
 * Projects with a `repo` field pull live content from GitHub:
 * - README.md fills the Overview tab. A repo with no README falls back to the
 *   local body, and the tab only explains that no README exists when the local
 *   body is empty too.
 * - CONTRIBUTING.md fills the Contributing tab; without one the tab explains
 *   that no guide was found
 * - stars, forks, and the pushed date are refreshed
 */
export async function getProjects(): Promise<Project[]> {
  const directory = getProjectDirectory();

  if (!fs.existsSync(directory)) return [];

  const entries = fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .map((file) => readProject(file))
    .sort((a, b) => a.order - b.order);

  return Promise.all(
    entries.map(async ({ project }) => {
      if (!project.repo) return project;

      const [repo, readme, contributing] = await Promise.all([
        fetchGitHubRepo(project.repo),
        fetchRepoMarkdown(project.repo, README_FILES),
        fetchRepoMarkdown(project.repo, CONTRIBUTING_FILES),
      ]);

      const updatedAt = repo?.pushed_at
        ? repo.pushed_at.slice(0, 10)
        : project.updatedAt;

      const repoReachable = repo !== null;

      return {
        ...project,
        stars: repo?.stargazers_count ?? project.stars,
        forks: repo?.forks_count ?? project.forks,
        updatedAt,
        lastUpdated: repo
          ? formatRelativeTime(updatedAt)
          : project.lastUpdated,
        ...resolveReadme(readme, project.readme, repoReachable),
        ...resolveContributing(contributing, repoReachable, project.contributing),
      };
    }),
  );
}

export function getProject(slug: string): Project | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;

  if (!fs.existsSync(path.join(getProjectDirectory(), `${slug}.md`))) {
    return null;
  }

  return readProject(`${slug}.md`).project;
}
