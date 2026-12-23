import { withBase } from "@/lib/base";

/**
 * A photo of any shape in a frame of one fixed shape, never cropped: whatever room is left over is filled with a
 * blurred copy of the same picture (same file, so nothing extra is downloaded). Sits inside a `photo-in` frame.
 */
export function FramedPhoto({ src }: { src: string }) {
  const url = withBase(src);
  return (
    <>
      <img src={url} alt="" loading="lazy" className="photo-fill absolute inset-0 h-full w-full object-cover" />
      <img src={url} alt="" loading="lazy"
        className="graded relative h-full w-full object-contain transition-[filter] duration-700 group-hover:filter-none" />
    </>
  );
}
