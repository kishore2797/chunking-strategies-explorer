# ✂️ Chunking Strategies Explorer

> Compare and evaluate text chunking strategies for RAG pipelines. Visualize how fixed-size, semantic, and recursive chunking behave on different document types — with overlap evaluation, quality metrics, and retrieval simulation.

---

## ✨ Features

- 🧩 **4 Chunking Strategies** — Fixed-size, semantic sentence, semantic paragraph, recursive character
- ⚖️ **Side-by-Side Comparison** — Run up to 4 strategies simultaneously and compare results
- 📊 **Quality Metrics** — Chunk size distribution, sentence completeness, paragraph preservation, quality score
- 🗺️ **Document Heatmap** — Visualize chunk boundaries overlaid on the original text
- 🔍 **Retrieval Simulation** — Test how each strategy performs with vector similarity search
- 📚 **Sample Documents** — 5 built-in documents (encyclopedia, legal, technical, news, academic)
- 🎛️ **Configurable Parameters** — Chunk size, overlap, min chunk size with real-time sliders

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | Python, FastAPI, NLTK, sentence-transformers, ChromaDB |
| **Frontend** | React, Vite, Tailwind CSS, Recharts, Lucide Icons |
| **NLP** | NLTK sentence tokenizer, sentence-transformers embeddings |
| **Vector Search** | ChromaDB for retrieval simulation |

---

## 📁 Project Structure

```
chunking-strategies-explorer/
├── backend/
│   ├── app/
│   │   ├── api/routes/       # FastAPI route handlers
│   │   ├── chunking/         # Chunking strategy implementations
│   │   ├── evaluation/       # Metrics + retrieval simulation
│   │   ├── models/           # Pydantic schemas
│   │   ├── samples/          # 5 built-in sample documents
│   │   ├── config.py         # App configuration
│   │   └── main.py           # FastAPI entry point
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/client.js     # Axios API client
│   │   ├── components/       # React components
│   │   ├── App.jsx           # Main app layout
│   │   └── main.jsx          # Entry point
│   └── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- 🐍 Python 3.10+
- 📦 Node.js 18+

### Backend Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Download NLTK data (if needed)
python3 -c "import nltk; nltk.download('punkt_tab')"

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open 👉 [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧩 Chunking Strategies

| Strategy | Description |
|----------|-------------|
| 📏 **Fixed-Size** | Splits text into equal-length chunks with configurable overlap |
| 💬 **Semantic Sentence** | Groups complete sentences together up to the chunk size limit |
| 📄 **Semantic Paragraph** | Preserves paragraph boundaries for more coherent chunks |
| 🔄 **Recursive Character** | Recursively splits on separators (`\n\n` → `\n` → `. ` → ` `) |

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chunk` | ✂️ Chunk text with a single strategy |
| `POST` | `/api/compare` | ⚖️ Compare multiple strategies |
| `POST` | `/api/overlap-compare` | 🔁 Compare overlap settings |
| `POST` | `/api/retrieve` | 🔍 Simulate retrieval query |
| `GET` | `/api/samples` | 📚 List sample documents |
| `GET` | `/api/samples/:id` | 📄 Get sample document text |
| `GET` | `/api/health` | 💚 Health check |

---

## 📖 Usage

1. **📄 Load a document** — Paste text, upload a file, or select from 5 built-in sample documents
2. **🎛️ Configure strategies** — Choose up to 4 strategies with custom chunk size and overlap
3. **⚖️ Compare** — Click "Compare Strategies" to see side-by-side results
4. **📊 Analyze metrics** — Review chunk size distribution, sentence completeness, and quality scores
5. **🗺️ View heatmap** — Switch to heatmap view to see chunk boundaries on the original text
6. **🔍 Test retrieval** — Run similarity search queries to see how each strategy retrieves relevant chunks

---

## 📄 License

MIT
