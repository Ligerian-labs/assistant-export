import { describe, expect, it } from "bun:test";
import { initDb, getDb } from "../src/db";

describe("database", () => {
  it("initialises without error", () => {
    process.env.SQLITE_DB_PATH = ":memory:";
    initDb();
    const db = getDb();
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table'")
      .all() as { name: string }[];
    const names = tables.map((t) => t.name);
    expect(names).toContain("conversations");
    expect(names).toContain("documents");
  });
});
