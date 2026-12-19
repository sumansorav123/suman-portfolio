export default function Loading() {
  return <div className="container page-shell" aria-label="Loading page" aria-busy="true"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-copy" /><div className="skeleton-grid">{[1, 2, 3].map((item) => <div className="skeleton skeleton-card" key={item} />)}</div></div>;
}
