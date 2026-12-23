import { withBase } from "@/lib/base";

/**
 * A landscape behind a section, under a soft shade so white type stays readable. It scrolls slower than the page; at the top
 * of a page (`hero`) it barely moves. The section needs `relative isolate overflow-clip`.
 */
export function PhotoBackdrop({ name, position = "object-center", hero = false }: { name: string; position?: string; hero?: boolean }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <img src={withBase(`/media/landscapes/${name}.jpg`)} alt="" loading="lazy" className={`${hero ? "drift" : "parallax"} absolute inset-0 h-full w-full object-cover ${position}`} />
      <div className="photo-veil absolute inset-0" />
    </div>
  );
}
