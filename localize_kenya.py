from pathlib import Path
from datetime import datetime
import shutil

ROOT = Path(__file__).resolve().parent
BACKUP = ROOT / ".kenya-backup" / ("consolidated-" + datetime.now().strftime("%Y%m%d-%H%M%S"))

# Only edit files that actually exist.
FILES = [
    "backend/inventory/models.py",
    "backend/marketplace/models.py",
    "backend/orders/models.py",
    "backend/admin_panel/views.py",
    "backend/accounts/management/commands/seed_agrisense.py",
    "backend/recommendations/tests.py",
    "frontend/src/pages/AdminPanelPage.tsx",
    "frontend/src/pages/CheckoutPage.tsx",
    "frontend/src/pages/DashboardPage.tsx",
    "frontend/src/pages/FarmsPage.tsx",
    "frontend/src/pages/MarketplacePage.tsx",
    "frontend/src/pages/OrdersPage.tsx",
    "frontend/src/pages/ProfilePage.tsx",
    "frontend/src/pages/RegisterPage.tsx",
    "frontend/src/pages/SchemesPage.tsx",
    "frontend/src/pages/StorePage.tsx",
]

REPLACEMENTS = {
    # Kenyan locations
    "Ludhiana, Punjab": "Kirinyaga County, Kenya",
    "Karnal, Haryana": "Nakuru County, Kenya",
    "Jalandhar, Punjab": "Meru County, Kenya",
    "Punjab Agrisense Zone": "Kirinyaga Agricultural Zone",
    "Punjab Central Soil Testing Lab": "Kirinyaga Agricultural Soil Testing Centre",
    "Punjab Zone": "Kirinyaga County",
    "Lasalgaon APMC, Nashik, Maharashtra": "Kerugoya Market, Kirinyaga County",
    "Lasalgaon, Nashik, Maharashtra": "Kerugoya, Kirinyaga County",
    "Nashik, Maharashtra - 422003": "Kerugoya, Kirinyaga County, Kenya",
    "Nashik, Maharashtra": "Kerugoya, Kirinyaga County",
    "Village Ludhiana Sector 4": "Village Kerugoya, Kirinyaga County",
    "e-NAM & PM-KISAN": "KALRO & AFA",

    # Kenyan phone example
    "+91 9876543210": "+254 712 345 678",
    "+91 98765 43210": "+254 712 345 678",

    # Currency display (does not convert existing prices)
    "₹": "KSh ",

    # Scheme and identity wording
    "Aadhaar Card linked with active mobile number":
        "National ID and an active mobile number",
    "Enter your 12-digit Aadhaar Number and complete OTP verification.":
        "Follow the identity-verification instructions on the relevant official Kenyan service.",
    "Land Possession Certificate / Patta / Khatauni Land Record Document":
        "Relevant land ownership or land-use records, where required",
    "IFSC Code & Account Number for DBT Direct Benefit Transfer":
        "Bank account details, where required by the programme",
    "Target State:": "Target County:",
    "Search Schemes by Keyword": "Search Kenyan Agriculture Resources",
    "state / category": "county / category",
    "placeholder=\"e.g. Punjab\"": "placeholder=\"e.g. Kirinyaga\"",
}

changed_files = []
missing_files = []
total_replacements = 0

for relative in FILES:
    path = ROOT / relative

    if not path.exists():
        missing_files.append(relative)
        continue

    original = path.read_text(encoding="utf-8")
    updated = original

    for old, new in REPLACEMENTS.items():
        count = updated.count(old)
        if count:
            updated = updated.replace(old, new)
            total_replacements += count

    # Replace the old Lucide icon import/name with a neutral money icon.
    updated = updated.replace("IndianRupee", "Banknote")

    if updated != original:
        backup_path = BACKUP / relative
        backup_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, backup_path)
        path.write_text(updated, encoding="utf-8")
        changed_files.append(relative)

print("\nKENYA LOCALIZATION SUMMARY")
print("==========================")
print(f"Files changed: {len(changed_files)}")
print(f"Text replacements: {total_replacements}")
print(f"Backup location: {BACKUP if changed_files else 'No files needed changes'}")

for item in changed_files:
    print("UPDATED:", item)

for item in missing_files:
    print("NOT FOUND:", item)

print("\nDatabase was NOT modified.")
print("Existing numeric prices were NOT converted or repriced.")
