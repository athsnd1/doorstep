import { useEffect, useState } from "react";

const PING_TIMEOUT_MS = 5_000;
const PING_INTERVAL_MS = 30_000;
const FAILURE_THRESHOLD = 2;

const baseUrl = (import.meta.env.VITE_BACKEND_URL ?? "").replace(/\/+$/, "");
const HEALTH_URL = `${baseUrl}/health`;

export function useOnlineStatus(): boolean {
  // Only a successful /health ping turns the indicator green.
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    let active = true;
    let consecutiveFailures = 0;
    let intervalId: number | null = null;
    let controller: AbortController | null = null;

    const abortInFlight = () => {
      if (controller) {
        controller.abort();
        controller = null;
      }
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
      abortInFlight();
    };

    const ping = async () => {
      if (!active || document.visibilityState !== "visible" || !navigator.onLine) {
        return;
      }

      abortInFlight();
      const requestController = new AbortController();
      controller = requestController;
      let timedOut = false;

      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        requestController.abort();
      }, PING_TIMEOUT_MS);

      try {
        const response = await fetch(HEALTH_URL, {
          method: "GET",
          cache: "no-store",
          signal: requestController.signal,
        });

        if (!active || controller !== requestController) return;

        if (response.ok) {
          consecutiveFailures = 0;
          setIsOnline(true);
        } else {
          consecutiveFailures += 1;
          if (consecutiveFailures >= FAILURE_THRESHOLD) {
            setIsOnline(false);
          }
        }
      } catch {
        if (!active || controller !== requestController) return;
        // Ignore intentional aborts (unmount, tab hidden, offline, superseded ping).
        if (requestController.signal.aborted && !timedOut) return;

        consecutiveFailures += 1;
        if (consecutiveFailures >= FAILURE_THRESHOLD) {
          setIsOnline(false);
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (controller === requestController) {
          controller = null;
        }
      }
    };

    const startPolling = () => {
      stopPolling();
      if (document.visibilityState !== "visible" || !navigator.onLine) {
        return;
      }
      void ping();
      intervalId = window.setInterval(() => {
        void ping();
      }, PING_INTERVAL_MS);
    };

    const handleOnline = () => {
      consecutiveFailures = 0;
      startPolling();
    };

    const handleOffline = () => {
      stopPolling();
      setIsOnline(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        startPolling();
      } else {
        stopPolling();
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    startPolling();

    return () => {
      active = false;
      stopPolling();
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return isOnline;
}
