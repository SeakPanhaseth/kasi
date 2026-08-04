"""
farmer.py

Defines the Farmer class - a blueprint for every farmer registered
on KASI.

OOP concepts demonstrated:
- Constructor (__init__)
- Encapsulation (password is stored as a hash, never as plain text,
  and accessed only through methods - not a public attribute)
- Static method (_hash_password doesn't need a specific Farmer
  instance to run, it's just a utility tied to the class)
- __str__ (a clean, human-readable representation for printing/debugging)
"""

import hashlib


class Farmer:
    def __init__(self, farmer_id: str, name: str, phone: str, email: str,
                 province: str, password: str, is_hashed: bool = False):
        self.farmer_id = farmer_id
        self.name = name
        self.phone = phone
        self.email = email
        self.province = province
        # Encapsulation: the raw password is never kept around.
        # If is_hashed=True, `password` is already a hash (e.g. loaded from CSV).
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
        needs to write a CSV row."""
        return {
            "farmer_id": self.farmer_id,
            "name": self.name,
            "phone": self.phone,
            "email": self.email,
            "province": self.province,
            "password_hash": self._password_hash,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Farmer":
        """Rebuild a Farmer object from a CSV row (dict)."""
        return cls(
            farmer_id=data["farmer_id"],
            name=data["name"],
            phone=data["phone"],
            email=data["email"],
            province=data["province"],
            password=data["password_hash"],
            is_hashed=True,
        )

    def __str__(self) -> str:
        return f"Farmer[{self.farmer_id}] {self.name} ({self.province})"
