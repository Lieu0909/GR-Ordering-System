"use client";

import { useEffect, useState } from "react";
import { getHealth, type HealthResponse } from "@/api/client";

type HealthState = {
  loading: boolean;
  data: HealthResponse | null;
  error: string | null;
};

export function useHealth() {
  const [state, setState] = useState<HealthState>({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((data) => {
        if (!cancelled) {
          setState({ loading: false, data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            loading: false,
            data: null,
            error: error instanceof Error ? error.message : "Unavailable",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
