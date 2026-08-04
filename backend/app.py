"""
app.py

The Flask entry point. This file stays "thin" on purpose - it just
translates HTTP requests into Marketplace method calls, and turns
the results (or errors) into JSON. All the real logic lives in
services/marketplace.py and friends.

Run with:  python app.py
Then open: http://localhost:5000
"""

import sys
from pathlib import Path

# Let this file import from models/ and services/ regardless of
# which directory you run it from.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from flask import Flask, jsonify, request, send_from_directory

from services.marketplace import Marketplace, MarketplaceError
from services import weather_service
from utils import validator

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

app = Flask(__name__, static_folder=str(FRONTEND_DIR / "static"))
market = Marketplace()


# ---------- Serve the frontend ----------

@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR / "templates", "index.html")


@app.route("/register")
def customer_register_page():
    return send_from_directory(FRONTEND_DIR / "templates", "register.html")


# ---------- Farmers ----------

@app.route("/api/farmers/register", methods=["POST"])
def register_farmer():
    data = request.get_json(force=True)
    name = data.get("name", "")
    phone = data.get("phone", "")
    email = data.get("email", "")
    province = data.get("province", "")
    password = data.get("password", "")

    errors = {}
    if not validator.validate_name(name):
        errors["name"] = "Name must be 2-50 letters (Khmer or Latin)."
    if not validator.validate_phone(phone):
        errors["phone"] = "Phone must look like 0XXXXXXXX or +855XXXXXXXX."
    if not validator.validate_email(email):
        errors["email"] = "That doesn't look like a valid email."
    if not province:
        errors["province"] = "Province is required."
    if len(password) < 4:
        errors["password"] = "Password must be at least 4 characters."

    if errors:
        return jsonify({"success": False, "errors": errors}), 400

    try:
        farmer = market.register_farmer(name, phone, email, province, password)
        return jsonify({"success": True, "farmer_id": farmer.farmer_id, "name": farmer.name})
    except MarketplaceError as e:
        return jsonify({"success": False, "errors": {"email": str(e)}}), 400


@app.route("/api/farmers/login", methods=["POST"])
def login_farmer():
    data = request.get_json(force=True)
    try:
        farmer = market.login_farmer(data.get("email", ""), data.get("password", ""))
        return jsonify({
            "success": True,
            "farmer_id": farmer.farmer_id,
            "name": farmer.name,
            "province": farmer.province,
        })
    except MarketplaceError as e:
        return jsonify({"success": False, "message": str(e)}), 401


# ---------- Customers ----------

@app.route("/api/customers/register", methods=["POST"])
def register_customer():
    data = request.get_json(force=True)
    name = data.get("name", "")
    phone = data.get("phone", "")
    email = data.get("email", "")
    province = data.get("province", "")
    address = data.get("address", "")
    password = data.get("password", "")
    confirm_password = data.get("confirm_password", "")

    errors = {}
    if not validator.validate_name(name):
        errors["name"] = "Name must be 2-50 letters (Khmer or Latin)."
    if not validator.validate_phone(phone):
        errors["phone"] = "Phone must look like 0XXXXXXXX or +855XXXXXXXX."
    if not validator.validate_email(email):
        errors["email"] = "That doesn't look like a valid email."
    if not province:
        errors["province"] = "Province is required."
    if len(password) < 4:
        errors["password"] = "Password must be at least 4 characters."
    if confirm_password and password != confirm_password:
        errors["confirm_password"] = "Passwords do not match."

    if errors:
        return jsonify({"success": False, "errors": errors}), 400

    try:
        customer = market.register_customer(name, phone, email, province, address, password)
        return jsonify({
            "success": True,
            "customer_id": customer.customer_id,
            "name": customer.name,
            "province": customer.province,
        })
    except MarketplaceError as e:
        return jsonify({"success": False, "errors": {"email": str(e)}}), 400
    except Exception as e:
        # Most likely cause: the `customers` table doesn't exist yet in
        # Supabase, or the DB is unreachable. Surface a real message
        # instead of a bare 500 so the frontend/logs can show it.
        return jsonify({"success": False, "errors": {"email": f"Server error: {e}"}}), 500


@app.route("/api/customers/login", methods=["POST"])
def login_customer():
    data = request.get_json(force=True)
    try:
        customer = market.login_customer(data.get("email", ""), data.get("password", ""))
        return jsonify({
            "success": True,
            "customer_id": customer.customer_id,
            "name": customer.name,
            "province": customer.province,
            "address": customer.address,
        })
    except MarketplaceError as e:
        return jsonify({"success": False, "message": str(e)}), 401
    except Exception as e:
        return jsonify({"success": False, "message": f"Server error: {e}"}), 500


# ---------- Products ----------

@app.route("/api/products", methods=["GET"])
def list_products():
    return jsonify(market.get_all_products())


@app.route("/api/products", methods=["POST"])
def add_product():
    data = request.get_json(force=True)

    if not validator.validate_price(data.get("price")):
        return jsonify({"success": False, "message": "Price must be a positive number."}), 400
    if not validator.validate_quantity(data.get("quantity")):
        return jsonify({"success": False, "message": "Quantity must be zero or more."}), 400

    try:
        product = market.add_product(
            farmer_id=data.get("farmer_id"),
            name=data.get("name"),
            category=data.get("category"),
            price=data.get("price"),
            quantity=data.get("quantity"),
            unit=data.get("unit"),
            description=data.get("description", ""),
            harvest_date=data.get("harvest_date"),
        )
        return jsonify({"success": True, "product": product.to_dict()})
    except Exception as e:
        return jsonify({"success": False, "message": f"Could not add product: {e}"}), 400


@app.route("/api/products/search", methods=["GET"])
def search_products():
    filters = {
        "category": request.args.get("category") or None,
        "min_price": request.args.get("min_price") or None,
        "max_price": request.args.get("max_price") or None,
        "sort_by": request.args.get("sort_by") or None,
        "ascending": request.args.get("ascending", "true") == "true",
    }
    return jsonify(market.search_products(**filters))


@app.route("/api/products/<product_id>", methods=["PUT"])
def update_product(product_id):
    data = request.get_json(force=True)
    try:
        market.update_product(product_id, **data)
        return jsonify({"success": True})
    except MarketplaceError as e:
        return jsonify({"success": False, "message": str(e)}), 404


@app.route("/api/products/<product_id>", methods=["DELETE"])
def delete_product(product_id):
    try:
        market.delete_product(product_id)
        return jsonify({"success": True})
    except MarketplaceError as e:
        return jsonify({"success": False, "message": str(e)}), 404


# ---------- Stats & reports ----------

@app.route("/api/stats", methods=["GET"])
def stats():
    return jsonify(market.get_stats())


@app.route("/api/export", methods=["GET"])
def export():
    path = market.export_report()
    return jsonify({"success": True, "path": path})


# ---------- Weather ----------

@app.route("/api/weather", methods=["GET"])
def weather():
    province = request.args.get("province", "")
    try:
        return jsonify(weather_service.get_weather(province))
    except ValueError as e:
        return jsonify({"success": False, "message": str(e)}), 400
    except Exception as e:
        return jsonify({"success": False, "message": f"Weather service unavailable: {e}"}), 502


if __name__ == "__main__":
    app.run(debug=True, port=5000)
