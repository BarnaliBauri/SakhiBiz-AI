# SakhiBiz AI
### Your AI Co-Founder. Your Business. Your Growth.

**A multilingual, voice-first AI business companion empowering entrepreneurs.**

[![Project](https://img.shields.io/badge/Project-SakhiBiz%20AI-713b8f)](https://github.com/BarnaliBauri/SakhiBiz-AI)
[![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-4285F4)](https://ai.google.dev/)

**GHCI 27 Hackathon | Founder's Edge – GenAI for Equitable Entrepreneurship**

---

## 1. Overview

SakhiBiz AI is a multilingual, voice-first AI business companion designed to help women entrepreneurs, first-time founders, home-based businesses and microenterprise owners manage and grow their businesses.

Many small business owners maintain financial records in notebooks, messages or memory. They often lack access to business mentors, financial guidance, digital tools and information about funding opportunities.

Existing business management tools frequently assume accounting knowledge, English proficiency and reliable internet access.

SakhiBiz AI addresses these challenges through an accessible AI-powered platform that transforms everyday business conversations into structured financial records and actionable business insights.

## 2. Problem Statement

Women entrepreneurs and small business owners often face four major challenges:

- **Limited mentorship:** Lack of access to business guidance and support networks.
- **Financial record management:** Difficulty maintaining accurate sales and expense records.
- **Limited financial readiness:** Difficulty understanding business performance and preparing financial information for lenders.
- **Information barriers:** Limited access to understandable information about government schemes and business opportunities.

SakhiBiz AI aims to reduce these barriers through multilingual, conversational AI.

## 3. Our Solution

SakhiBiz AI provides an AI-powered business companion through four simple steps:

1. **Speak:** Describe business transactions naturally in Bengali, Hindi or English.
2. **Confirm:** AI extracts transaction information for the user to review and correct.
3. **Understand:** Financial calculations and business summaries help users understand their performance.
4. **Grow:** Receive business guidance, scheme information and financial-readiness support.

The goal is to make business management more accessible, understandable and practical.

## 4. Key Features

### AI Transaction Assistant
- Natural-language transaction entry.
- AI-powered extraction of sales and expenses.
- Bengali, Hindi and English language support.
- Transaction review and correction before saving.
- Voice input through browser speech recognition.

### Smart Financial Dashboard
- Total sales and expenses.
- Net amount before other costs.
- Monthly financial performance.
- Recent transaction history.
- Visual financial summaries.

### AI Growth Coach
- AI-powered business guidance.
- Business-context-aware recommendations.
- Financial-record-based insights.
- Conversational follow-up questions.
- Multilingual text and voice interaction.

### Government Scheme Assistant
- Information about Udyam Registration.
- Pradhan Mantri MUDRA Yojana guidance.
- Anandadhara – West Bengal Rural Livelihoods Mission.
- Guided scheme recommendations.
- Eligibility guidance and document checklists.
- Application steps and official portal links.

### Fundability Report
- Business profile summary.
- Sales and expense analysis.
- Monthly financial performance.
- Business observations.
- Financial documentation checklist.
- Downloadable PDF report.

### Offline-First Capabilities
- IndexedDB-based local transaction storage.
- Offline transaction queue.
- Automatic synchronization when connectivity returns.
- Duplicate transaction prevention.
- Progressive Web App support.

### Authentication and Security
- User registration and login.
- Cookie-based authentication.
- Protected application routes.
- User-specific financial records.
- Environment-based secret configuration.

## 5. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | SQLite (development), PostgreSQL-ready configuration |
| ORM | SQLAlchemy |
| Generative AI | Google Gemini API |
| AI Integration | Google GenAI SDK |
| Voice Input | Web Speech API |
| Voice Output | Browser Speech Synthesis |
| Offline Storage | IndexedDB |
| PWA | Service Workers, Web App Manifest |
| PDF Generation | ReportLab |
| Authentication | JWT, HttpOnly Cookies |
| Version Control | Git and GitHub |

## 6. System Architecture

```text
                 USER
                   |
          React.js Frontend
                   |
        -----------------------
        |          |          |
    Dashboard   AI Input   Transactions
        |          |          |
        -----------------------
                   |
             FastAPI Backend
                   |
       -------------------------
       |          |            |
   Auth API   Transaction   Business APIs
                  API
                   |
          SQLAlchemy ORM
                   |
             Database
                   |
          ----------------
          |              |
       SQLite        PostgreSQL
      (Local)       (Deployment)
                   
          Google Gemini API
                   |
       -------------------------
       |           |           |
   Transaction   Growth     Scheme
   Extraction    Coach    Assistant
```

## 7. Project Structure

```text
SakhiBiz-AI/
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── calculations/
│   │   ├── dependencies/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── .env.example
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── services/
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── api-documentation.md
│   └── architecture.md
│
├── .gitignore
└── README.md
```

## 8. Getting Started

### Prerequisites

Install the following:

- Python 3.11 or later.
- Node.js and npm.
- Git.
- Google Gemini API key.

### Step 1: Clone the repository

```bash
git clone https://github.com/BarnaliBauri/SakhiBiz-AI.git
cd SakhiBiz-AI
```

### Step 2: Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend directory:

```env
DATABASE_URL=sqlite:///./sakhibiz.db

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.8-flash

COOKIE_SECURE=false
COOKIE_SAMESITE=lax
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8001
```

Backend API:

`http://localhost:8001`

API documentation:

`http://localhost:8001/docs`

### Step 3: Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create or configure `.env.development`:

```env
VITE_API_BASE_URL=http://localhost:8001
```

Start the frontend:

```bash
npm run dev
```

Frontend:

`http://localhost:5174`

**Note:** The frontend and backend must both be running for the complete application to work. Offline functionality is subject to browser storage, service-worker and authentication limitations.

## 9. Responsible AI

SakhiBiz AI follows a human-centered approach to AI-assisted business management.

- Users review extracted transactions before saving.
- Financial totals are calculated by deterministic backend logic.
- AI-generated recommendations are guidance, not guaranteed outcomes.
- Missing information should be clarified rather than invented.
- Sensitive credentials should never be shared with the AI assistant.
- Financial-readiness reports do not represent an official credit score or guarantee loan approval.

## 10. Social Impact

SakhiBiz AI aims to support:

- Women-led microenterprises.
- First-time entrepreneurs.
- Home-based business owners.
- Small-town and rural founders.
- Self-Help Group (SHG) members.

By reducing language, financial-literacy and technology barriers, SakhiBiz AI aims to make digital business support more inclusive.

## 11. Implementation Status

The core application modules have been implemented. Final integrated testing, security verification and deployment remain part of the project roadmap.

| Module | Implementation status |
|---|---|
| Authentication | Implemented |
| Financial Dashboard | Implemented |
| Transaction Management | Implemented |
| AI Transaction Assistant | Implemented |
| AI Growth Coach | Implemented |
| Government Scheme Assistant | Implemented |
| Fundability Report | Implemented |
| Offline-First PWA | Implementation in progress |
| Integrated Testing | Pending |
| Production Deployment | Pending |

## 12. Future Enhancements

- Comprehensive multilingual speech testing.
- Improved offline synchronization and conflict handling.
- Expanded government scheme knowledge with verified official information.
- More advanced business performance analytics.
- Production PostgreSQL deployment.
- Comprehensive security and accessibility testing.

## 13. Project Information

**Project:** SakhiBiz AI  
**Tagline:** Your AI Co-Founder. Your Business. Your Growth.  
**Hackathon:** GHCI 27  
**Track:** Founder's Edge – GenAI for Equitable Entrepreneurship

**GitHub Repository:**  
https://github.com/BarnaliBauri/SakhiBiz-AI

---

*Empowering entrepreneurs through accessible, multilingual and human-centered AI.*