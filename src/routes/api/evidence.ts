import { createFileRoute } from "@tanstack/react-router";

const names = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SECRET_KEYS", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY"];

export const Route = createFileRoute("/api/evidence")({
  server: { handlers: { GET: async () => Response.json(Object.fromEntries(names.map((n) => [n, Boolean(process.env[n])]))) } },
});
