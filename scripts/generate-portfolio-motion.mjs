#!/usr/bin/env node
/**
 * Offline helper for portfolio motion-graphic assets. This is intentionally not
 * part of `next build`; run it locally with FAL_KEY in the environment when a
 * new ambient loop is needed.
 */
import { fal } from "@fal-ai/client";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const prompt =
  "cinematic abstract liquid ink and magnetic particle motion, black void, warm cream translucent silk forms, amber orange and celestial blue sparks, elegant editorial motion graphics, minimal, premium, abstract smoke and particles only, no typography, no letters, no numbers, no logos, seamless ambient loop";

const endpoints = ["minimax/h3-max-turbo/text-to-video"];

const outDir = path.join(process.cwd(), "public/generated-media/portfolio");
fs.mkdirSync(outDir, { recursive: true });

fal.config({ credentials: process.env.FAL_KEY });

let lastError;
for (const endpoint of endpoints) {
  try {
    console.log(`submitting ${endpoint}`);
    const result = await fal.subscribe(endpoint, {
      input: {
        duration: "6",
        prompt,
        prompt_optimizer: true,
      },
      logs: true,
      onQueueUpdate(update) {
        if (update.status) console.log(endpoint, update.status);
      },
    });
    const output = result?.data ?? result;
    const video = output?.video ?? output?.videos?.[0] ?? output?.video_url;
    const url = typeof video === "string" ? video : video?.url;
    if (!url) throw new Error(`No video URL in response: ${JSON.stringify(output).slice(0, 500)}`);
    console.log(`downloading ${url}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`download failed: ${response.status}`);
    const target = path.join(outDir, "liquid-ink-loop.mp4");
    fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
    const optimized = path.join(outDir, "liquid-ink-loop.optimized.mp4");
    const ffmpeg = spawnSync(
      "ffmpeg",
      ["-y", "-i", target, "-an", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", optimized],
      { stdio: "ignore" },
    );
    if (ffmpeg.status === 0 && fs.existsSync(optimized) && fs.statSync(optimized).size > 0) {
      fs.renameSync(optimized, target);
    } else {
      fs.rmSync(optimized, { force: true });
    }
    console.log(`wrote ${target}`);
    process.exit(0);
  } catch (error) {
    lastError = error;
    console.warn(`${endpoint} failed: ${error?.message ?? error}`);
  }
}

console.error(lastError);
process.exit(1);
