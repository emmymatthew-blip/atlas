"use client";

import { useEffect } from "react";
import { registerServiceWorker, isStandaloneDisplay } from "@/lib/pwa/register-sw";
import { trackClientEvent } from "@/features/analytics/services/client-analytics";

/**
 * Boots PWA shell + tracks app_opened once per session.
 */
export function PwaRegister() {
  useEffect(() => {
    void registerServiceWorker();

    const key = "atlas:session_opened";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      trackClientEvent({
        event: "app_opened",
        properties: {
          source: isStandaloneDisplay() ? "pwa" : "web",
        },
      });
    }
  }, []);

  return null;
}
