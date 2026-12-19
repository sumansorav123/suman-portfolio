"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { site } from "@/config/site";

export function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <button className="text-link" style={{ marginTop: 15, padding: 0, border: 0, background: "transparent", cursor: "pointer" }} type="button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(site.email);
        setCopied(true);
        setFailed(false);
      } catch {
        setCopied(false);
        setFailed(true);
      }
      window.setTimeout(() => { setCopied(false); setFailed(false); }, 1800);
    }}>
      {failed ? <><Copy size={13} /> Clipboard unavailable</> : copied ? <><Check size={13} /> Email copied</> : <><Copy size={13} /> Copy email address</>}
    </button>
  );
}
