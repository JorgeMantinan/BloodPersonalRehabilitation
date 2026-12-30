#!/usr/bin/env python3
"""Política SCA/SBOM para las dependencias Blood (no cubiertas por Dependabot/OSV).

- Verifica que todo LockedDep de package.lock tenga URL https, commit SHA-1 de 40
  hex y hash blake3, y que los Dep con Git en los package.blood estén fijados por
  rev (40 hex) y no por rama flotante.
- Genera sbom.blood.cdx.json (CycloneDX 1.5) con las dependencias y el JS vendorizado.
Salida: exit 0 si todo está fijado; 1 si algo falla. Sin dependencias externas.
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEX40 = re.compile(r"^[0-9a-f]{40}$")
LOCKED = re.compile(r"LockedDep\s*\{(.*?)\}", re.S)
FIELD = re.compile(r'(\w+)\s*:\s*"([^"]*)"')
DEP_BLOCK = re.compile(r"Dep\s*\{(.*?)\}", re.S)


def parse_locked(text: str) -> list[dict[str, str]]:
    deps = []
    for body in LOCKED.findall(text):
        fields = dict(FIELD.findall(body))
        if fields:
            deps.append(fields)
    return deps


def main() -> int:
    errors: list[str] = []
    lock_path = ROOT / "package.lock"
    lock_text = lock_path.read_text(encoding="utf-8")
    locked = parse_locked(lock_text)
    if not locked:
        print("ERROR: no se encontraron LockedDep en package.lock", file=sys.stderr)
        return 1
    seen: set[str] = set()
    components = []
    for dep in locked:
        name = dep.get("name", "")
        url = dep.get("url", "")
        commit = dep.get("commit", "")
        digest = dep.get("hash", "")
        path = dep.get("path", "")
        if not name or name in seen:
            errors.append(f"package.lock: nombre vacío o duplicado ({name!r})")
        seen.add(name)
        if not url.startswith("https://"):
            errors.append(f"{name}: url no https ({url!r})")
        if not HEX40.match(commit):
            errors.append(f"{name}: commit no fijado a 40 hex ({commit!r})")
        if not digest.startswith("blake3:"):
            errors.append(f"{name}: falta hash blake3 ({digest!r})")
        components.append({
            "type": "library",
            "bom-ref": f"blood:{name}@{commit[:12]}",
            "name": name,
            "version": dep.get("version", "0.0.0"),
            "purl": f"pkg:github/{_github_slug(url)}@{commit}" + (f"#path={path}" if path else ""),
            "properties": [
                {"name": "blood:url", "value": url},
                {"name": "blood:commit", "value": commit},
                {"name": "blood:path", "value": path},
                {"name": "blood:hash", "value": digest},
                {"name": "blood:ref", "value": dep.get("ref", "")},
                {"name": "blood:test_only", "value": dep.get("test_only", "false")},
            ],
        })
    # Los package.blood con Dep Git deben fijar rev (no branch)
    for pkg in ("webapp/package.blood", "site/package.blood", "rehab/package.blood"):
        p = ROOT / pkg
        if not p.exists():
            continue
        text = p.read_text(encoding="utf-8")
        for body in DEP_BLOCK.findall(text):
            if "url:" not in body:
                continue
            if re.search(r"\bbranch\s*:", body):
                errors.append(f"{pkg}: Dep con branch flotante")
            revs = FIELD.findall(body)
            rev = next((v for k, v in revs if k == "rev"), "")
            if not HEX40.match(rev):
                errors.append(f"{pkg}: Dep Git sin rev de 40 hex ({rev!r})")
    # JS vendorizado: dejar constancia y hash en el SBOM
    vendor = ROOT / "site/vendor/blood-dom.min.js"
    if not vendor.exists():
        errors.append("falta site/vendor/blood-dom.min.js")
    else:
        sha = hashlib.sha256(vendor.read_bytes()).hexdigest()
        components.append({
            "type": "file",
            "bom-ref": f"file:site/vendor/blood-dom.min.js@sha256:{sha}",
            "name": "blood-dom.min.js",
            "version": "vendored",
            "hashes": [{"alg": "SHA-256", "content": sha}],
            "properties": [{"name": "path", "value": "site/vendor/blood-dom.min.js"}],
        })
    sbom = {
        "bomFormat": "CycloneDX",
        "specVersion": "1.5",
        "version": 1,
        "metadata": {
            "tools": [{"vendor": "rehab", "name": "check_blood_deps.py", "version": "1"}],
            "component": {"type": "application", "name": "BloodPersonalRehabilitation"},
        },
        "components": components,
    }
    out = ROOT / "sbom.blood.cdx.json"
    out.write_text(json.dumps(sbom, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SCA Blood: {len(locked)} dependencias fijadas; SBOM -> {out.name}")
    for dep in locked:
        print(f"  {dep['name']:<10} {dep.get('url','')} @ {dep.get('commit','')[:12]} ({dep.get('path','')})")
    if errors:
        print("Errores de política SCA:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1
    print("OK: todas las dependencias Blood están fijadas por commit/rev y con hash.")
    return 0


def _github_slug(url: str) -> str:
    m = re.search(r"github\.com[/:]([^/]+/[^/.]+)", url)
    return m.group(1) if m else "unknown"


if __name__ == "__main__":
    raise SystemExit(main())
