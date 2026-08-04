# KASI (កសិ) — Farmer Marketplace

A full-stack web app connecting Cambodian farmers directly with buyers.
Flask backend (REST API) + vanilla HTML/CSS/JS frontend.

## Requirements covered

| Topic | Where |
|---|---|
| OOP (classes, encapsulation, `__str__`, static/class methods) | `backend/models/farmer.py`, `backend/models/product.py` |
| Packages & modules | `backend/models/`, `backend/services/`, `backend/utils/` |
| File handling (CSV, auto-create) | `backend/services/file_service.py` |
| Regex validation | `backend/utils/validator.py` |
| Exception handling | `backend/services/marketplace.py` (`MarketplaceError`), Flask routes in `app.py` |
| NumPy (avg/min/max/median/std dev) | `backend/services/stats_service.py` |
| Pandas (filter/sort/CSV export) | `backend/services/stats_service.py` |
| Open-Meteo weather API | `backend/services/weather_service.py` |

## Setup

```bash
cd kasi_web/backend
pip install flask requests numpy pandas
python app.py
```

Then open **http://localhost:5000** in your browser.

## Project structure

```
kasi_web/
├── backend/
│   ├── app.py                 # Flask app + all API routes
│   ├── models/
│   │   ├── farmer.py          # Farmer class
│   │   └── product.py         # Product class
│   ├── services/
│   │   ├── marketplace.py     # Business logic coordinator
│   │   ├── file_service.py    # CSV read/write
│   │   ├── weather_service.py # Open-Meteo API calls
│   │   └── stats_service.py   # NumPy stats + Pandas reports
│   ├── utils/
│   │   ├── validator.py       # Regex validation
│   │   └── helper.py          # ID generation, date helpers
│   ├── data/                  # farmers.csv, products.csv (auto-created)
│   └── reports/               # Exported CSV reports land here
└── frontend/
    ├── templates/index.html
    └── static/
        ├── css/style.css
        └── js/app.js
```

## API endpoints

- `POST /api/farmers/register` — register a farmer
- `POST /api/farmers/login` — log in
- `GET /api/products` — list all products
- `POST /api/products` — add a product
- `GET /api/products/search` — filter/sort (category, min_price, max_price, sort_by)
- `PUT /api/products/<id>` — update a product
- `DELETE /api/products/<id>` — delete a product
- `GET /api/stats` — NumPy price statistics
- `GET /api/export` — export a Pandas CSV report
- `GET /api/weather?province=...` — live weather for a province

## Design notes

The visual design draws from Cambodian farming culture rather than generic
templates: a rice-paddy green + harvest gold + husk-cream palette, and a
krama (traditional checkered scarf) pattern used as a recurring divider —
the app's one signature visual detail.

## Future improvements

- Session tokens instead of client-side session state
- Image uploads for product listings
- Buyer accounts and order/checkout flow
