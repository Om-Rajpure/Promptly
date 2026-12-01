"use client";

import { useEffect } from "react";

export function AnalyticsBeacon({ promptId }: { promptId: string }) {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt_id: promptId, event_type: "view" }),
      signal: controller.signal
    }).catch(() => {});
    return () => controller.abort();
  }, [promptId]);

  return null;
}
