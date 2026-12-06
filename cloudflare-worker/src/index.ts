import { neon } from "@neondatabase/serverless";

interface Env {
  DATABASE_URL: string;
}

const json = (data: unknown, status = 200): Response =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ service: "shamflix-api", status: "online" });
    }

    if (request.method === "GET" && url.pathname === "/api/v1/db-health") {
      if (!env.DATABASE_URL) {
        return json({ service: "database", status: "not_configured" }, 503);
      }

      try {
        const sql = neon(env.DATABASE_URL);
        await sql`SELECT 1`;
        return json({ service: "database", status: "connected" });
      } catch {
        return json({ service: "database", status: "unavailable" }, 503);
      }
    }

    return json({ error: "not_found" }, 404);
  },
};
