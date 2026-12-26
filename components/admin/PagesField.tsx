"use client";

import { useState } from "react";
import { useEarlyInput } from "@/lib/early-input";
import { VIDEO_PAGES } from "@/lib/video-pages";

/** The pages a video shows on. `initial` is their paths with spaces between; the ticked ones travel as `pages`. */
export function PagesField({ initial, error }: { initial: string; error?: string }) {
  const [pages, setPages] = useState(() => initial.split(" ").filter(Boolean));
  const field = useEarlyInput<HTMLFieldSetElement>((el) =>
    setPages([...el.querySelectorAll<HTMLInputElement>("input:checked")].map((box) => box.value)));
  const toggle = (path: string) => setPages((x) => (x.includes(path) ? x.filter((p) => p !== path) : [...x, path]));
  return (
    <fieldset ref={field} aria-describedby={error ? "pages-error" : undefined} className="grid gap-4">
      <legend className="mb-2 text-sm font-medium text-ink/80">Harada görünsün?</legend>
      {VIDEO_PAGES.map((g) => (
        <div key={g.group ?? ""}>
          {g.group && <p className="mb-2 text-xs font-semibold text-ink/60">{g.group}</p>}
          <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.pages.map((p) => (
              <label key={p.href} className="flex items-center gap-2">
                <input type="checkbox" name="pages" value={p.href} checked={pages.includes(p.href)} onChange={() => toggle(p.href)} className="size-4 accent-teal" />
                {p.label}
              </label>
            ))}
          </div>
        </div>
      ))}
      <p className="text-xs text-ink/60">Video seçdiyiniz səhifələrin aşağısında görünür. Ana səhifədə ən yeni 3 video göstərilir. YouTube videosu link kimi çıxır.</p>
      {error && <p id="pages-error" role="alert" className="text-sm text-red-800">{error}</p>}
    </fieldset>
  );
}
