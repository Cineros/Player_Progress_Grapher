from pathlib import Path
import os
import csv
from typing import Dict, List, Any

# These are the guild-level weekly CSV dirs:
DAMAGE_GUILD_DIR = "Damage CSVs"
HEALING_GUILD_DIR = "Healing CSVs"

DAMAGE_COLS = ["Parse %","Name","Amount","Ilvl","Ilvl %","Active","DPS",""]
HEALING_COLS = ["Parse %","Name","Amount","Overheal","Ilvl","Ilvl %","Active","HPS",""]


def _collect_per_player_series(base_dir: Path, option: str) -> Dict[str, List[Dict[str, Any]]]:
    """
    Port of fill_damage_dict / fill_healing_dict, but:
    - base_dir / DAMAGE_GUILD_DIR or HEALING_GUILD_DIR contains multiple weekly CSVs
    - returns: { player_name: [row_week1, row_week2, ...] }
    """
    if option == "Damage":
        guild_path = base_dir / DAMAGE_GUILD_DIR
        metric_col = "DPS"
        required_cols = {"Name", "Parse %", "Ilvl", "Ilvl %", metric_col}
    elif option == "Healing":
        guild_path = base_dir / HEALING_GUILD_DIR
        metric_col = "HPS"
        required_cols = {"Name", "Parse %", "Ilvl", "Ilvl %", metric_col}
    else:
        raise ValueError("option must be 'Damage' or 'Healing'")

    players: Dict[str, List[Dict[str, Any]]] = {}

    if not guild_path.exists():
        return players

    # each file = one week
    week_files = sorted(
        [f for f in os.listdir(guild_path) if f.endswith(".csv")]
    )

    for week_index, filename in enumerate(week_files, start=1):
        file_path = guild_path / filename
        with open(file_path, newline="", encoding="utf-8") as csvfile:
            reader = csv.DictReader(csvfile)
            if not reader.fieldnames:
                continue

            # Make sure column names are as expected
            if not required_cols.issubset(reader.fieldnames):
                # If anything important is missing, skip the file
                continue

            for row in reader:
                name = row.get("Name")
                if not name:
                    continue

                # Attach week number so we can sort if needed
                row["_week"] = week_index

                if name not in players:
                    players[name] = []
                players[name].append(row)

    return players


def _rgba_from_hex(hex_color: str, alpha: float = 0.3) -> str:
    hex_color = hex_color.lstrip("#")
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    return f"rgba({r}, {g}, {b}, {alpha})"


color_palette = [
    "#00FF00", "#FF4500", "#1E90FF", "#FFFF00", "#FF00FF", "#00FFFF",
    "#FFA500", "#ADFF2F", "#00CED1", "#FF6347", "#7CFC00", "#8A2BE2",
    "#00BFFF", "#32CD32", "#FFD700", "#DC143C", "#40E0D0", "#8B0000",
    "#6495ED", "#20B2AA", "#FF8C00", "#9ACD32", "#B22222", "#48D1CC",
    "#7FFF00", "#4169E1", "#00FA9A", "#E6E600", "#6A5ACD", "#00FF7F",
    "#A52A2A", "#5F9EA0", "#D2691E", "#FF1493", "#4B0082", "#556B2F",
    "#9932CC", "#FFDEAD", "#6B8E23", "#BC8F8F", "#483D8B", "#FFB6C1",
    "#BDB76B", "#2F4F4F", "#CD5C5C", "#708090", "#F5DEB3", "#DAA520",
    "#C71585", "#F08080"
]


def build_chartjs_from_guild_csvs(base_dir: Path, option: str):
    """
    High-level function used by the view.
    Reads all weekly guild CSVs under base_dir, builds time-series
    for Parse %, main metric (DPS or HPS), Ilvl %, and Ilvl.

    Returns dict:
    {
      "Parse %": {labels, datasets},
      "Main": {labels, datasets},   # DPS or HPS
      "Ilvl %": {labels, datasets},
      "Ilvl": {labels, datasets},
    }
    where labels = [1,2,3,... week numbers]
    """
    players = _collect_per_player_series(base_dir, option)

    if not players:
        empty = {"labels": [], "datasets": []}
        return {
            "Parse %": empty,
            "Main": empty,
            "Ilvl %": empty,
            "Ilvl": empty,
        }

    # Determine max week so labels reflect total weeks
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

    metric_col = "DPS" if option == "Damage" else "HPS"

    for idx, (player_name, rows) in enumerate(players.items()):
        # Sort rows by week
        rows_sorted = sorted(rows, key=lambda r: int(r["_week"]))

        # Build aligned values per week; if a player is missing a week, use None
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

            try:
                parse_vals.append(int(str(row.get("Parse %", "0")).replace("*", "")))
            except ValueError:
                parse_vals.append(None)

            try:
                ilvl_vals.append(int(str(row.get("Ilvl", "0"))))
            except ValueError:
                ilvl_vals.append(None)

            try:
                ilvl_pct_vals.append(int(str(row.get("Ilvl %", "0"))))
            except ValueError:
                ilvl_pct_vals.append(None)

            # DPS/HPS are strings like "1,459,980"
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