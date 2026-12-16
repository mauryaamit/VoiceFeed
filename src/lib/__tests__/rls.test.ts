import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Tenant isolation & RLS migration", () => {
  const migrationPath = path.resolve(
    process.cwd(),
    "supabase/migrations/001_initial_schema.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf8");

  it("enables RLS on every tenant table", () => {
    const tables = [
      "businesses",
      "reviews",
      "replies",
      "reply_history",
      "api_usage_logs",
    ];
    for (const table of tables) {
      expect(sql).toContain(
        `alter table public.${table} enable row level security;`
      );
    }
  });

  it("scopes all policies to auth.uid()", () => {
    expect(sql).toContain("owner_id = auth.uid()");
    expect(sql).toContain("b.id = reviews.business_id and b.owner_id = auth.uid()");
    expect(sql).toContain("b.id = replies.business_id and b.owner_id = auth.uid()");
    expect(sql).toContain(
      "b.id = reply_history.business_id and b.owner_id = auth.uid()"
    );
    expect(sql).toContain(
      "b.id = api_usage_logs.business_id and b.owner_id = auth.uid()"
    );
  });
});
