"""
file_service.py
Handles reading/writing farmer, customer, and product data via Supabase.
Nothing else in the app touches Supabase directly - if storage
changes again, only this file needs to change.
"""

from services.db import supabase


# ---------- Farmers ----------

def load_farmers() -> list:
    result = supabase.table("farmers").select("*").execute()
    return result.data


def save_farmer(farmer_dict: dict):
    result = supabase.table("farmers").insert(farmer_dict).execute()
    return result.data


def get_farmer_by_email(email: str):
    result = supabase.table("farmers").select("*").eq("email", email).execute()
    return result.data[0] if result.data else None


# ---------- Customers ----------

def load_customers() -> list:
    result = supabase.table("customers").select("*").execute()
    return result.data


def save_customer(customer_dict: dict):
    result = supabase.table("customers").insert(customer_dict).execute()
    return result.data


def get_customer_by_email(email: str):
    result = supabase.table("customers").select("*").eq("email", email).execute()
    return result.data[0] if result.data else None


# ---------- Products ----------

def load_products() -> list:
    result = supabase.table("products").select("*").execute()
    return result.data


def save_product(product_dict: dict):
    result = supabase.table("products").insert(product_dict).execute()
    return result.data


def update_product(product_id: str, updated_dict: dict) -> bool:
    result = (
        supabase.table("products")
        .update(updated_dict)
        .eq("product_id", product_id)
        .execute()
    )
    return len(result.data) > 0


def delete_product(product_id: str) -> bool:
    result = (
        supabase.table("products")
        .delete()
        .eq("product_id", product_id)
        .execute()
    )
    return len(result.data) > 0
