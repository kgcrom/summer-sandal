# /// script
# requires-python = ">=3.11"
# ///
"""wiki/visual/ 의 조작 페이지를 헤드리스 크롬으로 열어 점검한다.

실행: uv run scripts/check_visual.py [파일 ...]

- 스크롤 엔진(scrolly.js)을 쓰는 페이지는 주소 끝에 #check-all 을 붙여 연다.
  엔진이 실험 조합을 모두 만들어 보고 규칙 위반을 [scrolly] 경고로 남긴다.
- JS 오류(Uncaught)나 [scrolly] 경고가 하나라도 있으면 실패한다.
- 엔진 페이지인데 [scrolly-done] 이 없으면 점검이 끝까지 돌지 않은 것이다. 실패한다.
- 크롬 경로는 환경 변수 CHROME 으로 바꾼다.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")


def check(page: Path) -> list[str]:
    scrolly = "scrolly.js" in page.read_text(encoding="utf-8")
    url = page.resolve().as_uri() + ("#check-all" if scrolly else "")
    run = subprocess.run(
        [CHROME, "--headless=new", "--disable-gpu", "--enable-logging=stderr", "--v=0",
         "--allow-file-access-from-files", "--virtual-time-budget=5000", "--dump-dom", url],
        capture_output=True, text=True, timeout=60,
    )
    log = run.stderr.splitlines()
    bad = [line.split("CONSOLE", 1)[-1].strip() for line in log if "[scrolly]" in line or "Uncaught" in line]
    if scrolly and not any("[scrolly-done]" in line for line in log):
        bad.append("점검이 끝나지 않았다 ([scrolly-done] 없음)")
    return bad


def main() -> int:
    pages = [Path(a) for a in sys.argv[1:]] or sorted((ROOT / "wiki" / "visual").glob("*.html"))
    if not Path(CHROME).exists():
        print(f"크롬이 없다: {CHROME}", file=sys.stderr)
        return 1
    failed = 0
    for page in pages:
        bad = check(page)
        print(("실패 " if bad else "통과 ") + str(page.relative_to(ROOT) if page.is_relative_to(ROOT) else page))
        for b in bad:
            print("  " + b)
        failed += bool(bad)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
