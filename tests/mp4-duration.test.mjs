import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { formatIsoDuration, mp4DurationSeconds, mp4IsoDuration, parseMp4DurationSeconds } from "../scripts/mp4-duration.mjs";

function box(type, payload, large = false) {
  const headerSize = large ? 16 : 8;
  const header = Buffer.alloc(headerSize);
  if (large) {
    header.writeUInt32BE(1, 0);
    header.write(type, 4, "ascii");
    header.writeBigUInt64BE(BigInt(headerSize + payload.length), 8);
  } else {
    header.writeUInt32BE(headerSize + payload.length, 0);
    header.write(type, 4, "ascii");
  }
  return Buffer.concat([header, payload]);
}

function mvhdV0(timescale, duration) {
  const payload = Buffer.alloc(100);
  payload.writeUInt8(0, 0);
  payload.writeUInt32BE(timescale, 12);
  payload.writeUInt32BE(duration, 16);
  return box("mvhd", payload);
}

function mvhdV1(timescale, duration) {
  const payload = Buffer.alloc(112);
  payload.writeUInt8(1, 0);
  payload.writeUInt32BE(timescale, 20);
  payload.writeBigUInt64BE(BigInt(duration), 24);
  return box("mvhd", payload);
}

describe("mp4-duration", () => {
  it("parses version 0 mvhd atoms", () => {
    const mp4 = Buffer.concat([box("ftyp", Buffer.alloc(12)), box("moov", mvhdV0(1000, 14500))]);
    assert.equal(parseMp4DurationSeconds(mp4), 14.5);
    assert.equal(formatIsoDuration(parseMp4DurationSeconds(mp4)), "PT15S");
  });

  it("parses version 1 mvhd atoms and 64-bit largesize boxes", () => {
    const mp4 = Buffer.concat([box("mdat", Buffer.alloc(24), true), box("moov", mvhdV1(600, 39000), true)]);
    assert.equal(parseMp4DurationSeconds(mp4), 65);
    assert.equal(formatIsoDuration(parseMp4DurationSeconds(mp4)), "PT1M5S");
  });

  it("formats hours, minutes and seconds as ISO-8601 durations", () => {
    assert.equal(formatIsoDuration(0.3), "PT1S");
    assert.equal(formatIsoDuration(13.4), "PT13S");
    assert.equal(formatIsoDuration(120), "PT2M");
    assert.equal(formatIsoDuration(3600), "PT1H");
    assert.equal(formatIsoDuration(3661), "PT1H1M1S");
    assert.equal(formatIsoDuration(0), null);
    assert.equal(formatIsoDuration(-5), null);
    assert.equal(formatIsoDuration(Number.NaN), null);
  });

  it("returns null on malformed, indeterminate, or missing moov/mvhd buffers", () => {
    assert.equal(parseMp4DurationSeconds(Buffer.alloc(0)), null);
    assert.equal(parseMp4DurationSeconds(Buffer.from("not an mp4")), null);
    assert.equal(parseMp4DurationSeconds(box("moov", box("trak", Buffer.alloc(8)))), null);
    assert.equal(parseMp4DurationSeconds(box("moov", mvhdV0(0, 1000))), null);
    assert.equal(parseMp4DurationSeconds(box("moov", mvhdV0(1000, 0xffffffff))), null);
    assert.equal(parseMp4DurationSeconds(box("moov", mvhdV1(1000, 0xffffffffffffffffn))), null);
    assert.equal(mp4IsoDuration(path.resolve("public/does-not-exist.mp4")), null);
  });

  it("reads real duration from public/tisty-brainsty-network.mp4", () => {
    const iso = mp4IsoDuration(path.resolve("public/tisty-brainsty-network.mp4"));
    assert.ok(iso, "expected non-null ISO-8601 duration for public/tisty-brainsty-network.mp4");
    assert.match(iso, /^PT(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+S)?$/);
  });

  it("returns rounded positive integer seconds or null from mp4DurationSeconds", () => {
    assert.equal(mp4DurationSeconds(path.resolve("public/does-not-exist.mp4")), null);

    const realSeconds = mp4DurationSeconds(path.resolve("public/tisty-brainsty-network.mp4"));
    assert.equal(typeof realSeconds, "number");
    assert.ok(Number.isInteger(realSeconds) && realSeconds > 0);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mp4-dur-"));
    try {
      const subSecondPath = path.join(tmpDir, "short.mp4");
      fs.writeFileSync(subSecondPath, Buffer.concat([box("ftyp", Buffer.alloc(12)), box("moov", mvhdV0(1000, 300))]));
      assert.equal(mp4DurationSeconds(subSecondPath), 1);

      const roundUpPath = path.join(tmpDir, "round.mp4");
      fs.writeFileSync(roundUpPath, Buffer.concat([box("ftyp", Buffer.alloc(12)), box("moov", mvhdV0(1000, 14500))]));
      assert.equal(mp4DurationSeconds(roundUpPath), 15);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
