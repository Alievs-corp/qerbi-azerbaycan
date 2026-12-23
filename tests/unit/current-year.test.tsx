// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CurrentYear } from "@/components/CurrentYear";

describe("CurrentYear", () => {
  it("is sent with the year of the build", () => {
    expect(renderToString(<CurrentYear built={2000} />)).toBe("2000");
  });

  it("shows this year in the browser", () => {
    expect(render(<CurrentYear built={2000} />).container.textContent).toBe(String(new Date().getFullYear()));
  });
});
