import "server-only";
import { revalidatePath } from "next/cache";

/** Admin edits touch lists, detail pages and the home page; the site is small, so refresh all of it. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}
