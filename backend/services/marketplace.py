"""
marketplace.py

The Marketplace class is the "brain" of the app - it coordinates
Farmer/Product objects with file_service (storage) and stats_service
(analysis). Flask routes call INTO this class; this class never talks
to Flask or HTTP directly. That separation means the same Marketplace
class could power a console app, a web app, or a test suite unchanged.
"""

from models.farmer import Farmer
from models.customer import Customer
from models.product import Product
from services import file_service, stats_service
from utils.helper import generate_id, today_str


class MarketplaceError(Exception):
    """Custom exception for business-rule violations (e.g. duplicate
    email, product not found). Lets Flask routes catch ONE exception
    type and turn it into a friendly JSON error."""
    pass


class Marketplace:
    # ---------- Farmers ----------

    def register_farmer(self, name, phone, email, province, password) -> Farmer:
        existing = file_service.load_farmers()
        if any(f["email"].lower() == email.lower() for f in existing):
            raise MarketplaceError("A farmer with this email is already registered.")

        farmer = Farmer(
            farmer_id=generate_id("FRM"),
            name=name, phone=phone, email=email,
            province=province, password=password,
        )
        file_service.save_farmer(farmer.to_dict())
        return farmer

    def login_farmer(self, email, password) -> Farmer:
        for row in file_service.load_farmers():
            if row["email"].lower() == email.lower():
                farmer = Farmer.from_dict(row)
                if farmer.verify_password(password):
                    return farmer
                raise MarketplaceError("Incorrect password.")
        raise MarketplaceError("No farmer found with that email.")

    # ---------- Customers ----------

    def register_customer(self, name, phone, email, province, address, password) -> Customer:
        existing = file_service.load_customers()
        if any(c["email"].lower() == email.lower() for c in existing):
            raise MarketplaceError("A customer with this email is already registered.")

        customer = Customer(
            customer_id=generate_id("CUS"),
            name=name, phone=phone, email=email,
            province=province, address=address, password=password,
        )
        file_service.save_customer(customer.to_dict())
        return customer

    def login_customer(self, email, password) -> Customer:
        for row in file_service.load_customers():
            if row["email"].lower() == email.lower():
                customer = Customer.from_dict(row)
                if customer.verify_password(password):
                    return customer
                raise MarketplaceError("Incorrect password.")
        raise MarketplaceError("No customer found with that email.")

    # ---------- Products ----------

    def add_product(self, farmer_id, name, category, price, quantity, unit,
                     description, harvest_date=None) -> Product:
        product = Product(
            product_id=generate_id("PRD"),
            farmer_id=farmer_id, name=name, category=category,
            price=price, quantity=quantity, unit=unit,
            description=description,
            harvest_date=harvest_date or today_str(),
        )
        file_service.save_product(product.to_dict())
        return product

    def get_all_products(self) -> list:
        return file_service.load_products()

    def search_products(self, **filters) -> list:
        products = file_service.load_products()
        return stats_service.filter_and_sort(products, **filters)

    def update_product(self, product_id, **fields) -> bool:
        products = file_service.load_products()
        existing = next((p for p in products if p["product_id"] == product_id), None)
        if not existing:
            raise MarketplaceError(f"Product {product_id} not found.")
        existing.update({k: v for k, v in fields.items() if v is not None})
        file_service.update_product(product_id, existing)
        return True

    def delete_product(self, product_id) -> bool:
        if not file_service.delete_product(product_id):
            raise MarketplaceError(f"Product {product_id} not found.")
        return True
    product = market.add_product(
    farmer_id=data.get("farmer_id"),
    name=data.get("name"),
    ...
)

    # ---------- Stats & reports ----------

    def get_stats(self) -> dict:
        return stats_service.compute_price_stats(file_service.load_products())

    def export_report(self) -> str:
        return stats_service.export_report(file_service.load_products())
