import { expect, test } from "vitest";
import {
  bookingDayProblem,
  earliestClassDate,
  formatClassDate,
  isRealDate,
  schoolCanEdit,
  whenLabel,
} from "@/lib/class-days";
import {
  cleanMeetLink,
  formatSession,
  istIso,
  schoolSlotProblem,
  splitIST,
  todayIST,
} from "@/lib/training";

// 11:30 pm on 4 January in India, still 4 January in London.
const LATE = new Date("2027-01-04T18:00:00Z");
// 00:30 on 5 January in India, but still 4 January in London.
const AFTER_MIDNIGHT = new Date("2027-01-04T19:00:00Z");

test("the day changes at midnight in India, not in London", () => {
  expect(todayIST(LATE)).toBe("2027-01-04");
  expect(todayIST(AFTER_MIDNIGHT)).toBe("2027-01-05");
});

test("times are read and written in Indian time", () => {
  expect(istIso("2027-01-06", "10:00")).toBe("2027-01-06T04:30:00.000Z");
  expect(splitIST("2027-01-06T04:30:00Z")).toEqual({
    date: "2027-01-06",
    time: "10:00",
  });
  expect(formatSession("2027-01-06T04:30:00Z")).toBe(
    "Wed, 6 Jan, 10:00 am to 11:00 am (IST)",
  );
});

test("dates that don't exist are refused", () => {
  expect(istIso("2027-02-31", "10:00")).toBeNull();
  expect(isRealDate("2027-02-29")).toBe(false);
  expect(isRealDate("2028-02-29")).toBe(true);
});

test("schools book training at least 3 days ahead, from 9 am to 5 pm", () => {
  expect(schoolSlotProblem("2027-01-07", "10:00", LATE)).toBeUndefined();
  expect(schoolSlotProblem("2027-01-06", "10:00", LATE)).toMatch(/3 days/);
  expect(schoolSlotProblem("2027-01-07", "08:30", LATE)).toMatch(/9 am/);
  expect(schoolSlotProblem("2027-01-07", "17:30", LATE)).toMatch(/5 pm/);
  expect(schoolSlotProblem("2028-06-01", "10:00", LATE)).toMatch(/next year/);
});

test("a class day must be after the last training time offered", () => {
  expect(bookingDayProblem("2027-01-08", "2027-01-07", LATE)).toBeUndefined();
  expect(bookingDayProblem("2027-01-07", "2027-01-07", LATE)).toMatch(/after/);
  expect(earliestClassDate("2027-01-07", LATE)).toBe("2027-01-08");
  expect(earliestClassDate("2026-12-01", LATE)).toBe("2027-01-05");
});

test("a class day can't be changed on the day itself", () => {
  expect(schoolCanEdit("2027-01-05", LATE)).toBe(true);
  expect(schoolCanEdit("2027-01-05", AFTER_MIDNIGHT)).toBe(false);
});

test("dates are shown the Indian way", () => {
  expect(formatClassDate("2027-01-13")).toBe("Wed, 13 Jan 2027");
  expect(whenLabel("2027-01-05", LATE)).toBe("Tomorrow");
  expect(whenLabel("2027-01-05", AFTER_MIDNIGHT)).toBe("Today");
});

test("meeting links must be secure web addresses", () => {
  expect(cleanMeetLink("meet.google.com/abc").link).toBe(
    "https://meet.google.com/abc",
  );
  expect(cleanMeetLink("javascript:alert(1)").error).toBeTruthy();
  expect(cleanMeetLink("http://meet.google.com/abc").error).toBeTruthy();
});
