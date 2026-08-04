"""
customer.py

Defines the Customer class - a blueprint for every buyer registered
on KASI. Deliberately mirrors farmer.py so the two models stay easy
to compare and maintain side by side.

OOP concepts demonstrated:
- Constructor (__init__)
- Encapsulation (password is stored as a hash, never as plain text,
  and accessed only through methods - not a public attribute)
- Static method (_hash_password doesn't need a specific Customer
  instance to run, it's just a utility tied to the class)
- __str__ (a clean, human-readable representation for printing/debugging)
"""

import hashlib


class Customer:
    def __init__(self, customer_id: str, name: str, phone: str, email: str,
                 province: str, address: str, password: str, is_hashed: bool = False):
        self.customer_id = customer_id
        self.name = name
        self.phone = phone
        self.email = email
        self.province = province
        self.address = address
        # Encapsulation: the raw password is never kept around.
        # If is_hashed=True, `password` is already a hash (e.g. loaded from the DB).
        self._password_hash = password if is_hashed else self._hash_password(password)

    @staticmethod
    def _hash_password(password: str) -> str:
        """Turn a plain password into a fixed-length hash using SHA-256.
        We never store or transmit the real password - only this hash."""
        return hashlib.sha256(password.encode("utf-8")).hexdigest()

    def verify_password(self, password: str) -> bool:
        """Check a login attempt without ever decrypting anything -
        we just hash the attempt and compare hashes."""
        return self._password_hash == self._hash_password(password)

    def to_dict(self) -> dict:
        """Convert this object into a plain dict - the shape file_service
        needs to write a row (Supabase)."""
        return {
            "customer_id": self.customer_id,
            "name": self.name,
            "phone": self.phone,
            "email": self.email,
            "province": self.province,
            "address": self.address,
            "password_hash": self._password_hash,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Customer":
        """Rebuild a Customer object from a stored row (dict)."""
        return cls(
            customer_id=data["customer_id"],
            name=data["name"],
            phone=data["phone"],
            email=data["email"],
            province=data["province"],
            address=data.get("address", ""),
            password=data["password_hash"],
            is_hashed=True,
        )

    def __str__(self) -> str:
        return f"Customer[{self.customer_id}] {self.name} ({self.province})"
