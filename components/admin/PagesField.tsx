"use client";

import { useState } from "react";
import { Checkbox } from "@/components/admin/Checkbox";
import { useEarlyInput } from "@/lib/early-input";
import { VIDEO_PAGES } from "@/lib/video-pages";

const VIDEO_HINT = "Video seçdiyiniz səhifələrin aşağısında görünür. Ana səhifədə ən yeni 3 video göstərilir. YouTube videosu link kimi çıxır.";

type Props = { initial: string; error?: string; name?: string; groups?: typeof VIDEO_PAGES; hint?: string };

/** Where something shows: by default the pages of a video. `initial` is the chosen ones with spaces between; the ticked ones travel as `name`. */
export function PagesField({ initial, error, name = "pages", groups = VIDEO_PAGES, hint = VIDEO_HINT }: Props) {
  const [pages, setPages] = useState(() => initial.split(" ").filter(Boolean));
  const field = useEarlyInput<HTMLFieldSetElement>((el) =>
    setPages([...el.querySelectorAll<HTMLInputElement>("input:checked")].map((box) => box.value)));
  const toggle = (path: string) => setPages((x) => (x.includes(path) ? x.filter((p) => p !== path) : [...x, path]));
  return (
    <fieldset ref={field} aria-describedby={error ? `${name}-error` : undefined} className="grid gap-4">
      <legend className="mb-2 text-sm font-medium text-ink/80">Harada görünsün?</legend>
      {groups.map((g) => (
        <div key={g.group ?? ""} role={g.group ? "group" : undefined} aria-label={g.group}>
          {g.group && <p className="mb-2 text-xs font-semibold text-ink/60">{g.group}</p>}
          <div className="grid gap-x-5 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {g.pages.map((p) => (
              <label key={p.href} className="flex items-center gap-2">
                <Checkbox name={name} value={p.href} checked={pages.includes(p.href)} onChange={() => toggle(p.href)} />
                {p.label}
              </label>
            ))}
          </div>
        </div>
      ))}
      <p className="text-xs text-ink/60">{hint}</p>
      {error && <p id={`${name}-error`} role="alert" className="text-sm text-red-800">{error}</p>}
    </fieldset>
  );
}
