import { verifyBuiltSites } from "./seo-checks.mjs";

const { failures, summary } = await verifyBuiltSites({ root: process.cwd() });

if (failures.length > 0) {
  console.error(`SEO verification FAILED (${failures.length} issues):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`SEO verification PASSED (${summary.join(" | ")})`);
