/** Remove the handler before an intentional canvas teardown forces context loss. */
export function watchContextLoss(canvas: EventTarget, onFailure: () => void) {
  const lost = (event: Event) => { event.preventDefault(); onFailure(); };
  canvas.addEventListener('webglcontextlost', lost);
  return () => canvas.removeEventListener('webglcontextlost', lost);
}
