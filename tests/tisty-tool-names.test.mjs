import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { it } from "node:test";

const HELP = ".wikis/src/tisty-repo/docs/help/MCP-Tools.md";
const NAME = /\b(?:(?:workspace|task|doc)_[a-z]+(?:_[a-z]+)*|file_transfer)\b/g;

const sources = fs
  .readdirSync("src/content", { recursive: true })
  .filter((file) => file.endsWith(".ts"))
  .map((file) => path.join("src/content", file));

it("names only the MCP tools Tisty's released help lists", {
  skip: !fs.existsSync(HELP) && "run npm run wikis first",
  todo: process.env.GITHUB_EVENT_NAME === "schedule" && "a new Tisty release renamed a tool: update the text",
}, () => {
  const listed = new Set([...fs.readFileSync(HELP, "utf8").matchAll(/^\| `([a-z_]+)` \|/gm)].map(([, name]) => name));
  assert.ok(listed.size > 0, `${HELP} lists no tool`);

  const unknown = sources.flatMap((file) =>
    [...new Set(fs.readFileSync(file, "utf8").match(NAME) ?? [])].filter((name) => !listed.has(name)).map((name) => `${file}: ${name}`),
  );
  assert.deepEqual(unknown, []);
});
