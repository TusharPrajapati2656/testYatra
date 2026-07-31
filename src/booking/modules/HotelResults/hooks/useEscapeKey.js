import { useEffect } from "react";

/**
 * Invokes `handler` when the Escape key is pressed.
 * No-op when `enabled` is false.
 */
export function useEscapeKey(handler, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof handler !== "function") return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        handler(event);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [handler, enabled]);
}
