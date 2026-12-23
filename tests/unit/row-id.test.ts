import { expect, it } from "vitest";
import { rowId } from "@/lib/row-id";

it("accepts only ids the database can hold", () => {
  expect(rowId("7")).toBe(7);
  expect(rowId("2147483647")).toBe(2147483647);
  for (const s of ["0", "-1", "1.5", "abc", "", "2147483648", "99999999999"]) expect(rowId(s), s).toBeNull();
});
