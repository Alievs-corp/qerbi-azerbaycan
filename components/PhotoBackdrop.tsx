import { FULL_WIDTH, photo } from "@/lib/photo";

/**
 * A landscape behind a section, under a soft shade so white type stays readable. It scrolls slower than the page; at the top
 * of a page (`hero`) it barely moves. The section needs `relative isolate overflow-clip`. With `topOnPhone` a phone shows the
 * photo only behind the top of a tall section: stretched over the whole of it, it would be blown up until it blurs.
 */
export function PhotoBackdrop({ name, position = "object-center", hero = false, topOnPhone = false }: { name: string; position?: string; hero?: boolean; topOnPhone?: boolean }) {
  return (
    <div aria-hidden="true" className={`absolute inset-0 -z-10 ${topOnPhone ? "max-md:bottom-auto max-md:h-[34rem] max-md:overflow-clip" : ""}`}>
      <img {...photo(`/media/landscapes/${name}.jpg`, FULL_WIDTH)} alt="" loading="lazy" className={`${hero ? "drift" : "parallax"} absolute inset-0 h-full w-full object-cover ${position}`} />
      <div className="photo-veil absolute inset-0" />
      {topOnPhone && <div className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-coal md:hidden" />}
    </div>
  );
}
