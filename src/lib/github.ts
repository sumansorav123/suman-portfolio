import { projects } from "@/data/projects";

type GitHubProfile = {
  login: string;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
};

type GitHubRepo = {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
  fork: boolean;
  archived: boolean;
};

type GitHubEvent = {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
};

const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
const fallbackProfile: GitHubProfile = {
  login: "sumansorav123",
  avatar_url: "https://avatars.githubusercontent.com/u/112455418?v=4",
  html_url: "https://github.com/sumansorav123",
  public_repos: 28,
  followers: 1,
};

async function getJson<T>(url: string, fallback: T): Promise<{ value: T; ok: boolean }> {
  try {
    const response = await fetch(url, { headers, next: { revalidate: url.includes("/events/") ? 1800 : 3600 } });
    if (!response.ok) return { value: fallback, ok: false };
    return { value: await response.json() as T, ok: true };
  } catch (error) {
    console.error("GitHub public API request failed.", error instanceof Error ? error.name : "UnknownError");
    return { value: fallback, ok: false };
  }
}

export async function getGitHubOverview() {
  const base = "https://api.github.com";
  const [profileResult, reposResult, eventsResult] = await Promise.all([
    getJson<GitHubProfile>(`${base}/users/sumansorav123`, fallbackProfile),
    getJson<GitHubRepo[]>(`${base}/users/sumansorav123/repos?per_page=100&sort=updated`, []),
    getJson<GitHubEvent[]>(`${base}/users/sumansorav123/events/public?per_page=8`, []),
  ]);
  const { value: profile } = profileResult;
  const repos = reposResult.value;
  const events = eventsResult.value;

  const publicRepos = repos.filter((repo) => !repo.fork && !repo.archived);
  const languageCounts = new Map<string, number>();
  for (const repo of publicRepos) {
    if (repo.language) languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
  }
  const featured = projects.map((project) => {
    const repoName = project.href.split("/").pop()?.toLowerCase();
    const repo = repos.find((entry) => entry.name.toLowerCase() === repoName);
    return { project, repo };
  });
  return {
    profile,
    stars: publicRepos.reduce((total, repo) => total + repo.stargazers_count, 0),
    languages: [...languageCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5),
    recentRepos: publicRepos.slice(0, 4),
    events: events.slice(0, 5),
    featured,
    available: profileResult.ok || reposResult.ok,
  };
}
