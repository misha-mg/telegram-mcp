import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { probeVideo } from "../src/telegramClient.js";

const hasFfmpeg = (() => {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

describe("probeVideo", () => {
  it("ignores files that are not videos", async () => {
    expect(await probeVideo("/tmp/photo.jpg")).toBeUndefined();
  });

  it.skipIf(!hasFfmpeg)("reads a portrait video's real width, height and duration", async () => {
    const file = join(mkdtempSync(join(tmpdir(), "probe-")), "portrait.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=black:s=108x192:d=1", "-pix_fmt", "yuv420p", file]);
    const v = await probeVideo(file);
    expect(v).toMatchObject({ w: 108, h: 192 });
    expect(v!.duration).toBeGreaterThan(0.9);
  });
});
