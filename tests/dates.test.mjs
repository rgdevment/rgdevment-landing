import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isCalendarDate, parsePolicyUpdated, toIsoDate } from "../scripts/dates.mjs";

describe("calendar date helpers", () => {
  it("accepts real calendar dates and rejects impossible ones", () => {
    assert.equal(isCalendarDate("2026-12-06"), true);
    assert.equal(isCalendarDate("2028-02-29"), true);
    assert.equal(isCalendarDate("2026-02-29"), false);
    assert.equal(isCalendarDate("2026-02-31"), false);
    assert.equal(isCalendarDate("2026-13-01"), false);
    assert.equal(isCalendarDate("2026-00-10"), false);
    assert.equal(isCalendarDate(""), false);
  });

  it("extracts valid ISO dates from timestamps and rejects invalid inputs", () => {
    assert.equal(toIsoDate("2026-12-04T14:00:52Z"), "2026-12-04");
    assert.equal(toIsoDate("  2026-11-27  "), "2026-11-27");
    assert.equal(toIsoDate("2026-02-31T00:00:00Z"), null);
    assert.equal(toIsoDate(""), null);
    assert.equal(toIsoDate(undefined), null);
  });

  it("parses Last updated policy dates and rejects invalid calendar dates", () => {
    assert.equal(parsePolicyUpdated("**Last updated:** November 27, 2026"), "2026-11-27");
    assert.equal(parsePolicyUpdated("**Last updated:** December 2, 2026"), "2026-12-02");
    assert.equal(parsePolicyUpdated("**Last updated:** 8 November 2026"), "2026-11-08");
    assert.equal(parsePolicyUpdated("**Last updated:** 2026-10-06"), "2026-10-06");
    assert.equal(parsePolicyUpdated("**Last updated:** February 31, 2026"), null);
    assert.equal(parsePolicyUpdated("No date here"), null);
  });
});
