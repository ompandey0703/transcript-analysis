import { useCallback, useRef } from "react";
import {
  startGraphJobService,
  pollGraphJobResult,
} from "../services/graphJobService";

export function useGraphJobPolling() {
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const startGraphJobWithPolling = useCallback(
    async (payload, onResult, onError) => {
      try {
        const startRes = await startGraphJobService(payload);
        const jobId = startRes.job_id || startRes.id || startRes.jobId;
        if (!jobId) throw new Error("No job_id returned from /api/graph/start");

        // Poll every 5 seconds using the service
        const poll = async () => {
          try {
            const data = await pollGraphJobResult(jobId);
            // If job is complete, call onResult and stop polling
            if (
              data.status === "done" ||
              data.status === "completed" ||
              data.result
            ) {
              if (pollRef.current) clearTimeout(pollRef.current);
              onResult(data);
            } else {
              pollRef.current = setTimeout(poll, 5000);
            }
          } catch (err) {
            if (pollRef.current) clearTimeout(pollRef.current);
            if (onError) onError(err);
          }
        };
        poll();
      } catch (err) {
        if (onError) onError(err);
      }
    },
    []
  );

  const stopPolling = useCallback(() => {
    if (pollRef.current) clearTimeout(pollRef.current);
  }, []);

  return { startGraphJobWithPolling, stopPolling };
}
