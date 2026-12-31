#!/usr/bin/env python3
"""Comprueba que la CSP permite los bloques inline reales de site/dist/index.html.

blood-web inyecta un <script> y un <style> inline al generar la página. La CSP
los autoriza por hash SHA-256 (sin unsafe-inline). Si se actualiza blood-web o
cambia el shell, este script falla y dice qué hashes hay que poner en
rehab/http.blood y docker/nginx.conf.

Uso: python3 scripts/check_csp_hashes.py [ruta/index.html]
"""
from __future__ import annotations

import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INLINE_RE = re.compile(r"<(script|style)\b([^>]*)>(.*?)</\1>", re.S | re.I)
CSP_FILES = [ROOT / "rehab" / "http.blood", ROOT / "docker" / "nginx.conf"]


def hashes_for(html: str) -> list[tuple[str, str]]:
    out = []
    for tag, attrs, body in INLINE_RE.findall(html):
        if not body or "src=" in attrs.lower() or "nonce=" in attrs.lower():
            continue
        digest = hashlib.sha256(body.encode("utf-8")).digest()
        out.append((tag.lower(), "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"))
    return out


def main() -> int:
    html_path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "site" / "dist" / "index.html"
    if not html_path.exists():
        print(f"ERROR: no existe {html_path}; construye antes el sitio", file=sys.stderr)
        return 1
    html = html_path.read_text(encoding="utf-8")
    hashes = hashes_for(html)
    if not hashes:
        print(f"ERROR: no se encontraron bloques inline en {html_path}", file=sys.stderr)
        return 1
    errors: list[str] = []
    for tag, token in hashes:
        print(f"inline <{tag}> -> {token}")
    for csp_file in CSP_FILES:
        text = csp_file.read_text(encoding="utf-8")
        csp_lines = [line for line in text.splitlines() if "Content-Security-Policy" in line]
        csp_text = "\n".join(csp_lines)
        if "'unsafe-inline'" in csp_text:
            errors.append(f"{csp_file.relative_to(ROOT)}: la CSP contiene 'unsafe-inline'")
        for tag, token in hashes:
            if token not in csp_text:
                errors.append(f"{csp_file.relative_to(ROOT)}: falta {token} (inline <{tag}>)")
    if errors:
        print("ERRORES de CSP:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        print("Actualiza la CSP en rehab/http.blood y docker/nginx.conf con los hashes de arriba.", file=sys.stderr)
        return 1
    print(f"OK: {len(hashes)} hashes inline presentes y sin unsafe-inline en {len(CSP_FILES)} ficheros CSP")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
