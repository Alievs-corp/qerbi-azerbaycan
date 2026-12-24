const MAX_WIDTH = 1280;
const GIVE_UP = 10_000;

export type Poster = { still: Blob | null; /** false only when this browser clearly cannot show the video */ playable: boolean };

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Nothing brighter than near-black: a frame the browser has not drawn yet, or a dark opening. */
function isBlack(canvas: HTMLCanvasElement): boolean {
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.length; i += 4 * 16) if (data[i] > 24 || data[i + 1] > 24 || data[i + 2] > 24) return false;
  return true;
}

/** A still from the start of a chosen video as a JPEG. */
export async function capturePoster(file: File): Promise<Poster> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const event = (name: string) => new Promise<void>((resolve, reject) => {
    video.addEventListener(name, () => resolve(), { once: true });
    video.addEventListener("error", () => reject(new Error("unplayable")), { once: true });
    setTimeout(() => reject(new Error("timeout")), GIVE_UP);
  });
  try {
    const loaded = event("loadeddata");
    video.src = url;
    // iPhones load no picture until the video is played; muted playing is always allowed.
    video.play().catch(() => {});
    await loaded;
    video.pause();
    // Sound only: the browser knows the audio but not the picture format.
    if (!video.videoWidth) return { still: null, playable: false };

    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const known = Number.isFinite(video.duration) && video.duration > 0;
    // "seeked" can come before the new frame is drawn, so a black picture is looked at again, then a later moment is tried.
    for (const at of known ? [Math.min(1, video.duration / 2), Math.min(4, video.duration * 0.75)] : [0]) {
      if (known) {
        const seeked = event("seeked");
        video.currentTime = at;
        await seeked;
      }
      for (let look = 0; look < 6; look++) {
        canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
        if (!isBlack(canvas)) return { still: await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82)), playable: true };
        await pause(60);
      }
    }
    // Black all the way: no still is better than a black one.
    return { still: null, playable: true };
  } catch (e) {
    return { still: null, playable: !(e instanceof Error && e.message === "unplayable") };
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
