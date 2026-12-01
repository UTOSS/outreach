/**
 * Shared project/contributor helpers that are safe to import from client
 * components (no filesystem or network imports).
 */

export type ProjectContributor = {
  login: string;
  avatarUrl: string;
  contributions: number;
  profileUrl: string;
};

/** Frontmatter value that opts a project into the live GitHub contributor list. */
export const GITHUB_CONTRIBUTORS = "*";

export const usesGitHubContributors = (contributors: string[]) =>
  contributors.includes(GITHUB_CONTRIBUTORS);

export const curatedContributors = (contributors: string[]) =>
  contributors.filter((contributor) => contributor !== GITHUB_CONTRIBUTORS);
