# AI Lost & Found Assistant 🔍🤖

A production-quality college capstone project implementing a multimodal AI-powered Lost and Found platform. Built using **FastAPI**, **React + Vite + Tailwind CSS**, **SQLite / SQLAlchemy ORM**, **Sentence Transformers**, **OpenCLIP Visual AI**, **FAISS Vector Search**, and **Automated Email Match Alerts**.

---

## 🌟 Architecture & Features

1. **Multimodal AI & Groq LLM Engine**:
   - **Text Matching**: Sentence Transformers (`all-MiniLM-L6-v2`) encodes title, description, category, and location into 384-dimensional dense vectors.
   - **Image Matching**: OpenCLIP (`ViT-B-32`) extracts 512-dimensional visual feature embeddings from uploaded photos.
   - **Groq LLM Engine (`llama-3.3-70b-versatile`)**: Provides description enrichment, 3-question security ownership verification, and an interactive conversational AI Chatbot (`AIChatWidget`).
   - **Vector Similarity Search**: FAISS (`IndexFlatIP`) computes fast inner-product (cosine similarity) searches.
   - **Confidence Score Formula**: Combined weighted score `Confidence = (TextSimilarity * 0.45) + (ImageSimilarity * 0.55)` (or 100% text weight if photo missing).

2. **Automated Match Alerts**:
   - Automatically records high-confidence matches exceeding the configured threshold (`CONFIDENCE_THRESHOLD = 0.65`).
   - Triggers automated SMTP email notifications to lost item owners with founder contact information.

3. **Full Stack Clean Architecture & Environment Secrets**:
   - All secret keys, API credentials (`GROQ_API_KEY`, `SECRET_KEY`, `SMTP_USER`, `SMTP_PASSWORD`), and database connections are safely centralized inside `.env` files ([backend/.env](file:///c:/Users/Arunika%20Gudipalli/Desktop/AI_Lost_and_Found_Assistant/backend/.env) and [frontend/.env](file:///c:/Users/Arunika%20Gudipalli/Desktop/AI_Lost_and_Found_Assistant/frontend/.env)).


---

## 📁 Directory Structure

```
AI_Lost_and_Found_Assistant/
├── backend/
│   ├── app/
│   │   ├── api/             # API Routers (auth, items, matches, dashboard)
│   │   ├── core/            # Config, database setup, JWT & security helpers
│   │   ├── models/          # SQLAlchemy ORM Data Models (User, Item, Match)
│   │   ├── schemas/         # Pydantic Schemas
│   │   ├── services/        # AI logic (Text & Image Embeddings, FAISS Indexer, Matching Engine, Emailer)
│   │   ├── utils/           # Image processing (OpenCV, Pillow)
│   │   └── main.py          # FastAPI Application entrypoint
│   ├── uploads/             # Saved upload images
│   ├── faiss_index/         # Serialized FAISS index files
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment configuration
├── frontend/                # React + Vite + Tailwind CSS App
│   ├── src/
│   │   ├── components/      # Navbar, ProtectedRoute
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Home, Login, Register, ReportItem, ItemsList, Dashboard
│   │   ├── services/        # Axios API client
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

---

## 🚀 Installation & Setup Instructions

### 1. Prerequisites
- Python 3.10+ installed
- Node.js 18+ and `npm` installed
- Git

---

### 2. Backend Setup & Running

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Start FastAPI development server
uvicorn app.main:app --reload --port 8000
```

FastAPI server will start on `http://127.0.0.1:8000`. You can inspect interactive API documentation at `http://127.0.0.1:8000/docs`.

---

### 3. Database Initialization
SQLite database `sql_app.db` is initialized automatically on startup via SQLAlchemy (`Base.metadata.create_all`).

---

### 4. AI Models & FAISS Initialization
- **Sentence Transformers (`all-MiniLM-L6-v2`)** and **OpenCLIP (`ViT-B-32`)** automatically download pre-trained model weights on first run and cache them locally.
- **FAISS Vector Indices** automatically initialize in `backend/faiss_index/` and persist vector updates after each item report.

---

### 5. Frontend Setup & Running

```bash
# Open a new terminal window and navigate to frontend directory
cd frontend

# Install Node modules
npm install

# Run Vite dev server
npm run dev
```

Frontend dev server will launch at `http://localhost:3000`.

---

## 🧪 Testing Instructions

1. **User Registration & Authentication**:
   - Navigate to `http://localhost:3000/register` and register a new user account.
   - Test login at `http://localhost:3000/login` to obtain JWT session token.

2. **Reporting a Found Item**:
   - Log in with Account A and navigate to **Report Found**.
   - Fill in details (e.g. Title: "Black Dell Laptop", Category: "Electronics", Location: "Library Table 2") and upload a photo.

3. **Reporting a Lost Item (Triggering AI Match)**:
   - Register/Log in with Account B and navigate to **Report Lost**.
   - Report a lost item with similar text/photo (e.g. Title: "Dell Black Laptop computer", Category: "Electronics", Location: "Main Library").

4. **Verify Match & Email Notification**:
   - Open Account B's **Dashboard**. The high-confidence AI match card will appear displaying text similarity %, image similarity %, and total confidence score.
