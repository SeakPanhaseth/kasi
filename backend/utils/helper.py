"""
helper.py

Small reusable functions that don't belong to any single class.
"""

import uuid
from datetime import datetime


def generate_id(prefix: str) -> str:
    """Generate a short unique ID like 'FRM-3f9a1c' or 'PRD-88bb02'."""
    return f"{prefix}-{uuid.uuid4().hex[:6]}"


def today_str() -> str:
    """Today's date as YYYY-MM-DD, using the datetime standard library module."""
    return datetime.now().strftime("%Y-%m-%d")
