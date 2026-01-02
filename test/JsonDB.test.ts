import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { JsonDB } from "../src";
import fs from "node:fs";
import path from "node:path";

const testDbPath = path.join(process.cwd(), "test_db.json");

describe("JsonDB", () => {
  let db: JsonDB;

  beforeEach(() => {
    db = new JsonDB(testDbPath);
    db.clear();
  });

  afterEach(() => {
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  it("should set and get a simple value", () => {
    db.set("name", "Bun");
    expect(db.get("name")!).toBe("Bun");
  });

  it("should return undefined for non-existent key", () => {
    expect(db.get("nonexistent")).toBeUndefined();
  });

  it("should check if key exists with has()", () => {
    db.set("active", true);
    expect(db.has("active")).toBe(true);
    expect(db.has("inactive")).toBe(false);
  });

  it("should delete a key", () => {
    db.set("temp", 123);
    expect(db.has("temp")).toBe(true);
    db.delete("temp");
    expect(db.has("temp")).toBe(false);
    expect(db.get("temp")).toBeUndefined();
  });

  it("should handle nested objects with dot notation", () => {
    db.set("user.settings.theme", "dark");
    expect(db.get("user.settings.theme")!).toBe("dark");
    expect(db.get("user")!).toEqual({ settings: { theme: "dark" } });
  });

  it("should has() with dot notation", () => {
    db.set("system.config.port", 8080);
    expect(db.has("system.config.port")).toBe(true);
    expect(db.has("system.config")).toBe(true);
    expect(db.has("system.other")).toBe(false);
  });

  it("should delete nested keys with dot notation", () => {
    db.set("app.cache.limit", 100);
    db.delete("app.cache.limit");
    expect(db.has("app.cache.limit")).toBe(false);
    expect(db.has("app.cache")).toBe(true); // Parent should still exist
    expect(db.get("app.cache")!).toEqual({});
  });

  it("should load existing data from file", () => {
    db.set("persistent", "data");
    // Simulate new instance loading same file
    const db2 = new JsonDB(testDbPath);
    expect(db2.get("persistent")!).toBe("data");
  });
});
