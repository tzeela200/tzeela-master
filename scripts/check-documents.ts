// Run: node --experimental-strip-types scripts/check-documents.ts
import assert from "node:assert/strict";
import { isWebUrl, mergeRecent } from "../lib/documents.ts";

const file = (id: string, at: string) => ({ id, niche_id: "n1", name: id, source: "Claude", doc_date: "2026-12-01", file_path: `rooms/n1/${id}`, url: "", created_at: at });
const link = (id: string, at: string) => ({ id, niche_id: "n2", label: id, source: "Gemini", doc_date: "2026-12-02", url: "https://drive.google.com/x", created_at: at });

const out = mergeRecent([file("f-old", "2026-12-01T10:00:00Z"), file("f-new", "2026-12-21T10:00:00Z")], [link("l-mid", "2026-12-10T10:00:00Z")], 2);
assert.deepEqual(out.map((d) => d.id), ["f-new", "l-mid"], "newest first, cut to limit");
assert.equal(out[1].kind, "link");
assert.equal(out[1].filePath, null, "a link has no file");
assert.equal(out[1].name, "l-mid", "link label becomes the name");
assert.deepEqual(mergeRecent([], [], 5), [], "empty stays empty");

assert.ok(isWebUrl("https://drive.google.com/file/d/1"));
assert.ok(!isWebUrl("javascript:alert(1)"), "no script links");
assert.ok(!isWebUrl("drive.google.com"), "scheme required");

console.log("documents: ok");
