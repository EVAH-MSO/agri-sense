# 🌱 AgriSense Kenya

### Smart Agriculture. Better Decisions. Stronger Markets.

AgriSense Kenya is an intelligent agricultural management and marketplace platform designed to support farmers, agricultural buyers and administrators through data-driven farming, AI-powered agricultural insights, soil health monitoring and direct produce procurement.

The platform brings together agricultural intelligence, farm management, produce trading and agricultural resource management in one integrated digital ecosystem.

It is designed with the Kenyan agricultural environment in mind, supporting local farming communities, agricultural markets and county-based agricultural information.

---

## 🌾 Core Features

### 1. Interactive Dashboard & Microclimate Weather Engine

A centralized dashboard providing farmers with relevant agricultural insights and environmental information.

- Live weather information using the Open-Meteo API.
- Temperature, relative humidity, wind speed and weather forecasts.
- Location-based weather selection for Kenyan agricultural regions.
- Agricultural weather insights to support farming decisions.
- Soil Health Index visualization showing soil condition.
- Interactive statistics for farms, crops, produce and agricultural activities.

**Supported agricultural locations include:**
- Kirinyaga
- Meru
- Nakuru
- Nairobi
- Nyeri
- Eldoret
- Kisumu
- Mombasa

### 2. Land Parcel & Soil Health Management

A digital farm management module allowing farmers to register, monitor and manage their agricultural land.

**Land management**
- Register multiple farm parcels.
- Capture farm names, descriptions and locations.
- Select parcel locations using an interactive Leaflet map.
- Store geographical coordinates.
- View and manage registered parcels.

**12-Parameter Soil Health Analysis**

The soil engine supports laboratory-based analysis of:

| Parameter | Description |
|---|---|
| Nitrogen (N) | Soil nitrogen availability |
| Phosphorus (P) | Phosphorus availability |
| Potassium (K) | Potassium availability |
| pH | Soil acidity or alkalinity |
| EC | Electrical conductivity |
| Organic Carbon | Organic matter indicator |
| Sulphur (S) | Sulphur availability |
| Zinc (Zn) | Micronutrient availability |
| Iron (Fe) | Micronutrient availability |
| Copper (Cu) | Micronutrient availability |
| Manganese (Mn) | Micronutrient availability |
| Boron (B) | Micronutrient availability |

**Additional capabilities**
- Soil health assessment.
- Fertilizer recommendation calculations.
- Nutrient deficiency identification.
- Fertilizer dosage estimates in kg/acre.
- Downloadable PDF soil health reports.

### 3. AI-Powered Crop Recommendation

An intelligent crop recommendation service powered by a machine learning microservice.

- Crop suitability predictions.
- Soil nutrient-based recommendations.
- Environmental parameter integration.
- Temperature and humidity inputs.
- Ranked crop recommendations.
- Suitability scores and agronomic explanations.

The recommendation engine is designed to support crop selection based on soil and environmental conditions relevant to Kenyan farming.

### 4. AI Plant Disease Detection

A computer vision module designed to assist farmers in identifying crop diseases from leaf photographs.

**Features**
- Upload crop leaf photographs.
- AI-based disease classification.
- Prediction confidence scores.
- Disease severity indicators.
- Identification of observed symptoms.
- Chemical and biological treatment recommendations.
- Preventive agricultural practices.
- Diagnosis history.

### 5. Farmer-to-Buyer Agricultural Marketplace

A direct agricultural marketplace connecting farmers with buyers, produce distributors, food processors and wholesale purchasers.

**For farmers**
- Publish available agricultural produce.
- Specify crop, quantity, unit and price.
- Provide collection location and contact details.
- Manage marketplace listings.
- Receive buyer inquiries and price offers.

**For buyers**
- Discover farmers and available produce.
- Browse agricultural listings.
- View seller information and farm details.
- Submit product procurement requests.
- Negotiate prices through inquiries and offers.
- Track submitted requests and their statuses.

The marketplace is designed around direct farmer-to-buyer procurement, reducing unnecessary intermediaries and improving market access.

### 6. Agricultural E-Store & Procurement

A digital agricultural store supporting access to farming inputs and equipment.

Product categories include:
- Certified seeds.
- Fertilizers.
- Organic pesticides.
- Irrigation equipment.
- Farm machinery.
- Agricultural tools.

**Capabilities**
- Browse agricultural products.
- View product descriptions and prices.
- Submit procurement orders.
- Monitor order status.
- Inventory management.
- Stock validation during checkout.
- Transactional order processing.
- Unique order reference numbers.
- Order confirmation notifications.

### 7. Agricultural Schemes & Support Portal

A searchable agricultural information portal designed to help Kenyan farmers discover relevant government support programmes and agricultural services.

Potential information categories include:

- National agricultural support programmes.
- County agricultural initiatives.
- Fertilizer subsidy information.
- Agricultural financing and credit.
- Crop insurance.
- Irrigation support.
- Climate-smart agriculture.
- Agricultural training and extension services.
- Soil testing and advisory services.

The portal is intended to provide programme descriptions, eligibility information, application guidance and links to official government resources. Programme availability and eligibility should be verified with the relevant authorities.

### 8. Administration & Governance Dashboard

A centralized administration module for managing platform activities.

**Analytics**
- Registered farmers.
- Registered buyers.
- Land parcels.
- Marketplace listings.
- Agricultural products.
- Procurement orders.
- Platform activity.

**Management**
- User account management.
- Farmer and buyer administration.
- Farm parcel monitoring.
- Agricultural product management.
- Marketplace listing moderation.
- Inventory management.
- Order oversight.
- Platform governance.

---

## 👥 User Roles

AgriSense supports role-based access to ensure users interact with the appropriate platform features.

| Role | Main capabilities |
|---|---|
| Farmer | Farm management, soil analysis, AI recommendations, disease detection, produce listings and order management |
| Buyer | Marketplace discovery, farmer profiles, procurement requests and order tracking |
| Admin | Platform administration, user management, inventory, listings and analytics |
| Manager | Administrative and operational management |
| Agronomist | Agricultural advisory and relevant technical services |

---

## 🛠️ Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Leaflet Maps

### Backend
- Python
- Django
- Django REST Framework
- Django ORM
- JWT Authentication

### Machine Learning
- Python
- FastAPI
- Machine Learning Models
- Computer Vision

### Database
- SQLite for local development.
- MySQL or PostgreSQL for production deployment, depending on configuration.

### External Services
- Open-Meteo Weather API
- Leaflet and OpenStreetMap

### Development & Deployment
- Git and GitHub
- Render – Backend hosting
- Vercel – Frontend hosting
- Docker and Docker Compose – Optional containerized deployment

---

## 🚀 Getting Started

### Prerequisites

Install the following:

- Node.js 18 or later.
- pnpm.
- Python 3.10 or later.
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the Repository

```bash
git clone https://github.com/EVAH-MSO/agri-sense.git

cd AGRII
```

### 2. Set Up the Django Backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows Git Bash:**

```bash
source venv/Scripts/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend:

```text
http://127.0.0.1:8000/
```

### 3. Set Up the React Frontend

Open another terminal:

```bash
cd frontend

pnpm install

pnpm dev
```

Frontend:

```text
http://localhost:5173/
```

Configure the frontend API base URL to point to the local Django backend during development.

### 4. Start the Machine Learning Microservice

If the ML service is configured in the project:

```bash
cd ml

pip install -r requirements.txt

python -m uvicorn ml.main:app --host 127.0.0.1 --port 8500 --reload
```

ML service:

```text
http://127.0.0.1:8500/
```

---

## 🔌 API Endpoint Overview

| Module | Method | Endpoint |
|---|---|---|
| Authentication | POST | `/api/auth/register/` |
| Authentication | POST | `/api/auth/login/` |
| Farms | GET / POST | `/api/farms/parcels/` |
| Soil Analysis | POST | `/api/farms/parcels/{id}/add_soil_record/` |
| Soil Reports | GET | `/api/farms/parcels/{id}/generate_pdf/` |
| Crop Recommendations | POST | ML service `/predict/crop` |
| Disease Detection | POST | ML service `/predict/disease` |
| Marketplace | GET / POST | `/api/marketplace/listings/` |
| Marketplace Inquiries | POST | `/api/marketplace/listings/{id}/inquire/` |
| Inventory | GET | `/api/inventory/products/` |
| Orders | GET / POST | `/api/orders/` |
| Schemes | GET | `/api/schemes/` |
| Administration | GET | `/api/admin-panel/analytics/` |

*Endpoint availability depends on the backend configuration and implemented modules.*

---

## 🎨 User Interface & Design Philosophy

AgriSense uses an earthy, agriculture-inspired visual identity.

The interface emphasizes clarity, usability, responsive layouts and intuitive navigation.

**Primary design palette**

| Colour | Hex |
|---|---|
| Forest Green | `#2E6F40` |
| Terracotta | `#C86D3B` |
| Deep Clay | `#2C2825` |
| Warm Background | `#FAF8F5` |

Design principles:
- Responsive dashboards.
- Rounded card layouts.
- Soft-depth visual styling.
- Agricultural imagery.
- Clear data visualizations.
- Accessible navigation.
- Consistent user experiences across farmer and buyer portals.

---

## 🔐 Security & Deployment

For production deployment:

- Configure environment variables for sensitive credentials.
- Use secure JWT authentication.
- Configure production database credentials.
- Set appropriate Django `ALLOWED_HOSTS` and CORS settings.
- Disable Django debug mode.
- Use HTTPS.
- Configure role-based permissions.
- Never expose secret API keys or database passwords in the frontend.
- Use production-ready database backups.

### Deployment Architecture

| Component | Hosting |
|---|---|
| React frontend | Vercel |
| Django REST API | Render |
| Database | Configured production database |
| ML microservice | Separately deployed Python service or configured hosting environment |
| Source code | GitHub |

---

## 🌍 Project Vision

AgriSense Kenya aims to contribute to a more connected and data-driven agricultural ecosystem.

By integrating artificial intelligence, digital farm management, soil health analysis and direct agricultural procurement, the platform seeks to improve access to agricultural information and strengthen connections between farmers and buyers.

**AgriSense Kenya — Empowering Farmers Through Technology.**

---

## 📜 License

This project is released under the MIT License.

See the `LICENSE` file for more information.
