"""Erzeugt data/stream-plan.json (nur die aktuelle Woche Mo-So) aus öffentlichen Google-Kalendern.

Die Wiederholungen (jede Woche, Ausnahmen, verschobene oder abgesagte Einzeltermine) berechnet die Bibliothek
recurring-ical-events genauso wie Google. Es können mehrere Kalender eingetragen werden, doppelte Termine
(gleicher Tag, gleiche Uhrzeit, gleicher Titel) erscheinen nur einmal.
"""
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
from urllib.request import Request, urlopen
from pathlib import Path
import json
import re

import icalendar
import recurring_ical_events

# Öffentliche iCal-Adressen der Kalender. Weitere Kalender einfach als neue Zeile hinzufügen.
ICS_URLS = [
    "https://calendar.google.com/calendar/ical/7a763ec1a63233ec8c0dc0b8c3dcb06e6d1dc0bce8862b89330240bc11b1373c%40group.calendar.google.com/public/basic.ics",
]

TZ = ZoneInfo("Europe/Berlin")
MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
DAYS = ["MO", "DI", "MI", "DO", "FR", "SA", "SO"]


def week_items(raw, monday, sunday):
    """Alle Termine der Woche aus einem Kalender: Liste von (Datum, Start|None, Ende|None, Titel)."""
    cal = icalendar.Calendar.from_ical(raw)
    out = []
    for ev in recurring_ical_events.of(cal).between(monday, sunday):
        if str(ev.get("STATUS", "")).upper() == "CANCELLED":
            continue
        title = str(ev.get("SUMMARY", "")).strip() or "Stream"
        if title.isupper() and " " not in title and len(title) > 4:
            title = title.capitalize()
        st = ev.decoded("DTSTART")
        en = ev.decoded("DTEND") if "DTEND" in ev else None
        if isinstance(st, datetime):
            st = st.astimezone(TZ) if st.tzinfo else st.replace(tzinfo=TZ)
            en = (en.astimezone(TZ) if en.tzinfo else en.replace(tzinfo=TZ)) if isinstance(en, datetime) else st + timedelta(hours=1)
            out.append((st.date(), st, en, title))
        else:  # ganztägig (kann mehrere Tage dauern, Ende ist exklusiv)
            last = (en - timedelta(days=1)) if isinstance(en, date) and en > st else st
            d = st
            while d <= last:
                out.append((d, None, None, title))
                d += timedelta(days=1)
    return out


def build_plan(raws, now):
    monday = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
    sunday = monday + timedelta(days=7)
    items = {}
    for raw in raws:
        for d, st, en, title in week_items(raw, monday, sunday):
            if not (monday.date() <= d < sunday.date()):
                continue
            items[(d, st.strftime("%H:%M") if st else "", title.casefold())] = (d, st, en, title)

    rows = []
    for i, day in enumerate(DAYS):
        d = (monday + timedelta(days=i)).date()
        todays = sorted((x for x in items.values() if x[0] == d), key=lambda x: (x[1] is None, x[1] or monday))
        free = [x for x in todays if x[1] is None and re.search("frei", x[3], re.I)]
        todays = [x for x in todays if x not in free]
        for _, s, e, name in todays:
            rows.append({"day": day, "time": f"{s:%H:%M} – {e:%H:%M}" if s else "", "name": name})
        if free:
            rows.append({"day": day, "time": "", "name": "Streamfrei"})
        if not todays and not free:
            rows.append({"day": day, "time": "", "name": "Keine Termine"})
    return {"week": monday.isocalendar().week, "month": f"{MONTHS[monday.month - 1]} {monday.year}", "rows": rows}


def main():
    raws = []
    for url in ICS_URLS:
        try:
            with urlopen(Request(url, headers={"User-Agent": "DJ-Nyla-Streamplan/1.0"}), timeout=30) as r:
                raws.append(r.read())
            print("Kalender geladen:", url[:80], "...")
        except Exception as exc:  # noqa: BLE001
            print("FEHLER beim Laden von", url[:80], "...:", exc)
    if not raws:
        raise SystemExit("Kein Kalender konnte geladen werden.")
    data = build_plan(raws, datetime.now(TZ))
    Path("data").mkdir(exist_ok=True)
    Path("data/stream-plan.json").write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Streamplan-Daten aktualisiert: KW {data['week']}, {data['month']}")
    for row in data["rows"]:
        print(f"  {row['day']}  {row['time']:<15} {row['name']}")


if __name__ == "__main__":
    main()
