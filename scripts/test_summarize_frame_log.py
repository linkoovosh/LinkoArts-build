"""Exercise the frame-log CLI with synthetic renderer and texture samples."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SCRIPT = Path(__file__).resolve().with_name("summarize-frame-log.py")


def meter(at, fps, ms, draws, label):
    return (
        f"2026-12-02T00:00:{at:02}Z INFO victory_gpu::host: {fps} fps, "
        f"{ms} ms/frame (12 preparing: copies 2 ms 1 MB, textures 1 ms 1 MB; "
        f"10 on the GPU; 0 copying back 0 MB), {draws} draws/frame, "
        f"dropped 2 {label} (0 being made) and 3 indirect\n"
    )


class FrameLogTest(unittest.TestCase):
    def test_current_and_legacy_meter_labels_keep_the_window_and_diagnostics(self):
        for label in ("without a host pipeline", "draws or dispatches"):
            with self.subTest(label=label), tempfile.TemporaryDirectory() as temp:
                log = Path(temp) / "victory.log"
                log.write_text(
                    meter(0, 60, 16.7, 120, label)
                    + meter(5, 4, 250, 1500, label)
                    + "2026-12-02T00:00:05.125Z INFO victory_gpu::descriptor: "
                    "the texture queue's room: 100 MB + 120 MB kept for render targets "
                    "= 220 MB against a line of 200 MB: no room\n"
                    + "2026-12-02T00:00:05.250Z INFO victory_gpu::copystat: "
                    "frame account per frame: texture uploads: 3 recorded, 7 left out\n"
                    + meter(10, 40, 25, 2100, label)
                    + "2026-12-02T00:00:10.125Z INFO victory_gpu::descriptor: "
                    "the texture queue's room: 50 MB + 254 MB kept for render targets "
                    "= 304 MB against a line of 400 MB: room\n"
                    + meter(15, 10, 100, 1100, label),
                    encoding="utf-8",
                )
                result = subprocess.run(
                    [sys.executable, str(SCRIPT), str(log), "--start", "5", "--end", "15"],
                    text=True, capture_output=True, check=True,
                )
                summary = json.loads(result.stdout)
                self.assertEqual(summary["samples"], 2)
                self.assertEqual(summary["median_fps"], 22)
                self.assertEqual(summary["median_frame_ms"], 137.5)
                self.assertEqual(summary["slow_samples_with_zero_pipelines_building"], 1)
                self.assertEqual(summary["budget_samples"], 2)
                self.assertEqual(summary["median_target_reserve_mb"], 187)
                self.assertEqual(summary["slow_samples_with_texture_queue_blocked"], 1)
                self.assertEqual(summary["median_slow_uploads_left_out"], 7)


if __name__ == "__main__":
    unittest.main()
