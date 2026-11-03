"use client";

import { useEffect, useState } from "react";

import { subscribeToSharedStorage } from "@/lib/shared-state";

type SharedState<T> = {
  value: T;
  loading: boolean;
  error: string | null;
};

export function useSharedState<T>(
  key: string,
  read: () => T,
  initialValue: T
): SharedState<T> {
  const [state, setState] = useState<SharedState<T>>({
    value: initialValue,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    function refresh() {
      try {
        const value = read();

        if (active) {
          setState({
            value,
            loading: false,
            error: null,
          });
        }
      } catch (cause) {
        console.error(
          `Não foi possível carregar o estado compartilhado "${key}".`,
          cause
        );

        if (active) {
          setState({
            value: initialValue,
            loading: false,
            error:
              cause instanceof Error
                ? cause.message
                : "Não foi possível carregar os dados compartilhados.",
          });
        }
      }
    }

    const unsubscribe =
      subscribeToSharedStorage(key, refresh);
    const timer = window.setTimeout(refresh, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [initialValue, key, read]);

  return state;
}
