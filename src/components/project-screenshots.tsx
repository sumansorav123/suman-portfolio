import Image from "next/image";

export function ProjectScreenshots({ slug }: { slug: string }) {
  if (slug !== "upwatch-monitoring-system") return null;
  const base = "https://raw.githubusercontent.com/sumansorav123/upWatch-monitoring-System/main";
  return (
    <section style={{ marginTop: 38 }}>
      <div className="section-header"><div><span className="section-kicker">Repository screenshots</span><h2>UpWatch in the repository</h2></div><p>Actual project images committed to the public repository.</p></div>
      <div className="screenshot-grid">
        <figure className="screenshot-card"><Image src={`${base}/dashboard.webp`} alt="UpWatch dashboard screenshot from the public repository" width={1280} height={720} unoptimized /><figcaption>Monitoring dashboard</figcaption></figure>
        <figure className="screenshot-card"><Image src={`${base}/incidents.webp`} alt="UpWatch incidents screen screenshot from the public repository" width={1280} height={720} unoptimized /><figcaption>Incident history</figcaption></figure>
      </div>
    </section>
  );
}
