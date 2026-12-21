import { describe, expect, it } from "vitest";
import fixture from "./__fixtures__/vpf-2026-12-18.json";
import type { FunnelRow } from "../types";
import { buildFunnel, buildMonths, buildSavedView } from "./funnel";

// Aggregated counts from the 18 Dec 2026 refresh; expected values are build_funnel.py's output for the same file.
const rows: FunnelRow[] = (fixture.rows as [string, string, string, number, number][]).map(([path, outcome, day, vehicles, purchased]) => ({
  path: path as FunnelRow["path"],
  outcome,
  day,
  vehicles,
  purchased,
}));
const today = "2026-12-18";

describe("buildFunnel (all time)", () => {
  const f = buildFunnel(rows, today)!;
  it("matches reached / acted / outcomes", () => {
    expect(f.reached).toBe(5494);
    expect(f.acted).toBe(2287);
    expect(f.manual).toBe(1834);
    expect(f.grant).toBe(453);
    expect(f.M).toEqual({ Rescued: 1387, "Quote in progress": 1, "Awaiting ops": 0, "Motorcycle rejected": 66, "All quotes rejected": 380 });
    expect(f.G).toEqual({ Rescued: 122, "Quote in progress": 0, "Awaiting ops": 8, "Motorcycle rejected": 108, "All quotes rejected": 215 });
    expect(f.passed).toBe(1509);
    expect(f.bought).toBe(88);
    expect([f.boughtManual, f.boughtGrant]).toEqual([79, 9]);
  });
  it("splits no action by link expiry", () => {
    expect([f.stay, f.stayNew, f.stayActive, f.stayExpiresToday, f.stayExpired]).toEqual([3207, 27, 139, 53, 2988]);
    expect(f.stayLabels).toEqual({
      new: "new on 17–18 Dec",
      active: "link still active (12 Dec–16 Dec)",
      expiresToday: "link expires today (11 Dec)",
      expired: "link expired (10 Dec or older)",
    });
    expect([f.from, f.to, f.runsToToday, f.carry]).toEqual(["2026-10-19", today, true, null]);
  });
});

describe("buildFunnel (month)", () => {
  it("December: new + active from November", () => {
    const f = buildFunnel(rows, today, "2026-12")!;
    expect([f.reached, f.carry, f.carryFrom, f.acted, f.passed, f.bought]).toEqual([1098, 499, "Nov", 556, 360, 26]);
    expect([f.from, f.to, f.runsToToday]).toEqual(["2026-12-01", today, true]);
  });
  it("November is a full month", () => {
    const f = buildFunnel(rows, today, "2026-11")!;
    expect([f.reached, f.carry, f.to, f.runsToToday]).toEqual([2613, 1005, "2026-11-30", false]);
  });
  it("October has no carry-over (first month of data)", () => {
    expect(buildFunnel(rows, today, "2026-10")!.carry).toBeNull();
  });
});

describe("buildMonths", () => {
  it("matches the By month table", () => {
    expect(buildMonths(rows).map((m) => [m.month, m.newVehicles, m.carry, m.acted, m.passed, m.bought])).toEqual([
      ["2026-10", 1783, null, 575, 414, 21],
      ["2026-11", 2613, 1005, 1156, 735, 41],
      ["2026-12", 1098, 499, 556, 360, 26],
    ]);
  });
});

describe("buildSavedView", () => {
  const s = buildSavedView(rows, today)!;
  it("month to date and last month (full days to yesterday)", () => {
    expect(s.monthToDate).toEqual({ reached: 1090, acted: 552, passed: 358, bought: 26 });
    expect(s.previousMonth).toEqual({ reached: 2613, acted: 1156, passed: 735, bought: 41 });
    expect(s.previousMonthFrom).toBeNull();
  });
  it("weeks Mon–Sun, first short week joined", () => {
    expect(s.weeks.map((w) => [w.label, w.open, w.reached, w.acted, w.passed, w.bought])).toEqual([
      ["1–6 Dec", false, 304, 114, 69, 4],
      ["7–13 Dec", false, 531, 296, 203, 14],
      ["14–17 Dec", true, 255, 142, 86, 8],
    ]);
  });
});
