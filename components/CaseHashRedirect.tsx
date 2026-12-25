"use client";

import { useEffect } from "react";
import { CASE_STUDIES } from "@/data/work";

/**
 * Old share links used `/#case-satsloom`. Those fragments now resolve to
 * the real case-study route so a bookmark still opens the right page.
 */
export default function CaseHashRedirect() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#case-")) return;
    const id = hash.slice("#case-".length);
    const match = CASE_STUDIES.find((c) => c.id === id || c.slug === id);
    if (!match) return;
    window.location.replace(`/work/${match.slug}`);
  }, []);
  return null;
}
