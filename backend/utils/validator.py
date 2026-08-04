"""
validator.py

Every regex pattern the app relies on, in one place, so validation
rules are easy to find and change.

Each function returns True/False - it validates, it doesn't raise
errors itself. The Flask routes decide what to do with a False result
(usually: send back a friendly error message).
"""

import re

# Allows Latin letters AND Khmer script (\u1780-\u17FF) plus spaces
NAME_PATTERN = re.compile(r"^[A-Za-z\u1780-\u17FF\s]{2,50}$")

# Cambodian phone numbers: starts with 0 or +855, then 8-9 digits
PHONE_PATTERN = re.compile(r"^(0|\+855)\d{8,9}$")

# Standard email pattern
EMAIL_PATTERN = re.compile(r"^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$")

# Product code, e.g. RIC-0001 (3 letters, dash, 4 digits)
PRODUCT_CODE_PATTERN = re.compile(r"^[A-Z]{3}-\d{4}$")


def validate_name(name: str) -> bool:
    return bool(NAME_PATTERN.match(name.strip())) if name else False


def validate_phone(phone: str) -> bool:
    return bool(PHONE_PATTERN.match(phone.strip())) if phone else False


def validate_email(email: str) -> bool:
    return bool(EMAIL_PATTERN.match(email.strip())) if email else False


def validate_product_code(code: str) -> bool:
    return bool(PRODUCT_CODE_PATTERN.match(code.strip())) if code else False


def validate_price(value) -> bool:
    """Price must be a positive number."""
    try:
        return float(value) > 0
    except (TypeError, ValueError):
        return False


def validate_quantity(value) -> bool:
    """Quantity must be a non-negative number."""
    try:
        return float(value) >= 0
    except (TypeError, ValueError):
        return False
