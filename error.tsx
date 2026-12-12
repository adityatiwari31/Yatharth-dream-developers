"use client";

import { useEffect } from "react";
import { WhatsAppIcon } from "@/components/Icons";
import { WA_GENERAL } from "@/lib/config";

/**
 * Shown when a page cannot be built just now, for example because the database did not answer
 * (see lib/data.ts). The header and footer stay in place; the visitor can try again or message us.
 */
export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="wrap section-pad text-center">
      <h1 className="!text-[2.1rem]">This page could not be loaded just now</h1>
      <p className="mx-auto mt-3 text-muted">The problem is at our end, not yours. Please try again in a moment, or message us on WhatsApp.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Try again
        </button>
        <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-wa">
          <WhatsAppIcon className="h-4 w-4" /> Message us on WhatsApp
        </a>
      </div>
    </div>
  );
}
