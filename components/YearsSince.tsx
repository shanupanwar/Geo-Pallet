"use client";

import { useEffect, useState } from "react";
import { yearsInBusiness } from "@/lib/site";

/** Years in business, counted from the founding year. Shows the build-time number, then re-counts in the browser so it
 *  is right on 1 January even if the site was not rebuilt. */
export default function YearsSince() {
  const [n, setN] = useState(() => yearsInBusiness());
  useEffect(() => {
    const id = requestAnimationFrame(() => setN(yearsInBusiness()));
    return () => cancelAnimationFrame(id);
  }, []);
  return <>{n}</>;
}
