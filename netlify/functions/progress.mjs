import { getStore } from "@netlify/blobs";
import { saveEvents } from "../lib/progress-events.mjs";

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  // Only accept syncs from the app's own pages.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) {
    return new Response("Forbidden", { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // A sync from a device in Settings → Demo carries `demo`; saveEvents keeps those in the sandbox.
  const { saved } = await saveEvents({ store: getStore("progress"), env: process.env, body, now: Date.now() });
  return Response.json({ ok: true, saved });
};

export const config = { path: "/api/progress" };
