from typing import Dict, List, Any
import csv
from pathlib import Path

from .models import GuildLogFile
from .variables import color_palette


def _rgba_from_hex(hex_color: str, alpha: float = 0.3) -> str:
    hex_color = hex_color.lstrip("#")
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    return f"rgba({r}, {g}, {b}, {alpha})"


def _collect_per_player_from_uploaded_logs(guild, kind: str) -> Dict[str, List[Dict[str, Any]]]:
    """
    Rough equivalent of fill_damage_dict / fill_healing_dict, but:
    - uses GuildLogFile rows from DB instead of os.listdir on Damage CSVs / Healing CSVs :contentReference[oaicite:6]{index=6}
    - each GuildLogFile is a single week
    - week order is by created_at (earliest = Week 1)
    """
    logs = (
        GuildLogFile.objects
        .filter(guild=guild, kind=kind)
        .order_by("created_at", "id")
    )

    players: Dict[str, List[Dict[str, Any]]] = {}
    week_index = 0

    for log in logs:
        week_index += 1
        file_path = Path(log.file.path)

        with file_path.open(newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            if not reader.fieldnames:
                continue

            required_cols = {"Name", "Parse %", "Ilvl", "Ilvl %"}
            metric_col = "DPS" if kind == GuildLogFile.DAMAGE else "HPS"
            required_cols.add(metric_col)

            if not required_cols.issubset(reader.fieldnames):
                # Skip if the log is missing vital columns
                continue

            for row in reader:
                name = row.get("Name")
                if not name:
                    continue
                row["_week"] = week_index
                players.setdefault(name, []).append(row)

    return players


def build_chartjs_from_uploads(guild, kind: str):
    """
    Build Chart.js line series from uploaded logs for the given guild and kind ("damage"/"healing").
    Very similar to what we designed earlier, but guild + uploaded logs driven.
    """
    players = _collect_per_player_from_uploaded_logs(guild, kind)

    if not players:
        empty = {"labels": [], "datasets": []}
        return {
            "Parse %": empty,
            "Main": empty,
            "Ilvl %": empty,
            "Ilvl": empty,
        }

    # Determine max week
    max_week = 0
    for rows in players.values():
        for row in rows:
            w = int(row.get("_week", 0))
            max_week = max(max_week, w)

    labels = list(range(1, max_week + 1))

    parse_datasets = []
    main_datasets = []
    ilvl_percent_datasets = []
    ilvl_datasets = []

    metric_col = "DPS" if kind == GuildLogFile.DAMAGE else "HPS"

    for idx, (player_name, rows) in enumerate(players.items()):
        rows_sorted = sorted(rows, key=lambda r: int(r["_week"]))
        week_to_row = {int(r["_week"]): r for r in rows_sorted}

        parse_vals = []
        main_vals = []
        ilvl_vals = []
        ilvl_pct_vals = []

        for week in labels:
            row = week_to_row.get(week)
            if not row:
                parse_vals.append(None)
                main_vals.append(None)
                ilvl_vals.append(None)
                ilvl_pct_vals.append(None)
                continue

            # Parse %
            try:
                parse_vals.append(int(str(row.get("Parse %", "0")).replace("*", "")))
            except ValueError:
                parse_vals.append(None)

            # Ilvl
            try:
                ilvl_vals.append(int(str(row.get("Ilvl", "0"))))
            except ValueError:
                ilvl_vals.append(None)

            # Ilvl %
            try:
                ilvl_pct_vals.append(int(str(row.get("Ilvl %", "0"))))
            except ValueError:
                ilvl_pct_vals.append(None)

            # DPS/HPS – strings like "1,459,980"
            raw_metric = str(row.get(metric_col, "0"))
            try:
                numeric_metric = float(raw_metric.replace(",", ""))
            except ValueError:
                numeric_metric = None
            main_vals.append(numeric_metric)

        color = color_palette[idx % len(color_palette)]
        bg = _rgba_from_hex(color, alpha=0.25)

        common_style = {
            "borderColor": color,
            "backgroundColor": bg,
            "tension": 0.3,
            "fill": True,
        }

        parse_datasets.append({"label": player_name, "data": parse_vals, **common_style})
        main_datasets.append({"label": player_name, "data": main_vals, **common_style})
        ilvl_percent_datasets.append({"label": player_name, "data": ilvl_pct_vals, **common_style})
        ilvl_datasets.append({"label": player_name, "data": ilvl_vals, **common_style})

    return {
        "Parse %": {"labels": labels, "datasets": parse_datasets},
        "Main": {"labels": labels, "datasets": main_datasets},
        "Ilvl %": {"labels": labels, "datasets": ilvl_percent_datasets},
        "Ilvl": {"labels": labels, "datasets": ilvl_datasets},
    }