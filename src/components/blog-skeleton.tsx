export default function BlogLoading() {
  return <div className="container page-shell" aria-label="Loading articles" aria-busy="true"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-copy" /><div className="skeleton-grid">{[1, 2].map((item) => <div className="skeleton skeleton-card" key={item} />)}</div></div>;
}
