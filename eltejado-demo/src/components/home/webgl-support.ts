// Detección ligera de WebGL: no importa three.js, así no se descarga si no se va a usar.

export function force3D() {
  try {
    return new URLSearchParams(window.location.search).get("3d") === "forzar";
  } catch {
    return false;
  }
}

/**
 * true si hay WebGL con aceleración por hardware. Con render por software
 * (SwiftShader, llvmpipe…) la escena bloquearía el hilo principal: mejor el fondo estático.
 */
export function supportsWebGL() {
  try {
    if (!window.WebGLRenderingContext) return false;
    const c = document.createElement("canvas");
    const attrs = { failIfMajorPerformanceCaveat: !force3D() };
    const gl = (c.getContext("webgl2", attrs) || c.getContext("webgl", attrs)) as WebGLRenderingContext | null;
    if (!gl) return false;
    if (!force3D()) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) return false;
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
