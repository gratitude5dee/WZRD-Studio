"use client";

import { useEffect, useState } from "react";

export default function useHardwareWebGL() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2");
      const debug = gl?.getExtension("WEBGL_debug_renderer_info");
      const renderer = debug && gl ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
      setEnabled(Boolean(gl) && !/swiftshader|llvmpipe|software/i.test(renderer));
    } catch {
      setEnabled(false);
    }
  }, []);

  return enabled;
}
