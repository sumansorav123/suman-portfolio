import type { Metadata } from "next";
import { ProjectExplorer } from "@/components/project-explorer";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Explore Suman Sorav's projects across data engineering, application development, and accessibility.",
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; technology?: string; sort?: string; view?: string }> }) {
  const filters = await searchParams;
  return (
    <div className="container page-shell">
      <header className="page-heading"><span className="section-kicker">Selected work</span><h1>Projects built with intent</h1><p>Browse public work by category and technology. Each write-up distinguishes repository evidence from project goals and in-progress work.</p></header>
      <ProjectExplorer projects={projects} initialFilters={{ ...filters, query: filters.q }} />
    </div>
  );
}
