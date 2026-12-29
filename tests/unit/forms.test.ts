import { expect, test } from "vitest";
import { toCsv } from "@/lib/admin/csv";
import {
  certificateName,
  repeatedIds,
  studentProblem,
  studentsFromRows,
} from "@/lib/certificates/students";
import { emailTypoFix } from "@/lib/email-typo";
import { findSimilarSchools } from "@/lib/school-match";
import { isEmail, isIndianMobile, mobileDigits } from "@/lib/validate";

test("mobile numbers are understood however they are typed", () => {
  for (const typed of ["+91 98765 43210", "919876543210", "098765-43210"])
    expect(mobileDigits(typed)).toBe("9876543210");
  expect(isIndianMobile("5876543210")).toBe(false);
});

test("email addresses are checked, and slips are noticed", () => {
  expect(isEmail("asha@school.in")).toBe(true);
  expect(isEmail("asha@school")).toBe(false);
  expect(emailTypoFix("asha@gmial.com")).toBe("asha@gmail.com");
  expect(emailTypoFix("asha@school.in")).toBeUndefined();
});

test("a school registered twice is noticed", () => {
  const school = {
    id: "1",
    name: "Sunrise Public School",
    area: "Hadapsar",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411028",
  };
  const typed = { ...school, schoolName: "Sunrize Public School" };
  expect(findSimilarSchools([school], typed)).toHaveLength(1);
  const other = { ...typed, schoolName: "Tagore Vidya Mandir" };
  expect(findSimilarSchools([school], other)).toHaveLength(0);
});

test("student lists are read from a spreadsheet with titles above", () => {
  const list = studentsFromRows([
    ["Sunrise Public School"],
    [],
    ["Student's Name", "Class", "Section"],
    ["ASHA RAO", 6, "A"],
    ["", 6, "A"],
  ]);
  expect(list).toEqual({
    ok: true,
    students: [{ name: "ASHA RAO", className: "6", section: "A" }],
    skipped: 1,
  });
  expect(studentsFromRows([["Roll no"], [1]]).ok).toBe(false);
});

test("names are tidied, and problems pointed out", () => {
  expect(certificateName("ASHA D'SOUZA")).toBe("Asha D'Souza");
  expect(certificateName("Asha McRao")).toBe("Asha McRao");
  const row = { className: "6", section: "A" };
  expect(studentProblem({ ...row, name: "Asha" })).toBeUndefined();
  expect(studentProblem({ ...row, name: "आशा" })).toMatch(/English/);
  expect([
    ...repeatedIds([
      { ...row, id: 1, name: "Asha" },
      { ...row, id: 2, name: "asha " },
    ]),
  ]).toEqual([2]);
});

test("downloads can't run formulas in a spreadsheet", () => {
  expect(toCsv([["=1+1", 'a "b", c']])).toBe(`\uFEFF'=1+1,"a ""b"", c"`);
});
