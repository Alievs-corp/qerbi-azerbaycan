import { withBase } from "@/lib/base";

/** A landscape behind a section, under a soft shade so white type stays readable. The section needs `relative isolate overflow-clip`. */
export function PhotoBackdrop({ name, position = "object-center" }: { name: string; position?: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <img src={withBase(`/media/landscapes/${name}.jpg`)} alt="" loading="lazy" className={`drift h-full w-full object-cover ${position}`} />
      <div className="photo-veil absolute inset-0" />
    </div>
  );
}
