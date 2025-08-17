import type { FilterPayload } from "../components/types/filterPayload";

const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

export async function startGraphJobService(payload: FilterPayload) {
  try {
    const response = await fetch(`${VITE_API_BASE_URL}/api/graph/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }
    return await response.json();
  } catch (err) {
    console.error("Error calling /api/graph/start:", err);
    throw err;
  }
}

export async function pollGraphJobResult(jobId: string) {
  const VITE_API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
  const url = `${VITE_API_BASE_URL}/api/graph/result/${jobId}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Polling error: ${res.status} - ${text}`);
  }
  const contentType = res.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Polling error: Non-JSON response: ${text}`);
  }
  return await res.json();
}
