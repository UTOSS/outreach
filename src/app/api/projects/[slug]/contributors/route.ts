import { usesGitHubContributors } from "@/lib/project-contributors";
import { fetchRepoContributors, getProject } from "@/lib/projects";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return Response.json({ error: "Unknown project." }, { status: 404 });
  }

  if (!usesGitHubContributors(project.contributors)) {
    return Response.json(
      { error: "Contributors for this project are curated, not loaded live." },
      { status: 403 },
    );
  }

  if (!project.repo) {
    return Response.json(
      { error: "No GitHub repository is configured for this project." },
      { status: 503 },
    );
  }

  const contributors = await fetchRepoContributors(project.repo);

  if (!contributors) {
    return Response.json(
      { error: "Could not load contributors from GitHub." },
      { status: 502 },
    );
  }

  return Response.json({ repo: project.repo, contributors });
}
