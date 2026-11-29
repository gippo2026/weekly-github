import { describe, expect, it } from "vite-plus/test";
import { getWeekKey } from "./useCurrentWeek.ts";

describe("getWeekKey", () => {
  it("uses the same key within a week", () => {
    expect(getWeekKey(new Date("2026-11-23T00:00:00Z"))).toBe("2026-W48");
    expect(getWeekKey(new Date("2026-11-29T23:59:59Z"))).toBe("2026-W48");
  });

  it("rotates at Monday 00:00 UTC", () => {
    expect(getWeekKey(new Date("2026-11-30T00:00:00Z"))).toBe("2026-W49");
  });

  // ISO-8601 year boundaries + 53-week years; must match the backend.
  it.each([
    ["2021-01-01T12:00:00Z", "2020-W53"],
    ["2020-12-28T12:00:00Z", "2020-W53"],
    ["2021-01-04T12:00:00Z", "2021-W01"],
    ["2023-01-01T12:00:00Z", "2022-W52"],
    ["2026-12-28T12:00:00Z", "2026-W53"],
    ["2027-01-03T12:00:00Z", "2026-W53"],
    ["2027-01-04T12:00:00Z", "2027-W01"],
  ])("maps %s to ISO week %s", (input, expected) => {
    expect(getWeekKey(new Date(input))).toBe(expected);
  });
});
