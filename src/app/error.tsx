"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Portfolio page failed to render.", error.digest ?? error.name); }, [error]);
  return <div className="container page-shell"><div className="page-heading"><span className="section-kicker">Something went wrong</span><h1>That didn’t load as expected.</h1><p>Please try again. If the problem continues, use the contact page to let me know.</p><button className="button" type="button" onClick={() => reset()}>Try again</button></div></div>;
}
