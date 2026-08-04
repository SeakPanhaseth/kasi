"""
Vercel serverless entrypoint.

Vercel's Python runtime looks for a WSGI/ASGI `app` object in this file.
We just import the real Flask app from backend/app.py and re-export it —
no logic lives here.
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from app import app  # type: ignore
