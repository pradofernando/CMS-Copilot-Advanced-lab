import { useEffect, useState } from "react";

export function useRead<T>(path: string, timeoutMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const signal = timeoutMs
          ? AbortSignal.any([controller.signal, AbortSignal.timeout(timeoutMs)])
          : controller.signal;
        const response = await fetch(path, { signal });
        if (!response.ok) throw new Error(`Request failed (${response.status}).`);
        const result: T = await response.json();
        if (!controller.signal.aborted) {
          setData(result);
          setError("");
        }
      } catch (cause) {
        if (!controller.signal.aborted) {
          setData(null);
          setError(cause instanceof Error ? cause.message : "Could not reach the API.");
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [path, revision, timeoutMs]);

  function refresh() {
    setError("");
    setRevision((value) => value + 1);
  }
  return { data, error, refresh };
}

export async function withdraw(id: number) {
  const response = await fetch(`/api/prior-auths/${id}/withdraw`, { method: "POST" });
  if (response.status === 404 || response.status === 405) {
    return "Not built yet (Level 2, step 4). Already built it? Restart your API.";
  }
  if (response.status === 409) {
    throw new Error("Only submitted, in-review or pended requests can be withdrawn.");
  }
  if (!response.ok) throw new Error(`Could not withdraw this request (${response.status}).`);
  return null;
}
