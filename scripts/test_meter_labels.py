"""Exercise both frame-log readers with historical and current meter labels."""

from datetime import datetime, timedelta, timezone
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

SCRIPTS = Path(__file__).resolve().parent
POWERSHELL = os.environ.get("POWERSHELL") or shutil.which("pwsh") or shutil.which("powershell")


def write_log(directory):
    styles = (
        ("on the GPU", "without a host pipeline", "being made"),
        ("on the GPU", "draws or dispatches", "being made"),
        ("ms submitting/settling wall time", "direct draws or dispatches/frame", "pipeline jobs outstanding"),
    )
    start = datetime(2026, 12, 2, tzinfo=timezone.utc)
    lines = []
    for index in range(14):
        stamp = (start + timedelta(seconds=5 * index)).strftime("%Y-%m-%dT%H:%M:%SZ")
        submit, dropped, outstanding = styles[index % len(styles)]
        lines.append(
            f"{stamp} INFO victory_gpu::host: 4.0 fps, 250.0 ms/frame "
            "(20.0 preparing: copies 12.5 ms 84.0 MB, textures 2.1 ms 4.1 MB; "
            f"39.0 {submit}; 2.0 copying back 3.5 MB), 3500 draws/frame, "
            f"dropped 45 {dropped} ({index % 3} {outstanding})"
        )
    log = directory / "victory.log"
    log.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return log


class MeterLabelsTest(unittest.TestCase):
    def test_python_keeps_old_and_current_frame_samples(self):
        with tempfile.TemporaryDirectory() as temp:
            log = write_log(Path(temp))
            result = subprocess.check_output(
                [sys.executable, SCRIPTS / "summarize-frame-log.py", log, "--end", "65"],
                text=True,
            )
        report = json.loads(result)
        self.assertEqual(report["samples"], 13)
        self.assertEqual(report["median_frame_ms"], 250)
        self.assertEqual(report["slow_samples_with_zero_pipelines_building"], 5)

    @unittest.skipUnless(POWERSHELL, "PowerShell is required")
    def test_benchmark_keeps_the_existing_metric_keys(self):
        with tempfile.TemporaryDirectory() as temp:
            directory = Path(temp)
            write_log(directory)
            summary = directory / "summary.json"
            summary.write_text('{"label":"test window","exit":0}', encoding="utf-8")
            result = subprocess.run(
                [POWERSHELL, "-NoLogo", "-NoProfile", "-File", SCRIPTS / "bench.ps1",
                 "-From", directory, "-Warmup", "0", "-Seconds", "60"],
                text=True,
                capture_output=True,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            report = json.loads(summary.read_text(encoding="utf-8-sig"))
        self.assertEqual(report["lines"], 13)
        self.assertEqual(report["median"]["gpu"], 39)
        self.assertEqual(report["median"]["dropped"], 45)
        self.assertEqual(report["median"]["making"], 1)


if __name__ == "__main__":
    unittest.main()
