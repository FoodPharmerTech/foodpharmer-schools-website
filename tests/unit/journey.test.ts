import { expect, test } from "vitest";
import { cleanClasses, formatClasses, levelsFor } from "@/lib/classes";
import { classDayToday, journeyStates } from "@/lib/journey";
import { addDays, todayIST } from "@/lib/training";

const today = todayIST();
const training = (status: string) => ({ status, confirmed_start: null });
const day = (offset: number, status = "scheduled") => ({
  class_date: addDays(today, offset),
  status,
});
const none = { blocked: false, days: [] };

test("each step opens only when the one before is done", () => {
  expect(journeyStates(null, [], none)).toEqual([
    "current",
    "locked",
    "locked",
    "locked",
  ]);
  expect(journeyStates(training("confirmed"), [day(5)], none)[1]).toBe(
    "locked",
  );
  expect(journeyStates(training("completed"), [day(5)], none)).toEqual([
    "done",
    "current",
    "locked",
    "locked",
  ]);
  expect(journeyStates(training("completed"), [day(0)], none)[2]).toBe(
    "current",
  );
  expect(
    journeyStates(training("completed"), [day(-1, "held")], {
      blocked: false,
      days: [{ made: 0 }],
    }),
  ).toEqual(["done", "done", "done", "current"]);
});

test("the video opens on the class day only, and never if cancelled", () => {
  expect(classDayToday([day(0)])).toBe(true);
  expect(classDayToday([day(1), day(-1)])).toBe(false);
  expect(classDayToday([day(0, "cancelled")])).toBe(false);
});

test("a school whose certificates are paused can't make them", () => {
  const paused = { blocked: true, days: [{ made: 0 }] };
  expect(
    journeyStates(training("completed"), [day(-1, "held")], paused)[3],
  ).toBe("locked");
});

test("juniors are Classes 1 to 4, seniors 5 to 12", () => {
  expect(levelsFor([4])).toEqual(["junior"]);
  expect(levelsFor([5, 12])).toEqual(["senior"]);
  expect(levelsFor([4, 5])).toEqual(["junior", "senior"]);
  expect(levelsFor([])).toEqual(["junior", "senior"]);
  expect(cleanClasses([13, 0, "5", 6, 6])).toEqual([6]);
  expect(formatClasses([5, 6, 7, 9])).toBe("Classes 5 to 7 and 9");
});
