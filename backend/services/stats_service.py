"""
stats_service.py

NumPy handles pure number-crunching (average/min/max/median/std dev).
Pandas handles tabular display, filtering, sorting, and CSV export.
Splitting the two jobs this way makes it easy to explain why both
libraries are used instead of just one.
"""

from pathlib import Path
import numpy as np
import pandas as pd

REPORTS_DIR = Path(__file__).resolve().parent.parent / "reports"


def compute_price_stats(products: list) -> dict:
    """products: list of dicts (from file_service.load_products())"""
    if not products:
        return {"count": 0, "average": 0, "max": 0, "min": 0, "median": 0, "std_dev": 0}

    prices = np.array([float(p["price"]) for p in products])
    return {
        "count": int(prices.size),
        "average": round(float(np.mean(prices)), 2),
        "max": round(float(np.max(prices)), 2),
        "min": round(float(np.min(prices)), 2),
        "median": round(float(np.median(prices)), 2),
        "std_dev": round(float(np.std(prices)), 2),
    }


def to_dataframe(products: list) -> pd.DataFrame:
    return pd.DataFrame(products)


def filter_and_sort(products: list, category: str = None, province: str = None,
                     min_price: float = None, max_price: float = None,
                     sort_by: str = None, ascending: bool = True) -> list:
    """Uses Pandas to filter/sort, then returns plain dicts for the API to send as JSON."""
    df = to_dataframe(products)
    if df.empty:
        return []

    if category:
        df = df[df["category"].str.lower() == category.lower()]
    if min_price is not None:
        df = df[df["price"].astype(float) >= float(min_price)]
    if max_price is not None:
        df = df[df["price"].astype(float) <= float(max_price)]
    if sort_by and sort_by in df.columns:
        df = df.sort_values(by=sort_by, ascending=ascending)

    return df.to_dict(orient="records")


def export_report(products: list, filename: str = "product_report.csv") -> str:
    """Writes a Pandas-generated CSV report and returns its path."""
    REPORTS_DIR.mkdir(exist_ok=True)
    df = to_dataframe(products)
    out_path = REPORTS_DIR / filename
    df.to_csv(out_path, index=False)
    return str(out_path)
