"""Upload files to the QuoteEasy Gumroad product. Uses GUMROAD_ACCESS_TOKEN."""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

PRODUCT_ID = "gSMo0BaLHXxch5d2YJrBFg=="
API = "https://api.gumroad.com/v2"


def request(method: str, path: str, data: dict | list | None = None, raw: bytes | None = None, headers: dict | None = None):
    url = path if path.startswith("http") else f"{API}{path}"
    body = raw
    hdrs = headers.copy() if headers else {}
    if data is not None:
        body = urllib.parse.urlencode(data, doseq=True).encode()
        hdrs.setdefault("Content-Type", "application/x-www-form-urlencoded")
    req = urllib.request.Request(url, data=body, method=method, headers=hdrs)
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            etag = resp.headers.get("ETag")
            payload = resp.read()
            try:
                parsed = json.loads(payload.decode() or "{}")
            except json.JSONDecodeError:
                parsed = {}
            return resp.status, parsed, etag
    except urllib.error.HTTPError as e:
        err = e.read().decode("utf-8", errors="replace")
        raise SystemExit(f"{method} {url} -> {e.code} {err[:800]}") from e


def upload_file(token: str, path: Path) -> str:
    size = path.stat().st_size
    status, presign, _ = request(
        "POST",
        "/files/presign",
        {"access_token": token, "filename": path.name, "file_size": str(size)},
    )
    if not presign.get("success"):
        raise SystemExit(f"presign failed: {presign}")
    upload_id = presign["upload_id"]
    key = presign["key"]
    file_url = presign["file_url"]
    parts_out = []
    blob = path.read_bytes()
    # One part for files under 100 MB
    part = presign["parts"][0]
    put_req = urllib.request.Request(part["presigned_url"], data=blob, method="PUT")
    put_req.add_unredirected_header("Content-Type", "application/octet-stream")
    with urllib.request.urlopen(put_req, timeout=180) as resp:
        etag = resp.headers.get("ETag") or resp.headers.get("etag")
        if not etag:
            raise SystemExit("S3 PUT missing ETag")
        parts_out.append(("parts[][part_number]", str(part["part_number"])))
        parts_out.append(("parts[][etag]", etag.strip('"')))
    complete_data = [
        ("access_token", token),
        ("upload_id", upload_id),
        ("key", key),
        *parts_out,
    ]
    status, complete, _ = request("POST", "/files/complete", complete_data)
    if not complete.get("success"):
        raise SystemExit(f"complete failed: {complete}")
    return complete.get("file_url") or file_url


def main() -> None:
    token = os.environ.get("GUMROAD_ACCESS_TOKEN", "").strip()
    if not token:
        raise SystemExit("Set GUMROAD_ACCESS_TOKEN")
    root = Path(__file__).resolve().parents[1]
    files = [
        root / "release" / "QuoteEasy-1.0.0-web.zip",
        root / "release" / "GETTING-STARTED.txt",
    ]
    urls = []
    for path in files:
        if not path.exists():
            raise SystemExit(f"missing {path}")
        print(f"uploading {path.name} ({path.stat().st_size} bytes)")
        url = upload_file(token, path)
        print(f"  -> {url[:80]}...")
        urls.append(url)

    data = [("access_token", token)]
    for url in urls:
        data.append(("files[][url]", url))
    status, updated, _ = request("PUT", f"/products/{PRODUCT_ID}", data)
    if not updated.get("success"):
        raise SystemExit(f"attach failed: {updated}")
    attached = updated.get("product", {}).get("files") or []
    print("attached:")
    for f in attached:
        print(f"  {f.get('name')} ({f.get('size')} bytes)")


if __name__ == "__main__":
    main()
