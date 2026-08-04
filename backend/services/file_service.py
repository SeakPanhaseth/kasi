"""
file_service.py
Handles reading/writing farmer data via Supabase, and product data via CSV.
Nothing else in the app touches CSV or Supabase directly - if storage
changes again, only this file needs to change.
"""
import csv
import os
from pathlib import Path
from services.db import supabase

# On Vercel the deployment filesystem is read-only (only /tmp is writable,
# and /tmp is wiped on every cold start). Products still use CSV for now,
# so we still need this path logic for products.csv.
if os.environ.get("VERCEL"):
    DATA_DIR = Path("/tmp/kasi_data")
else:
    DATA_DIR = Path(__file__).resolve().parent.parent / "data"

FARMER_FIELDS = ["farmer_id", "name", "phone", "email", "province", "password_hash"]
PRODUCT_FIELDS = ["product_id", "farmer_id", "name", "category", "price",
                   "quantity", "unit", "description", "harvest_date"]


def _ensure_file(path: Path, fieldnames: list):
    """Create the data folder + CSV file (with just a header row) if missing."""
    os.makedirs(DATA_DIR, exist_ok=True)
    if not path.exists():
        with open(path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()


def _read_all(path: Path, fieldnames: list) -> list:
    _ensure_file(path, fieldnames)
    with open(path, "r", newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def _write_all(path: Path, fieldnames: list, rows: list):
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


# ---------- Farmers (now stored in Supabase, not CSV) ----------
def load_farmers() -> list:
    result = supabase.table("farmers").select("*").execute()
    return result.data


def save_farmer(farmer_dict: dict):
    result = supabase.table("farmers").insert(farmer_dict).execute()
    return result.data


def get_farmer_by_email(email: str):
    result = supabase.table("farmers").select("*").eq("email", email).execute()
    return result.data[0] if result.data else None


# ---------- Customers (also stored in Supabase) ----------
def load_customers() -> list:
    result = supabase.table("customers").select("*").execute()
    return result.data


def save_customer(customer_dict: dict):
    result = supabase.table("customers").insert(customer_dict).execute()
    return result.data


def get_customer_by_email(email: str):
    result = supabase.table("customers").select("*").eq("email", email).execute()
    return result.data[0] if result.data else None


# ---------- Products (still CSV for now) ----------
def load_products() -> list:
    return _read_all(DATA_DIR / "products.csv", PRODUCT_FIELDS)


def save_product(product_dict: dict):
    path = DATA_DIR / "products.csv"
    rows = _read_all(path, PRODUCT_FIELDS)
    rows.append(product_dict)
    _write_all(path, PRODUCT_FIELDS, rows)


def update_product(product_id: str, updated_dict: dict) -> bool:
    path = DATA_DIR / "products.csv"
    rows = _read_all(path, PRODUCT_FIELDS)
    found = False
    for i, row in enumerate(rows):
        if row["product_id"] == product_id:
            rows[i] = updated_dict
            found = True
            break
    if found:
        _write_all(path, PRODUCT_FIELDS, rows)
    return found


def delete_product(product_id: str) -> bool:
    path = DATA_DIR / "products.csv"
    rows = _read_all(path, PRODUCT_FIELDS)
    new_rows = [r for r in rows if r["product_id"] != product_id]
    found = len(new_rows) != len(rows)
    if found:
        _write_all(path, PRODUCT_FIELDS, new_rows)
    return found
