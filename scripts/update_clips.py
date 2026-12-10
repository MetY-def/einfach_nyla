"""Holt die neuesten Twitch-Clips und speichert sie in data/clips.json.

Twitch liefert Clips standardmäßig nach Aufrufen sortiert (nicht nach Datum). Damit auch ganz frische Clips
dabei sind, werden sie nach Zeiträumen abgefragt (30 Tage, sonst 90, 365 und alle Zeit).
Zugangsdaten kommen aus den GitHub-Secrets TWITCH_CLIENT_ID und TWITCH_CLIENT_SECRET.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

BROADCASTER_ID = "663021487"
MAX_CLIPS = 100          # so viele (die neuesten) Clips landen in der Datei
MIN_CLIPS = 40           # reichen die Clips eines Zeitraums nicht, wird der Zeitraum größer
WINDOWS_DAYS = [30, 90, 365, 3650]
OUT = "data/clips.json"
KEEP = ("id", "title", "url", "thumbnail_url", "duration", "view_count", "created_at")


def request_json(url, headers=None, data=None):
    req = urllib.request.Request(url, headers=headers or {}, data=data, method="POST" if data is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Twitch antwortet mit Fehler {e.code}: {e.read().decode('utf-8', 'ignore')[:200]}")


def iso(d):
    return d.strftime("%Y-%m-%dT%H:%M:%SZ")


def fetch_window(headers, start, end, max_pages=5):
    clips, cursor = [], None
    for _ in range(max_pages):
        q = {"broadcaster_id": BROADCASTER_ID, "first": 100, "started_at": iso(start), "ended_at": iso(end)}
        if cursor:
            q["after"] = cursor
        res = request_json("https://api.twitch.tv/helix/clips?" + urllib.parse.urlencode(q), headers)
        if "data" not in res:
            raise SystemExit("Unerwartete Antwort von Twitch: " + json.dumps(res)[:200])
        clips += res["data"]
        cursor = (res.get("pagination") or {}).get("cursor")
        if not cursor:
            break
    return clips


def main():
    cid, secret = os.environ.get("TWITCH_CLIENT_ID", "").strip(), os.environ.get("TWITCH_CLIENT_SECRET", "").strip()
    if not cid or not secret:
        raise SystemExit("Die GitHub-Secrets TWITCH_CLIENT_ID und TWITCH_CLIENT_SECRET fehlen "
                         "(Settings > Secrets and variables > Actions > Secrets).")
    tok = request_json("https://id.twitch.tv/oauth2/token", data=urllib.parse.urlencode(
        {"client_id": cid, "client_secret": secret, "grant_type": "client_credentials"}).encode())
    if "access_token" not in tok:
        raise SystemExit("Kein Zugriffstoken von Twitch: " + str(tok.get("message", tok)))
    headers = {"Client-ID": cid, "Authorization": "Bearer " + tok["access_token"]}

    now = datetime.now(timezone.utc)
    clips = []
    for days in WINDOWS_DAYS:
        clips = fetch_window(headers, now - timedelta(days=days), now)
        if len(clips) >= MIN_CLIPS:
            break
    clips.sort(key=lambda c: c["created_at"], reverse=True)
    clips = [{k: c.get(k) for k in KEEP} for c in clips[:MAX_CLIPS]]

    old = {}
    if os.path.exists(OUT):
        try:
            old = json.load(open(OUT, encoding="utf-8"))
        except ValueError:
            old = {}
    old_ids = [c["id"] for c in old.get("data", [])]
    age_ok = False
    try:
        age_ok = now - datetime.fromisoformat(old["updated"]) < timedelta(hours=24)
    except (KeyError, ValueError, TypeError):
        pass
    if old_ids == [c["id"] for c in clips] and age_ok:
        print("Keine neuen Clips.")
        return
    os.makedirs("data", exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": now.isoformat(timespec="seconds"), "data": clips}, f, ensure_ascii=False, indent=2)
    print(f"Gespeichert: {len(clips)} Clips, neuester: {clips[0]['created_at'] if clips else '-'}")


if __name__ == "__main__":
    sys.exit(main())
