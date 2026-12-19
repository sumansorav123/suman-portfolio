import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Code2 } from "lucide-react";
import { getGitHubOverview } from "@/lib/github";

export async function GitHubDashboard() {
  const data = await getGitHubOverview();
  return (
    <div>
      <div className="github-panel">
        <div>
          <div className="github-profile">
            <Image className="github-avatar" src={data.profile.avatar_url} alt="GitHub avatar for Suman Sorav" width={58} height={58} unoptimized />
            <div><strong>{data.profile.login}</strong><span>Public GitHub profile · {data.available ? "Live data, cached hourly" : "Verified fallback data"}</span></div>
          </div>
          <div className="github-languages">
            {data.languages.map(([language, count]) => <span className="tag" key={language}><i />{language}<span className="subtle">· {count} repos</span></span>)}
            {data.languages.length === 0 && <span className="tag">Language details unavailable</span>}
          </div>
        </div>
        <div className="github-stats">
          <div className="github-stat"><strong>{data.profile.public_repos}</strong><span>Public repositories</span></div>
          <div className="github-stat"><strong>{data.stars}</strong><span>Stars across listed repos</span></div>
          <div className="github-stat"><strong>{data.profile.followers}</strong><span>Followers</span></div>
        </div>
      </div>
      <div className="github-bottom">
        <div className="panel">
          <h3>Recently updated repositories</h3>
          <div className="github-list">
            {data.recentRepos.slice(0, 4).map((repo) => (
              <a className="github-row" key={repo.name} href={repo.html_url} target="_blank" rel="noreferrer">
                <span>{repo.name}</span><span>{repo.language ?? "—"} · {new Date(repo.updated_at).toLocaleDateString("en", { month: "short", year: "numeric" })}</span>
              </a>
            ))}
            {data.recentRepos.length === 0 && <p className="activity-note">Repository details are temporarily unavailable.</p>}
          </div>
        </div>
        <div className="panel">
          <h3>Recent public activity</h3>
          <div className="github-list">
            {data.events.map((event) => (
              <div className="github-row" key={event.id}>
                <span>{event.type.replace(/Event$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")} · {event.repo.name.split("/").pop()}</span>
                <span>{new Date(event.created_at).toLocaleDateString("en", { month: "short", day: "numeric" })}</span>
              </div>
            ))}
            {data.events.length === 0 && <p className="activity-note">No public activity is available from the GitHub events API right now.</p>}
          </div>
          <p className="activity-note" style={{ marginTop: 12 }}>GitHub does not expose a contribution calendar here without an authorized GraphQL token, so no calendar is fabricated.</p>
        </div>
        <div className="panel">
          <h3>Featured repositories</h3>
          <div className="github-list">
            {data.featured.map(({ project, repo }) => (
              <a className="github-row" key={project.slug} href={repo?.html_url ?? project.href} target="_blank" rel="noreferrer">
                <span>{project.name}</span><span>{repo ? `${repo.language ?? "—"} · ${repo.stargazers_count} stars` : "Public repository"}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 17 }}>
        <Link className="text-link" href="https://github.com/sumansorav123" target="_blank" rel="noreferrer"><Code2 size={15} /> View GitHub profile <ArrowUpRight size={14} /></Link>
      </div>
    </div>
  );
}
