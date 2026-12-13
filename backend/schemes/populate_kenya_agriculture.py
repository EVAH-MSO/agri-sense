from django.db import transaction
from schemes.models import Scheme

RESOURCES = [
    {
        "title": "Government Fertilizer Subsidy Programme",
        "scheme_type": "subsidy",
        "description": (
            "Government-supported fertilizer programme that helps "
            "registered Kenyan farmers access subsidized fertilizer "
            "through an electronic voucher system. Farmers should "
            "register through their County, Sub-county or Ward "
            "Agricultural Office and confirm their eligibility and "
            "current allocations before visiting an NCPB depot. "
            "A valid e-voucher and original national ID may be required."
        ),
        "link": "https://ncpb.co.ke/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "Fertilizer and Crop Production",
    },
    {
        "title": "KALRO Soil Testing and Laboratory Services",
        "scheme_type": "advisory",
        "description": (
            "Farmers can apply for soil laboratory analysis through "
            "the KALRO eCitizen portal. Soil testing helps identify "
            "soil nutrient levels and supports informed fertilizer "
            "and soil fertility management decisions. Check the "
            "laboratory requirements, sample collection instructions "
            "and applicable service charges before submitting samples."
        ),
        "link": "https://kalro.ecitizen.go.ke/",
        "contact_number": "0800 721 741",
        "target_state": "All",
        "crop_category": "Soil Testing and Soil Fertility",
    },
    {
        "title": "County Agricultural Extension Services",
        "scheme_type": "advisory",
        "description": (
            "Agricultural extension services are delivered through "
            "County, Sub-county and Ward Agricultural Officers. "
            "Farmers can seek guidance on crop production, fertilizer "
            "application, pest management, livestock production, "
            "farm planning and improved agricultural practices. "
            "Contact your local County or Ward Agriculture Office "
            "to request assistance or a farm visit."
        ),
        "link": "https://kilimo.go.ke/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "Crops and Livestock",
    },
    {
        "title": "National Agricultural Value Chain Development Project (NAVCDP)",
        "scheme_type": "subsidy",
        "description": (
            "Government of Kenya and World Bank-supported programme "
            "supporting smallholder farmers through farmer training, "
            "climate-smart agricultural practices, e-voucher access, "
            "farmer producer organisations, market linkages and "
            "access to finance through participating SACCOs. "
            "Participation and benefits depend on project coverage, "
            "target value chains and programme eligibility. "
            "Check the official website for participating counties."
        ),
        "link": "https://www.navcdp.go.ke/",
        "contact_number": "+254 773 206 315",
        "target_state": "All",
        "crop_category": "Priority Agricultural Value Chains",
    },
    {
        "title": "Kenya Agricultural Market Information System (KAMIS)",
        "scheme_type": "portal",
        "description": (
            "Government agricultural market information platform "
            "providing information about agricultural commodity "
            "prices and markets. Farmers, traders and other users "
            "can use market information to compare prices, identify "
            "market opportunities and make better selling decisions. "
            "Prices vary by commodity, market and reporting date."
        ),
        "link": "https://kamis.kilimo.go.ke/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "All Agricultural Commodities",
    },
    {
        "title": "KALRO Agricultural Research and Advisory Services",
        "scheme_type": "advisory",
        "description": (
            "The Kenya Agricultural and Livestock Research Organization "
            "provides agricultural research, technologies and "
            "information covering crop production, livestock, "
            "soil health, climate-smart agriculture and improved "
            "farming practices."
        ),
        "link": "https://www.kalro.org/",
        "contact_number": "0800 721 741",
        "target_state": "All",
        "crop_category": "Crops and Livestock",
    },
    {
        "title": "KEPHIS Plant Health and Seed Services",
        "scheme_type": "helpline",
        "description": (
            "Kenya Plant Health Inspectorate Service provides "
            "plant health, seed certification, plant variety "
            "protection and phytosanitary services. Farmers can "
            "contact KEPHIS for enquiries about plant pests, "
            "seed quality and regulated planting materials."
        ),
        "link": "https://www.kephis.go.ke/contact-us",
        "contact_number": "0709 891 000 / 020 661 8000",
        "target_state": "All",
        "crop_category": "Plant Health and Seeds",
    },
    {
        "title": "Directorate of Veterinary Services",
        "scheme_type": "helpline",
        "description": (
            "Government veterinary services supporting livestock "
            "health, disease surveillance and veterinary enquiries. "
            "Farmers should report suspected animal disease outbreaks "
            "to their County Veterinary Office promptly."
        ),
        "link": "https://kilimo.go.ke/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "Livestock",
    },
    {
        "title": "KALRO Digital Agriculture and Farmer Information",
        "scheme_type": "portal",
        "description": (
            "KALRO digital agriculture resources provide farmers "
            "with access to agricultural knowledge, training, "
            "research information and digital decision-support "
            "services. Explore available platforms for farming "
            "guidance and climate-smart agricultural practices."
        ),
        "link": "https://keep.kalro.org/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "Crops and Livestock",
    },
    {
        "title": "Kenya Agricultural Observatory Platform (KAOP)",
        "scheme_type": "advisory",
        "description": (
            "Digital agricultural advisory platform providing "
            "location-specific information including weather "
            "forecasts, soil health information and crop management "
            "guidance to support climate-smart farming decisions."
        ),
        "link": "https://kaop.co.ke/",
        "contact_number": "",
        "target_state": "All",
        "crop_category": "Weather, Soil and Crop Advisory",
    },
]

with transaction.atomic():
    created_count = 0
    updated_count = 0

    for item in RESOURCES:
        scheme, created = Scheme.objects.update_or_create(
            title=item["title"],
            scheme_type=item["scheme_type"],
            target_state=item["target_state"],
            defaults={
                **item,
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

print("\n===== AGRISENSE KENYA RESOURCE SEEDING =====")
print("New records:", created_count)
print("Updated records:", updated_count)

for category, label in [
    ("subsidy", "Subsidies and Programmes"),
    ("advisory", "Advisory and Soil Services"),
    ("portal", "Government Portals"),
    ("helpline", "Helplines"),
]:
    count = Scheme.objects.filter(
        scheme_type=category,
        is_deleted=False,
    ).count()
    print(f"{label}: {count}")

print(
    "Total active resources:",
    Scheme.objects.filter(is_deleted=False).count()
)
