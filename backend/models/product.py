"""
product.py

Defines the Product class - a blueprint for every item a farmer lists
for sale (rice, vegetables, fruit, etc).

OOP concepts demonstrated:
- Constructor with type-hinted attributes
- Encapsulation via a `total_value` property (computed, not stored)
- __str__ for clean printing
"""


class Product:
    VALID_CATEGORIES = ["Rice", "Vegetables", "Fruits", "Meat", "Fish", "Flowers", "Other"]

    def __init__(self, product_id: str, farmer_id: str, name: str, category: str,
                 price: float, quantity: float, unit: str, description: str,
                 harvest_date: str):
        self.product_id = product_id
        self.farmer_id = farmer_id
        self.name = name
        self.category = category
        self.price = float(price)
        self.quantity = float(quantity)
        self.unit = unit
        self.description = description
        self.harvest_date = harvest_date

    @property
    def total_value(self) -> float:
        """Computed on the fly from price * quantity - we never store this,
        so it can never go out of sync with the real data."""
        return round(self.price * self.quantity, 2)

    def to_dict(self) -> dict:
        return {
            "product_id": self.product_id,
            "farmer_id": self.farmer_id,
            "name": self.name,
            "category": self.category,
            "price": self.price,
            "quantity": self.quantity,
            "unit": self.unit,
            "description": self.description,
            "harvest_date": self.harvest_date,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Product":
        return cls(
            product_id=data["product_id"],
            farmer_id=data["farmer_id"],
            name=data["name"],
            category=data["category"],
            price=data["price"],
            quantity=data["quantity"],
            unit=data["unit"],
            description=data["description"],
            harvest_date=data["harvest_date"],
        )

    def __str__(self) -> str:
        return f"{self.name} ({self.category}) - ${self.price}/{self.unit} x {self.quantity}"
