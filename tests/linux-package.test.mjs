import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { linuxPackage } from "../src/content/linux-package.ts";

const KINDS = ["deb", "rpm"];
const ARCHES = ["x86_64", "aarch64"];
const others = (version) => [
  "SHA256SUMS",
  `tabear-${version}-macos-aarch64.app.tar.gz`,
  `tabear-installer-${version}-macos-x86_64.dmg`,
  `tabear-installer-${version}-windows-x86_64.exe`,
];
const packages = (stem) =>
  ARCHES.flatMap((arch) => KINDS.flatMap((kind) => [`${stem}-linux-${arch}.${kind}`, `${stem}-linux-${arch}.${kind}.sig`]));

function offered(names) {
  return KINDS.flatMap((kind) => ARCHES.map((arch) => names.filter((name) => linuxPackage(arch, kind).test(name))));
}

describe("the Linux package a download link opens", () => {
  it("is the one of its kind and architecture in a release without update copies", () => {
    assert.deepEqual(offered([...others("2.20.0"), ...packages("tabear-2.20.0")]), [
      ["tabear-2.20.0-linux-x86_64.deb"],
      ["tabear-2.20.0-linux-aarch64.deb"],
      ["tabear-2.20.0-linux-x86_64.rpm"],
      ["tabear-2.20.0-linux-aarch64.rpm"],
    ]);
  });

  it("is never the update copy, even when the release lists it first", () => {
    for (const version of ["2.22.0", "2.22.0-rc1"]) {
      const names = [...packages(`tabear-update-${version}`), ...others(version), ...packages(`tabear-${version}`)];
      assert.deepEqual(offered(names), [
        [`tabear-${version}-linux-x86_64.deb`],
        [`tabear-${version}-linux-aarch64.deb`],
        [`tabear-${version}-linux-x86_64.rpm`],
        [`tabear-${version}-linux-aarch64.rpm`],
      ]);
    }
  });
});
