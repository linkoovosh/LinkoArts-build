"""Replay synthetic benchmark logs through bench.ps1 -From."""

from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest


POWERSHELL = os.environ.get("BENCH_POWERSHELL") or shutil.which("pwsh") or shutil.which("powershell")
BENCH = Path(__file__).with_name("bench.ps1")
EPOCH = datetime(2000, 1, 1, tzinfo=timezone.utc)
HOST = (
    " INFO victory_gpu::host: 100 fps, 10 ms/frame (1 preparing: copies 0 ms 0 MB, "
    "textures 0 ms 0 MB; 1 on the GPU; 0 copying back 0 MB), 600 draws/frame, "
    "dropped 0 draws or dispatches (0 being made)"
)


def timestamp(ms):
    return (EPOCH + timedelta(milliseconds=ms)).isoformat(timespec="milliseconds").replace("+00:00", "Z")


@unittest.skipUnless(POWERSHELL, "PowerShell is required for benchmark replay")
class FrameWindowTests(unittest.TestCase):
    def summarize(self, second, third, *, csv=True, limit_ms=None):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            log = []
            rows = ["frame,elapsed_ms,frame_ms,draws"]
            elapsed = ordinal = 0
            for batch in ([10] * 500, second, third):
                self.assertEqual(sum(batch), 5000)
                for duration in batch:
                    ordinal += 1
                    elapsed += duration
                    if limit_ms is None or elapsed <= limit_ms:
                        rows.append(f"{ordinal},{elapsed:.3f},{duration:.3f},6")
                encoded = " ".join(str(10 * duration) for duration in batch)
                log.append(
                    timestamp(elapsed + 1) + f" INFO victory_gpu::framelog: frame times: {len(batch)} frames "
                    f"in 5.0 s (0 not kept): shortest 10.0 ms, median 10.0, longest 100.0; each (0.1 ms): {encoded}"
                )
                anchor = f"; frame CSV v1 frame={ordinal} elapsed_ms={elapsed + 2:.3f}" if csv else ""
                host = HOST if csv else HOST.replace("draws or dispatches", "without a host pipeline")
                log.append(timestamp(elapsed + 2) + host + anchor)
            if limit_ms is not None:
                log.insert(2, timestamp(8000) + " INFO victory_gpu::streamline: DLSS Frame Generation: "
                           "50 presents with it on, 2 off, 100 frames shown by it")
            config = None
            if csv:
                payload = ("\n".join(rows) + "\n").encode()
                (folder / "frames.csv").write_bytes(payload)
                config = {"frame_csv": "frames.csv", "frame_csv_sha256": sha256(payload).hexdigest()}
            (folder / "victory.log").write_text("\n".join(log) + "\n", encoding="utf-8")
            summary = folder / "summary.json"
            summary.write_text(json.dumps({"config": config, "switches": {}}), encoding="utf-8")
            subprocess.run(
                [POWERSHELL, "-NoProfile", "-NonInteractive", "-File", str(BENCH),
                 "-From", str(folder), "-Warmup", "2", "-Seconds", "5"],
                check=True, capture_output=True, text=True,
            )
            result = json.loads(summary.read_text(encoding="utf-8-sig"))
            markdown = (folder / "summary.md").read_text(encoding="utf-8-sig")
            return result, markdown

    def test_warmup_spikes_are_outside_the_window(self):
        result, _ = self.summarize([100] * 20 + [10] * 300, [10] * 500)
        self.assertEqual((result["frames"], result["p99_ms"], result["p999_ms"]), (500, 10, 10))
        self.assertEqual(result["frame_timing"]["coverage"], "complete")

    def test_end_spikes_are_inside_the_window(self):
        result, _ = self.summarize([10] * 500, [100] * 20 + [10] * 300)
        self.assertEqual((result["frames"], result["p99_ms"], result["p999_ms"]), (320, 100, 100))

    def test_missing_tail_withholds_percentiles(self):
        result, markdown = self.summarize([10] * 500, [100] * 20 + [10] * 300, limit_ms=12000)
        for name in ("frames", "p99_ms", "p999_ms", "low1_fps", "low01_fps"):
            self.assertIsNone(result[name], name)
        self.assertEqual(result["frame_timing"]["coverage"], "no frame CSV row beyond window end")
        self.assertEqual(result["framegen"]["frames_shown"], 100)
        self.assertIn("100 frames shown by it", markdown)

    def test_historical_folders_label_batch_selection(self):
        result, _ = self.summarize([100] * 20 + [10] * 300, [10] * 500, csv=False)
        self.assertEqual((result["frames"], result["p99_ms"]), (320, 100))
        self.assertEqual(result["frame_timing"]["source"], "legacy batch emission")


if __name__ == "__main__":
    unittest.main()
