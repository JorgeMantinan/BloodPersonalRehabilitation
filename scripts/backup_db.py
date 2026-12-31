#!/usr/bin/env python3
"""Backup, verificación y restauración de data/rehab.db con la API de sqlite3.

Uso:
  python scripts/backup_db.py backup  [--source data/rehab.db] [--dest-dir data/backups]
  python scripts/backup_db.py verify  --file data/backups/rehab-YYYYMMDD-HHMMSS.db
  python scripts/backup_db.py restore --file BACKUP [--target data/rehab.db] [--force]

El backup usa sqlite3.Connection.backup (consistente aunque el servidor esté
escribiendo). La restauración exige --force, hace un backup de seguridad del
destino si existe y escribe de forma atómica; para restaurar la BD real para
antes el servidor de Rehab.
"""
from __future__ import annotations

import argparse
import os
import sqlite3
import sys
import tempfile
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = ROOT / "data" / "rehab.db"
DEFAULT_DEST_DIR = ROOT / "data" / "backups"
REQUIRED_TABLES = {
    "exercises",
    "sessions",
    "set_records",
    "symptoms",
    "reminders",
    "settings",
    "push_subscriptions",
    "bugs",
}


def connect_ro(path: Path, timeout: float = 2.0) -> sqlite3.Connection:
    uri = "file:" + path.resolve().as_posix() + "?mode=ro"
    conn = sqlite3.connect(uri, uri=True, timeout=timeout)
    conn.row_factory = sqlite3.Row
    return conn


def stats(conn: sqlite3.Connection) -> dict[str, int]:
    tables = [
        r[0]
        for r in conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        )
    ]
    return {t: conn.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0] for t in tables}


def integrity(conn: sqlite3.Connection) -> list[str]:
    return [r[0] for r in conn.execute("PRAGMA integrity_check")]


def unlink_sidecars(path: Path, strict: bool = False) -> None:
    for suffix in ("-wal", "-shm", "-journal"):
        try:
            Path(str(path) + suffix).unlink(missing_ok=True)
        except OSError:
            if strict:
                raise


def copy_db(src_path: Path, dst_path: Path, label: str = "backup") -> None:
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_fd, tmp_name = tempfile.mkstemp(prefix=dst_path.name + ".", suffix=".tmp", dir=dst_path.parent)
    os.close(tmp_fd)
    tmp = Path(tmp_name)
    try:
        src = connect_ro(src_path)
        try:
            # Comprueba que la fuente se puede leer antes de entrar en backup():
            # el servidor Blood puede mantener la BD bloqueada mientras corre.
            src.execute("SELECT count(*) FROM sqlite_master").fetchone()
            dst = sqlite3.connect(tmp)
            try:
                src.backup(dst)
                dst.commit()
                # El backup hereda el modo WAL del origen; se pasa a DELETE para
                # que la copia sea un único .db autocontenido (sin -wal/-shm).
                dst.execute("PRAGMA journal_mode=DELETE")
            finally:
                dst.close()
        finally:
            src.close()
        # Verifica el temporal antes de publicarlo.
        check = connect_ro(tmp)
        try:
            msgs = integrity(check)
            if msgs != ["ok"]:
                raise RuntimeError(f"integridad del backup: {'; '.join(msgs)}")
            counts = stats(check)
        finally:
            check.close()
        unlink_sidecars(tmp)
        os.replace(tmp, dst_path)
        unlink_sidecars(dst_path, strict=True)
        if dst_path.parent.exists():
            try:
                dir_fd = os.open(dst_path.parent, os.O_RDONLY)
                try:
                    os.fsync(dir_fd)
                finally:
                    os.close(dir_fd)
            except OSError:
                pass
        print(f"OK {label}: {dst_path} ({dst_path.stat().st_size} bytes)")
        print("   tablas: " + ", ".join(f"{k}={v}" for k, v in counts.items()))
    finally:
        if tmp.exists():
            tmp.unlink()
        unlink_sidecars(tmp)


def cmd_backup(args: argparse.Namespace) -> int:
    source = Path(args.source)
    if not source.exists():
        print(f"ERROR: no existe {source}", file=sys.stderr)
        return 1
    dest_dir = Path(args.dest_dir)
    dest_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    dest = dest_dir / f"rehab-{stamp}.db"
    n = 1
    while dest.exists():
        dest = dest_dir / f"rehab-{stamp}-{n}.db"
        n += 1
    try:
        copy_db(source, dest)
    except (sqlite3.Error, OSError, RuntimeError) as exc:
        print(
            f"ERROR al leer {source}: {exc}. Si Rehab está en marcha, páralo con el icono Rehab "
            "y repite el backup (el servidor mantiene la BD bloqueada).",
            file=sys.stderr,
        )
        return 1
    return 0


def cmd_verify(args: argparse.Namespace) -> int:
    path = Path(args.file)
    if not path.exists():
        print(f"ERROR: no existe {path}", file=sys.stderr)
        return 1
    conn = connect_ro(path)
    try:
        msgs = integrity(conn)
        counts = stats(conn)
    finally:
        conn.close()
    if msgs != ["ok"]:
        print("ERROR integridad: " + "; ".join(msgs), file=sys.stderr)
        return 1
    missing = sorted(REQUIRED_TABLES - set(counts))
    if missing:
        print("ERROR: faltan tablas: " + ", ".join(missing), file=sys.stderr)
        return 1
    print(f"OK verify: {path} ({path.stat().st_size} bytes)")
    print("   tablas: " + ", ".join(f"{k}={v}" for k, v in counts.items()))
    return 0


def cmd_restore(args: argparse.Namespace) -> int:
    backup = Path(args.file)
    target = Path(args.target)
    if not backup.exists():
        print(f"ERROR: no existe el backup {backup}", file=sys.stderr)
        return 1
    if not args.force:
        print("ERROR: restore sobrescribe el destino; pasa --force y para antes el servidor de Rehab", file=sys.stderr)
        return 1
    # Verifica el backup origen antes de tocar el destino.
    conn = connect_ro(backup)
    try:
        msgs = integrity(conn)
        if msgs != ["ok"]:
            print("ERROR: backup corrupto: " + "; ".join(msgs), file=sys.stderr)
            return 1
    finally:
        conn.close()
    if target.exists():
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        safety = target.parent / "backups" / f"pre-restore-{stamp}.db"
        copy_db(target, safety)
        print(f"Backup de seguridad del destino: {safety}")
    try:
        copy_db(backup, target, "restore")
    except (OSError, RuntimeError, sqlite3.Error) as exc:
        print(f"ERROR al restaurar {target} (¿está el servidor en marcha?): {exc}", file=sys.stderr)
        return 1
    conn = connect_ro(target)
    try:
        msgs = integrity(conn)
        counts = stats(conn)
    finally:
        conn.close()
    if msgs != ["ok"]:
        print("ERROR: integridad tras restore: " + "; ".join(msgs), file=sys.stderr)
        return 1
    print(f"OK restore: {target} <- {backup}")
    print("   tablas: " + ", ".join(f"{k}={v}" for k, v in counts.items()))
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_backup = sub.add_parser("backup")
    p_backup.add_argument("--source", default=str(DEFAULT_SOURCE))
    p_backup.add_argument("--dest-dir", default=str(DEFAULT_DEST_DIR))
    p_backup.set_defaults(func=cmd_backup)
    p_verify = sub.add_parser("verify")
    p_verify.add_argument("--file", required=True)
    p_verify.set_defaults(func=cmd_verify)
    p_restore = sub.add_parser("restore")
    p_restore.add_argument("--file", required=True)
    p_restore.add_argument("--target", default=str(DEFAULT_SOURCE))
    p_restore.add_argument("--force", action="store_true")
    p_restore.set_defaults(func=cmd_restore)
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
