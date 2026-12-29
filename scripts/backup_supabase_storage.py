import json
import os
import pathlib
import urllib.parse
import urllib.request

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SERVICE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
BUCKET = os.environ.get("STORAGE_BUCKET", "order-files")
DEST = pathlib.Path("backup/full/storage") / BUCKET
DEST.mkdir(parents=True, exist_ok=True)

BASE = f"{SUPABASE_URL}/storage/v1"
HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
}

def request_json(url, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(
        url, data=data, headers=HEADERS,
        method="POST" if data else "GET"
    )
    with urllib.request.urlopen(req, timeout=120) as response:
        return json.loads(response.read().decode())

def download_file(object_path, target):
    encoded = urllib.parse.quote(object_path, safe="/")
    url = f"{BASE}/object/{urllib.parse.quote(BUCKET, safe='')}/{encoded}"
    req = urllib.request.Request(url, headers=HEADERS)
    target.parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(req, timeout=180) as response:
        with open(target, "wb") as out:
            out.write(response.read())

def walk(prefix=""):
    offset = 0
    while True:
        payload = {
            "prefix": prefix,
            "limit": 100,
            "offset": offset,
            "sortBy": {"column": "name", "order": "asc"},
        }
        items = request_json(
            f"{BASE}/object/list/{urllib.parse.quote(BUCKET, safe='')}",
            payload
        )
        if not isinstance(items, list):
            raise RuntimeError(f"Unexpected Storage response: {items}")

        for item in items:
            name = item.get("name")
            if not name:
                continue

            full_path = f"{prefix.rstrip('/')}/{name}" if prefix else name

            if item.get("id") is None and item.get("metadata") is None:
                walk(full_path.rstrip("/") + "/")
            else:
                target = DEST.joinpath(*pathlib.PurePosixPath(full_path).parts)
                print(f"Downloading {full_path}")
                download_file(full_path, target)

        if len(items) < 100:
            break
        offset += len(items)

walk("")
print(f"Storage backup completed: {DEST}")
