"""Backup and cleanly reset local development data in BriefReady's SQLite database.

Preserves all tables, schemas, indexes, and application code.
"""

from datetime import datetime, timezone
from pathlib import Path
import shutil
import sqlite3

BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_DIR = BACKEND_DIR.parent

CANDIDATE_DB_PATHS = [
    BACKEND_DIR / "briefready.db",
    REPO_DIR / "briefready.db",
]

TABLES_IN_DELETE_ORDER = [
    "execution_reports",
    "reanalysis_results",
    "client_responses",
    "form_questions",
    "clarification_forms",
    "clarification_questions",
    "missing_information",
    "requirements",
    "projects",
    "user_sessions",
    "users",
]


def find_db_path() -> Path:
    for path in CANDIDATE_DB_PATHS:
        if path.exists():
            return path
    raise FileNotFoundError(
        "No local briefready.db found in backend/ or repository root."
    )


def backup_and_reset() -> None:
    db_path = find_db_path()
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    backup_path = db_path.with_name(f"{db_path.name}.backup-{timestamp}")
    shutil.copy2(db_path, backup_path)
    print(f"[Backup] Created: {backup_path}")

    conn = sqlite3.connect(db_path)
    try:
        conn.execute("PRAGMA foreign_keys=ON;")
        existing_tables = {
            row[0]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table'"
            ).fetchall()
        }

        print("[Inspect] Existing row counts before reset:")
        for table in TABLES_IN_DELETE_ORDER:
            if table in existing_tables:
                count = conn.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
                print(f"  - {table}: {count}")

        with conn:
            for table in TABLES_IN_DELETE_ORDER:
                if table in existing_tables:
                    conn.execute(f"DELETE FROM {table};")
            if "sqlite_sequence" in existing_tables:
                conn.execute("DELETE FROM sqlite_sequence;")

        print("[Reset] Local development data cleared; schema preserved.")
    finally:
        conn.close()


if __name__ == "__main__":
    backup_and_reset()
