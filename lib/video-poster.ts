const MAX_WIDTH = 1280;
const GIVE_UP = 10_000;

/** A still from the start of a chosen video as a JPEG, or null when this browser cannot play the file. */
export async function capturePoster(file: File): Promise<Blob | null> {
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
    await loaded;
    // Sound only: the browser knows the audio but not the picture format.
    if (!video.videoWidth) return null;
    // The very first frame is often black. Recordings without a known length stay on it.
    if (Number.isFinite(video.duration) && video.duration > 0) {
      const seeked = event("seeked");
      video.currentTime = Math.min(1, video.duration / 2);
      await seeked;
    }
    const scale = Math.min(1, MAX_WIDTH / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  } catch {
    return null;
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}
