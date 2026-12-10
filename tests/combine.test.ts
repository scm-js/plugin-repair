import { describe, expect, it } from "vitest";
import { chunk, combine } from "../chk";

/* TECS: 24 use-default bytes, then four columns of 24 words (minerals, gas, time, energy). */
const COUNT = 24, SIZE = 216;
function tecs(set: Record<number, number>): Uint8Array {
  const d = new Uint8Array(SIZE).fill(1, 0, COUNT);
  for (const [i, minerals] of Object.entries(set)) {
    const n = Number(i);
    d[n] = 0;
    d[COUNT + n * 2] = minerals & 0xff;
    d[COUNT + n * 2 + 1] = minerals >> 8;
  }
  return d;
}
const minerals = (d: Uint8Array, i: number) => d[COUNT + i * 2] | (d[COUNT + i * 2 + 1] << 8);

describe("combine, entries", () => {
  it("lays a later copy's customised entries over the first, keeping the rest", () => {
    const out = combine([chunk("TECS", tecs({ 0: 100, 3: 300 })), chunk("TECS", tecs({ 3: 999, 5: 50 }))], "entries")!;
    expect([out[0], out[3], out[5], out[1]]).toEqual([0, 0, 0, 1]);
    expect([minerals(out, 0), minerals(out, 3), minerals(out, 5)]).toEqual([100, 999, 50]);
  });

  it("passes over a copy of another length", () => {
    const short = chunk("TECS", tecs({ 0: 7 }).subarray(0, 100));
    const out = combine([chunk("TECS", tecs({ 0: 100 })), short], "entries")!;
    expect(minerals(out, 0)).toBe(100);
  });

  it("takes a single copy as it is", () => {
    const one = tecs({ 2: 42 });
    expect(combine([chunk("TECS", one)], "entries")).toEqual(one);
  });
});
