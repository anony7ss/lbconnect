export function supportsWebGL2(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_lose_context");
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function getRecommendedDpr(): [number, number] {
  if (typeof window === "undefined") return [1, 1.25];
  const isMobile = window.matchMedia("(max-width: 960px)").matches || window.matchMedia("(pointer: coarse)").matches;
  // 1.25x no mobile economiza ~31% de VRAM/fill-rate mantendo nitidez retina e evitando descarte de tiles no Safari
  return isMobile ? [1, 1.25] : [1, 2];
}

export function getEnvResolution(): number {
  if (typeof window === "undefined") return 128;
  const isMobile = window.matchMedia("(max-width: 960px)").matches || window.matchMedia("(pointer: coarse)").matches;
  // 64 mobile / 128 desktop reduz em 4x o tempo de bake PMREM sem perda visual nos reflexos de estúdio
  return isMobile ? 64 : 128;
}
