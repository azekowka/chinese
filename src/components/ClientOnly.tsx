"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * Renders children only in the browser. Every page here shuffles questions and
 * reads localStorage, so a server-prerendered copy could never match the client
 * (React hydration error #418). This is a local single-user app: no SEO to lose.
 */
export function ClientOnly({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  // an empty block, not a "Loading…" flash: pages paint in one go a frame later
  return mounted ? <>{children}</> : <div className="min-h-[60vh]" aria-busy="true" />;
}
