import os
from supabase import create_client

SUPABASE_URL = "https://lnamabqcandngtgqedvj.supabase.co"
SUPABASE_KEY = "sb_publishable_VvLbb3Rmdt7x6t5QfDUFMA_dGfRAo5b"

supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
