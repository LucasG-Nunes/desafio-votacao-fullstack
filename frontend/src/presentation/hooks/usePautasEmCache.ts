import { useCallback, useSyncExternalStore } from "react";
import { notifyManager, useQueryClient } from "@tanstack/react-query";
import type { Pauta } from "@/core/entities/Pauta";

export function usePautasEmCache(): Pauta[] | undefined {
  const queryClient = useQueryClient();

  return useSyncExternalStore(
    useCallback(
      (aoMudar) =>
        queryClient
          .getQueryCache()
          .subscribe(notifyManager.batchCalls(aoMudar)),
      [queryClient],
    ),
    () => queryClient.getQueryData<Pauta[]>(["pautas"]),
  );
}
