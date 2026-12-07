set -euo pipefail
python3 - <<'PY'
import sqlite3
with sqlite3.connect('file:/opt/paystrax/data/operations.sqlite?mode=ro', uri=True) as db:
    for email, role in db.execute("SELECT email, role FROM admins ORDER BY role, email"):
        print(f"{role}: {email}")
PY
