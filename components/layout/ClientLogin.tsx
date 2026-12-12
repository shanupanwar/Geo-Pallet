import { UserRound } from "lucide-react";
import { BUSINESS } from "@/lib/site";

/**
 * "Client Login" button in the header and phone menu (owner, 2026-12-12). For now it is a trial: it can be
 * clicked but opens nothing. Once the client/inventory portal exists, set BUSINESS.portalUrl in lib/site.ts
 * and the same button opens the portal.
 */
export default function ClientLogin({ className }: { className?: string }) {
  const inner = (
    <>
      <UserRound aria-hidden="true" strokeWidth={1.8} />
      Client Login
    </>
  );
  if (BUSINESS.portalUrl) {
    return (
      <a href={BUSINESS.portalUrl} className={className}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={className} aria-label="Client Login" title="Client portal coming soon">
      {inner}
    </button>
  );
}
