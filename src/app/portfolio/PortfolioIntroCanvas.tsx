"use client";

import { useEffect, useRef } from "react";

import styles from "./portfolio.module.css";

const PARTICLE_COUNT = 5200;

const WGSL = `
struct Uniforms {
  time: f32,
  aspect: f32,
  progress: f32,
  dpr: f32,
};

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec3f,
  @location(2) alpha: f32,
};

@group(0) @binding(0) var<uniform> uniforms: Uniforms;

fn hash(value: f32) -> f32 {
  return fract(sin(value) * 43758.5453123);
}

@vertex
fn vertexMain(@location(0) corner: vec2f, @builtin(instance_index) instanceIndex: u32) -> VertexOut {
  let seed = f32(instanceIndex) + 1.0;
  let a = hash(seed * 1.371);
  let b = hash(seed * 2.113);
  let c = hash(seed * 3.733);
  let d = hash(seed * 4.917);

  let scattered = vec2f((a - 0.5) * 2.35, (b - 0.5) * 1.95);
  let assembled = vec2f((a - 0.5) * 1.32, (b - 0.5) * 0.27 + sin(a * 22.0) * 0.028);
  let gather = smoothstep(0.02, 0.42, uniforms.progress);
  let dissolve = smoothstep(0.78, 1.0, uniforms.progress);
  var pos = mix(scattered, assembled, gather);
  pos = mix(pos, scattered * 1.42, dissolve);

  let orbit = uniforms.time * (0.18 + c * 0.32) + d * 6.2831853;
  let drift = vec2f(cos(orbit), sin(orbit * 1.31)) * (0.012 + c * 0.026) * (1.0 - gather * 0.55);
  pos += drift;

  let size = (0.0038 + c * 0.0065) * (1.0 - dissolve * 0.55);
  let local = corner * vec2f(size / max(uniforms.aspect, 0.5), size);
  pos += local;

  var out: VertexOut;
  out.position = vec4f(pos.x / max(uniforms.aspect, 0.5), pos.y, 0.0, 1.0);
  out.uv = corner;

  let warm = vec3f(0.94, 0.63, 0.27);
  let cream = vec3f(0.945, 0.92, 0.865);
  let blue = vec3f(0.55, 0.78, 1.0);
  out.color = mix(cream, mix(warm, blue, step(0.72, d)), step(0.38, c));
  out.alpha = (0.34 + c * 0.62) * (1.0 - dissolve * 0.82) * smoothstep(0.0, 0.08, uniforms.progress);
  return out;
}

@fragment
fn fragmentMain(input: VertexOut) -> @location(0) vec4f {
  let dist = length(input.uv);
  let mask = 1.0 - smoothstep(0.12, 1.0, dist);
  let alpha = input.alpha * mask;
  return vec4f(input.color * alpha, alpha);
}
`;

function startCanvas2D(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => undefined;

  let raf = 0;
  const start = performance.now();
  const particles = Array.from({ length: 1700 }, (_, index) => ({
    a: Math.random(),
    b: Math.random(),
    c: Math.random(),
    d: Math.random(),
    index,
  }));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  };
  resize();
  window.addEventListener("resize", resize);

  const draw = (now: number) => {
    const elapsed = (now - start) / 1000;
    const progress = Math.min(elapsed / 3.2, 1);
    const width = canvas.width;
    const height = canvas.height;
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    for (const p of particles) {
      const gather = Math.min(Math.max((progress - 0.02) / 0.4, 0), 1);
      const dissolve = Math.min(Math.max((progress - 0.78) / 0.22, 0), 1);
      const sx = (p.a - 0.5) * width * 1.1;
      const sy = (p.b - 0.5) * height * 0.92;
      const ax = (p.a - 0.5) * width * 0.58;
      const ay = (p.b - 0.5) * height * 0.14 + Math.sin(p.a * 22) * height * 0.012;
      let x = sx + (ax - sx) * gather;
      let y = sy + (ay - sy) * gather;
      x += Math.cos(elapsed * (0.4 + p.c) + p.d * 6.28) * 8 * (1 - gather * 0.5);
      y += Math.sin(elapsed * (0.35 + p.c) + p.d * 6.28) * 7 * (1 - gather * 0.5);
      x += sx * dissolve * 0.4;
      y += sy * dissolve * 0.4;
      const alpha = (0.18 + p.c * 0.55) * (1 - dissolve * 0.82);
      const size = Math.max(0.6, (0.8 + p.c * 1.8) * (window.devicePixelRatio || 1));
      context.fillStyle = p.d > 0.72 ? `rgba(140,200,255,${alpha})` : p.c > 0.42 ? `rgba(240,161,69,${alpha})` : `rgba(241,235,221,${alpha})`;
      context.beginPath();
      context.arc(width / 2 + x, height / 2 + y, size, 0, Math.PI * 2);
      context.fill();
    }

    context.globalCompositeOperation = "source-over";
    if (progress < 1) raf = requestAnimationFrame(draw);
  };

  raf = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
  };
}

async function startWebGPU(canvas: HTMLCanvasElement): Promise<(() => void) | null> {
  const nav = navigator as Navigator & { gpu?: GPU };
  if (!nav.gpu) return null;

  const adapter = await nav.gpu.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  const context = canvas.getContext("webgpu") as GPUCanvasContext | null;
  if (!context) return null;

  const format = nav.gpu.getPreferredCanvasFormat();
  context.configure({ alphaMode: "premultiplied", device, format });

  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  const vertexBuffer = device.createBuffer({
    label: "portfolio-intro-quad",
    size: quad.byteLength,
    usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(vertexBuffer, 0, quad);

  const uniformBuffer = device.createBuffer({
    label: "portfolio-intro-uniforms",
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });

  const module = device.createShaderModule({ code: WGSL });
  const pipeline = device.createRenderPipeline({
    label: "portfolio-intro-pipeline",
    layout: "auto",
    vertex: {
      module,
      entryPoint: "vertexMain",
      buffers: [
        {
          arrayStride: 8,
          attributes: [{ format: "float32x2", offset: 0, shaderLocation: 0 }],
        },
      ],
    },
    fragment: {
      module,
      entryPoint: "fragmentMain",
      targets: [
        {
          format,
          blend: {
            alpha: { dstFactor: "one-minus-src-alpha", operation: "add", srcFactor: "src-alpha" },
            color: { dstFactor: "one-minus-src-alpha", operation: "add", srcFactor: "src-alpha" },
          },
        },
      ],
    },
    primitive: { topology: "triangle-list" },
  });

  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
  });

  let raf = 0;
  let destroyed = false;
  const start = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  };
  resize();
  window.addEventListener("resize", resize);

  const frame = (now: number) => {
    if (destroyed) return;
    const elapsed = (now - start) / 1000;
    const progress = Math.min(elapsed / 3.2, 1);
    const aspect = canvas.width / Math.max(canvas.height, 1);
    device.queue.writeBuffer(uniformBuffer, 0, new Float32Array([elapsed, aspect, progress, Math.min(window.devicePixelRatio || 1, 2)]));

    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          clearValue: { r: 0, g: 0, b: 0, a: 0 },
          loadOp: "clear",
          storeOp: "store",
        },
      ],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.setVertexBuffer(0, vertexBuffer);
    pass.draw(6, PARTICLE_COUNT);
    pass.end();
    device.queue.submit([encoder.finish()]);

    if (progress < 1) raf = requestAnimationFrame(frame);
  };

  raf = requestAnimationFrame(frame);

  return () => {
    destroyed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
    vertexBuffer.destroy();
    uniformBuffer.destroy();
    device.destroy();
  };
}

export default function PortfolioIntroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cleanup: (() => void) | null = null;
    let cancelled = false;

    startWebGPU(canvas)
      .then((gpuCleanup) => {
        if (cancelled) {
          gpuCleanup?.();
          return;
        }
        cleanup = gpuCleanup ?? startCanvas2D(canvas);
      })
      .catch(() => {
        if (!cancelled) cleanup = startCanvas2D(canvas);
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <canvas aria-hidden="true" className={styles.introCanvas} ref={canvasRef} />;
}
