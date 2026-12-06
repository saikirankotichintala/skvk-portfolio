/** A single local flash, never a looping or screen-wide strobe. */
export const CAMERA_FLASH_MS = 180;
export const CAMERA_COOLDOWN_MS = 900;
export function cameraFlash(elapsed: number, reduced = false) {
  if (reduced || elapsed < 0 || elapsed >= CAMERA_FLASH_MS) return 0;
  const progress = elapsed / CAMERA_FLASH_MS;
  return Math.sin(Math.PI * progress) * (1 - progress);
}
export function canTakePhoto(now: number, last: number) {
  return now - last >= CAMERA_COOLDOWN_MS;
}
