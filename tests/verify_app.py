"""
Automated verification & API smoke tests for The Pocket Info - Sales OS.

Verifies:
1. Required application files and clean demo database integrity (no test artifacts or leaked secrets).
2. Standalone Next.js + Prisma server startup in an isolated temporary SQLite database.
3. HTTP 200 responses across all primary read endpoints and CSV export.
4. End-to-end Lead create -> read -> delete persistence against SQLite.
"""

import base64
import json
import os
import shutil
import socket
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP_DIR = ROOT / "resources" / "app"
SERVER_DIR = APP_DIR / "server"
MAIN_JS = APP_DIR / "main.js"
SERVER_JS = SERVER_DIR / "server.js"
SCHEMA_PRISMA = SERVER_DIR / "prisma" / "schema.prisma"
DEMO_DB = SERVER_DIR / "db" / "custom.db"
SALESOS_EXE = ROOT / "SalesOS.exe"
PRISMA_ENGINE = SERVER_DIR / "node_modules" / ".prisma" / "client" / "query_engine-windows.dll.node"


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def test_static_files_and_clean_db() -> None:
    for required in [MAIN_JS, SERVER_JS, SCHEMA_PRISMA]:
        assert required.exists(), f"Missing required file: {required}"

    # Ensure no sensitive config files exist inside the project tree
    for forbidden in [ROOT / ".env", ROOT / ".z-ai-config", SERVER_DIR / ".env", SERVER_DIR / ".z-ai-config"]:
        assert not forbidden.exists(), f"Forbidden secret/config file present: {forbidden}"

    if DEMO_DB.exists():
        conn = sqlite3.connect(str(DEMO_DB))
        try:
            cur = conn.cursor()
            integrity = cur.execute("PRAGMA integrity_check").fetchone()[0]
            assert integrity == "ok", f"SQLite integrity check failed: {integrity}"
            test_leads = cur.execute(
                "SELECT code FROM Lead WHERE code IN ('LD-000015', 'LD-000016') OR contactName LIKE '%Smoke Test%' OR contactName LIKE '%E2E Test%'"
            ).fetchall()
            assert not test_leads, f"Test leads remain in bundled demo DB: {test_leads}"
            audit_cnt = cur.execute("SELECT COUNT(*) FROM AuditLog").fetchone()[0]
            assert audit_cnt == 0, f"Unexpected AuditLog entries in clean demo DB: {audit_cnt}"
        finally:
            conn.close()
    print("[PASS] Static files, secret absence, and clean DB checks passed.")


def test_runtime_server() -> None:
    if not (SALESOS_EXE.exists() and (SERVER_DIR / ".next-salesos").exists() and DEMO_DB.exists()):
        print("[SKIP] Portable runtime binaries not present; skipping live server smoke tests.")
        return

    port = free_port()
    base = f"http://127.0.0.1:{port}"

    with tempfile.TemporaryDirectory(prefix="salesos-test-") as tmpdir:
        tmp_db = Path(tmpdir) / "test_custom.db"
        shutil.copy2(DEMO_DB, tmp_db)

        env = os.environ.copy()
        env["ELECTRON_RUN_AS_NODE"] = "1"
        env["NODE_ENV"] = "production"
        env["ELECTRON_NO_ATTACH_CONSOLE"] = "1"
        env["PORT"] = str(port)
        env["HOSTNAME"] = "127.0.0.1"
        env["DATABASE_URL"] = "file:" + str(tmp_db).replace("\\", "/")
        if PRISMA_ENGINE.exists():
            env["PRISMA_QUERY_ENGINE_LIBRARY"] = str(PRISMA_ENGINE)

        log_file = Path(tmpdir) / "server.log"
        with open(log_file, "wb") as lf:
            proc = subprocess.Popen(
                [str(SALESOS_EXE), "server.js"],
                cwd=str(SERVER_DIR),
                env=env,
                stdout=lf,
                stderr=subprocess.STDOUT,
            )
        try:
            # Wait for readiness
            deadline = time.time() + 20
            ready = False
            while time.time() < deadline:
                if proc.poll() is not None:
                    raise AssertionError(f"Server exited early ({proc.returncode}); check {log_file}")
                try:
                    with urllib.request.urlopen(base + "/api/settings", timeout=2) as r:
                        if r.status == 200:
                            ready = True
                            break
                except Exception:
                    time.sleep(0.25)
            assert ready, "Timed out waiting for local CRM server"

            # Verify primary endpoints
            endpoints = [
                "/api/settings",
                "/api/dashboard",
                "/api/leads",
                "/api/companies",
                "/api/contacts",
                "/api/opportunities",
                "/api/pipeline-stages",
                "/api/quotations",
                "/api/services",
                "/api/service-categories",
                "/api/packages",
                "/api/followups",
                "/api/tasks",
                "/api/customers",
                "/api/projects",
                "/api/payments",
                "/api/payments/summary",
                "/api/email-templates",
                "/api/reports",
                "/api/activities",
                "/api/search?search=BlueRock",
            ]
            for ep in endpoints:
                with urllib.request.urlopen(base + ep, timeout=10) as r:
                    assert r.status == 200, f"{ep} returned HTTP {r.status}"
                    payload = json.loads(r.read().decode("utf-8"))
                    assert payload.get("ok") is True, f"{ep} returned ok!=True: {payload}"

            # Verify CSV export
            with urllib.request.urlopen(base + "/api/leads/export", timeout=10) as r:
                csv_text = r.read().decode("utf-8")
                assert r.status == 200 and "contactName" in csv_text or "BlueRock" in csv_text

            # Verify CRUD persistence (create -> fetch -> delete)
            req = urllib.request.Request(
                base + "/api/leads",
                data=json.dumps({"contactName": "CI Smoke Lead", "businessName": "CI Smoke Co", "source": "Manual Entry"}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as r:
                created = json.loads(r.read().decode("utf-8"))
                assert created.get("ok") is True
                lead_id = created["data"]["id"]

            with urllib.request.urlopen(base + f"/api/leads/{lead_id}", timeout=10) as r:
                fetched = json.loads(r.read().decode("utf-8"))
                assert fetched.get("ok") is True and fetched["data"]["contactName"] == "CI Smoke Lead"

            del_req = urllib.request.Request(base + f"/api/leads/{lead_id}", method="DELETE")
            with urllib.request.urlopen(del_req, timeout=10) as r:
                deleted = json.loads(r.read().decode("utf-8"))
                assert deleted.get("ok") is True

            # Verify AI Assistant offline fallback (when .z-ai-config is absent)
            ai_req = urllib.request.Request(
                base + "/api/ai/chat",
                data=json.dumps({"question": "Which leads should I contact today?"}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(ai_req, timeout=10) as r:
                ai_res = json.loads(r.read().decode("utf-8"))
                assert ai_res.get("ok") is True and ai_res["data"].get("reply"), f"Unexpected AI reply: {ai_res}"

            # Verify Windows-safe SQLite database backup & restore without EPERM lock
            with urllib.request.urlopen(base + "/api/settings/backup", timeout=10) as r:
                backup_bytes = r.read()
                assert backup_bytes.startswith(b"SQLite format 3"), "Invalid backup header"

            restore_req = urllib.request.Request(
                base + "/api/settings/restore",
                data=json.dumps({"data": base64.b64encode(backup_bytes).decode("ascii")}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(restore_req, timeout=10) as r:
                restore_res = json.loads(r.read().decode("utf-8"))
                assert restore_res.get("ok") is True and restore_res["data"].get("restored") is True, restore_res

            # Verify Prisma works immediately after live restore
            with urllib.request.urlopen(base + "/api/leads", timeout=10) as r:
                after_restore = json.loads(r.read().decode("utf-8"))
                assert after_restore.get("ok") is True

            print(f"[PASS] Verified {len(endpoints)} API endpoints, CSV export, SQLite CRUD, AI offline mode, and live DB restore.")
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait(timeout=5)


def test_mcp_server() -> None:
    mcp_entry = ROOT / "mcp-server" / "index.mjs"
    assert mcp_entry.exists(), f"Missing MCP entrypoint: {mcp_entry}"
    assert (ROOT / "mcp-server" / "index.ts").exists(), "Missing mcp-server/index.ts"

    if not (SALESOS_EXE.exists() and DEMO_DB.exists()):
        print("[SKIP] Portable runtime binaries not present; skipping live MCP stdio test.")
        return

    with tempfile.TemporaryDirectory(prefix="salesos-mcp-") as tmpdir:
        tmp_db = Path(tmpdir) / "mcp_custom.db"
        shutil.copy2(DEMO_DB, tmp_db)

        env = os.environ.copy()
        env["ELECTRON_RUN_AS_NODE"] = "1"
        env["DATABASE_URL"] = "file:" + str(tmp_db).replace("\\", "/")
        if PRISMA_ENGINE.exists():
            env["PRISMA_QUERY_ENGINE_LIBRARY"] = str(PRISMA_ENGINE)

        requests = "\n".join([
            json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "test", "version": "1.0"}}}),
            json.dumps({"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}),
            json.dumps({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "get_crm_summary", "arguments": {}}}),
            json.dumps({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "create_lead", "arguments": {"contactName": "MCP Verify Lead", "businessName": "MCP Verify Co"}}}),
        ]) + "\n"

        proc = subprocess.run(
            [str(SALESOS_EXE), str(mcp_entry)],
            input=requests,
            text=True,
            capture_output=True,
            env=env,
            timeout=20,
        )
        assert proc.returncode == 0, f"MCP server failed ({proc.returncode}): {proc.stderr}"
        lines = [json.loads(line) for line in proc.stdout.strip().splitlines() if line.strip()]
        assert len(lines) == 4, f"Expected 4 JSON-RPC responses, got {len(lines)}: {lines}"
        assert lines[0]["result"]["serverInfo"]["name"] == "pocket-info-salesos"
        assert len(lines[1]["result"]["tools"]) >= 13
        summary = json.loads(lines[2]["result"]["content"][0]["text"])
        assert summary["leads"] == 14, f"Unexpected MCP summary: {summary}"
        created = json.loads(lines[3]["result"]["content"][0]["text"])
        assert created["code"] == "LD-000015", f"Unexpected MCP lead: {created}"

        # Confirm MCP activity + audit log written
        conn = sqlite3.connect(str(tmp_db))
        try:
            act_cnt = conn.execute("SELECT COUNT(*) FROM Activity WHERE source='mcp'").fetchone()[0]
            aud_cnt = conn.execute("SELECT COUNT(*) FROM AuditLog WHERE source='mcp'").fetchone()[0]
            assert act_cnt == 1 and aud_cnt == 1, f"Expected MCP audit logs, got activity={act_cnt}, audit={aud_cnt}"
        finally:
            conn.close()
    print("[PASS] Verified local MCP stdio server (initialize, tools/list, get_crm_summary, create_lead, MCP audit logging).")


if __name__ == "__main__":
    test_static_files_and_clean_db()
    test_runtime_server()
    test_mcp_server()
