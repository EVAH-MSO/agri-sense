from django.db import transaction
from schemes.models import Scheme

HELPLINES = [
    {
        "title": "Ministry of Agriculture Farmer Support",
        "description": "General agricultural enquiries and information about government farmer support services.",
        "contact_number": "0800 724 891",
        "link": "https://kilimo.go.ke/",
        "target_state": "All",
        "crop_category": "All Crops and Livestock",
    },
    {
        "title": "KALRO Agricultural Advisory",
        "description": "Agricultural research information and advisory support covering crop production and farming practices.",
        "contact_number": "0800 721 714",
        "link": "https://www.kalro.org/",
        "target_state": "All",
        "crop_category": "All Crops",
    },
    {
        "title": "Directorate of Veterinary Services",
        "description": "Veterinary and livestock health enquiries. Report suspected disease outbreaks to your county veterinary officer.",
        "contact_number": "020 271 8870",
        "link": "https://kilimo.go.ke/",
        "target_state": "All",
        "crop_category": "Livestock",
    },
    {
        "title": "KEPHIS Embu Regional Office",
        "description": "Plant health, seed quality and plant disease enquiries. Confirm regional service coverage.",
        "contact_number": "0728 600 092",
        "link": "https://www.kephis.go.ke/",
        "target_state": "Kirinyaga",
        "crop_category": "All Crops",
    },
    {
        "title": "KEPHIS Nakuru Regional Office",
        "description": "Plant health, seed certification and agricultural input quality enquiries.",
        "contact_number": "0722 209 503",
        "link": "https://www.kephis.go.ke/",
        "target_state": "Nakuru",
        "crop_category": "All Crops",
    },
    {
        "title": "Agriculture and Food Authority",
        "description": "Agricultural crop regulation, value-chain information and enquiries about AFA services.",
        "contact_number": "0700 638 672 / 0737 454 618",
        "link": "https://www.afa.go.ke/",
        "target_state": "All",
        "crop_category": "Scheduled Crops",
    },
]

with transaction.atomic():
    created_count = 0
    updated_count = 0

    for item in HELPLINES:
        scheme, created = Scheme.objects.update_or_create(
            title=item["title"],
            scheme_type="helpline",
            defaults={
                **item,
                "scheme_type": "helpline",
                "min_land_acreage": 0,
                "max_land_acreage": 9999,
                "is_deleted": False,
            },
        )

        if created:
            created_count += 1
            print("CREATED:", scheme.title)
        else:
            updated_count += 1
            print("UPDATED:", scheme.title)

print("\nSeeding completed.")
print("New records:", created_count)
print("Updated records:", updated_count)
print(
    "Total active helplines:",
    Scheme.objects.filter(
        scheme_type="helpline",
        is_deleted=False,
    ).count()
)
