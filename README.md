# Techcar

Vehicle ownership workspace for keeping registration records, expiry reminders, maintenance expenses, service lookups, and owner discussions in one place.

## Features
- **Auth & profiles:** JWT sign-in/sign-up with bcrypt password hashing, per-route auth rate limits, locked email updates, and server-side current-password verification on password changes.
- **Garage & Document Vault:** Track vehicles per account, upload RC/Insurance/PUC records (strict JPG/PNG/PDF allowlist, 5 MB limit, random filenames, authenticated file download route), and trigger OCR extraction when the AI service is running.
- **Reminders:** Manual expiry alerts and a daily `node-cron` email check with HTML-escaped templates.
- **Expense Ledger:** Log service, insurance, challan, and road-tax payments with Recharts breakdowns, status/type filters, sorting, and CSV export with spreadsheet formula neutralization.
- **Quick navigation & themes:** `Ctrl+K` / `Cmd+K` command palette, lazy-loaded workspace routes, and persistent Light / Dark themes.
- **Car Matcher & Service Locator:** Scikit-learn recommendation engine (`ai-service`) and OpenStreetMap lookup for nearby RTOs, PUC centers, and garages.
- **Assistant & Owner Forum:** Authenticated Gemini chat threads scoped per user, plus real-time Socket.io forum threads with search and Open/Solved filters.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS, Redux Toolkit, Recharts, MUI Date Pickers, Lucide icons
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Multer, Helmet, express-rate-limit, Socket.io, node-cron, Nodemailer
- **AI Service:** Python, FastAPI, Scikit-learn, Pandas, Pytesseract, Pillow

## Architecture
| Service | Stack | Default Port |
| --- | --- | --- |
| Frontend | React + Vite | `5173` |
| Backend | Express + MongoDB | `5000` |
| AI Service | FastAPI | `8000` |

## Local Setup
Prerequisites: Node.js 18+, Python 3.10+, and MongoDB (local or Atlas).

```bash
git clone https://github.com/shekhargupta9324-dot/Techcar-.git
cd Techcar-
```

### 1. Backend
```bash
cd backend
npm install
cp ../.env.example .env
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. AI Service (optional for OCR & Car Matcher)
```bash
cd ai-service
pip install -r requirements.txt
py train_model.py
py -m uvicorn main:app --reload
```

## Environment Variables
Use `.env.example` in the repository root as a template.

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/techcar
JWT_SECRET=replace_with_a_long_random_secret
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
AI_SERVICE_URL=http://localhost:8000
GENAI_API_KEY=your_gemini_api_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_NAME=Techcar
FROM_EMAIL=your_email@gmail.com
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_AI_URL=http://localhost:8000
```

## Tests & Checks
```bash
# Backend unit tests
cd backend && npm test

# Frontend unit tests, lint, and production build
cd frontend && npm test && npm run lint && npm run build
```

## Project Layout
```text
.
├── ai-service/   # FastAPI service (OCR, recommendations, chatbot)
├── backend/      # Express API, MongoDB models, auth/upload middleware, tests
└── frontend/     # React + Vite client, workspace pages, helper tests
```
