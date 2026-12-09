import { BadgeCheck } from "lucide-react";
import { COMPANY } from "@/lib/site";

/**
 * Trust line wherever ISPM 15 / heat treatment is described. Shows nothing until the owner gives the CFIA registration
 * number (COMPANY.cfiaNumber in lib/site.ts), so a blank number is never shown.
 */
export default function CfiaLine({ className }: { className?: string }) {
  if (!COMPANY.cfiaNumber) return null;
  return (
    <p className={className} style={{ display: "flex", gap: 8, alignItems: "flex-start", margin: "24px 0 0", fontSize: 14, color: "var(--muted)" }}>
      <BadgeCheck strokeWidth={1.5} aria-hidden="true" style={{ flex: "none", width: 18, height: 18, marginTop: 2, color: "var(--gold)" }} />
      <span>
        Our ISPM 15 heat-treatment mark: {COMPANY.cfiaNumber} HT · {COMPANY.htAgency}, under the CFIA Canadian Heat-Treated Wood
        Products Certification Program.
      </span>
    </p>
  );
}
