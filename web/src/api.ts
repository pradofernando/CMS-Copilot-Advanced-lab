import { useEffect, useState } from "react";

export function useRead<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(path, { signal: controller.signal });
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
  }, [path, revision]);

  return { data, error, refresh: () => setRevision((value) => value + 1) };
}

export async function withdraw(id: number) {
  const response = await fetch(`/api/prior-auths/${id}/withdraw`, { method: "POST" });
  if (response.status === 404 || response.status === 405) {
    return "Not built yet - Level 2, Lab step 4";
  }
  if (response.status === 409) {
    throw new Error("Only submitted, in-review or pended requests can be withdrawn.");
  }
  if (!response.ok) throw new Error(`Could not withdraw this request (${response.status}).`);
  return null;
}
