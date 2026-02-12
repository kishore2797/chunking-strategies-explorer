# Chunking Strategies Explorer - User Story

## Project Overview
An interactive full-stack application for **comparing and evaluating text chunking strategies** used in RAG pipelines and LLM applications. Upload or paste any text document, then visually compare how **fixed-size**, **semantic (sentence/paragraph)**, and **recursive character** chunking strategies break it apart — with configurable overlap settings, real-time metrics, and side-by-side quality analysis.

### Core Technologies
- **LangChain Text Splitters**: RecursiveCharacterTextSplitter, CharacterTextSplitter, SentenceTransformers
- **NLTK / spaCy**: Sentence boundary detection for semantic chunking
- **Sentence-Transformers**: Embedding generation for chunk quality evaluation
- **ChromaDB**: Vector store for retrieval quality benchmarking

---

## User Personas

### Primary: Priya (AI/ML Engineer)
- **Background**: Building a RAG pipeline for a legal document search product
- **Pain Points**: Chunks are either too small (losing context) or too large (diluting relevance). No easy way to visualize how different strategies split her actual documents. Overlap settings feel like guesswork.
- **Goals**: Compare chunking strategies on real documents, see exactly where splits happen, measure retrieval quality differences, and pick optimal settings before deploying to production.

### Secondary: Rahul (LLM Application Developer)
- **Background**: Developing a customer support chatbot that retrieves answers from a knowledge base
- **Pain Points**: Token limits force him to chunk documents, but fixed-size chunking cuts mid-sentence and mid-paragraph. He doesn't know if recursive or semantic chunking would improve answer quality.
- **Goals**: Quickly test different strategies on his FAQ documents, compare chunk boundaries visually, and export the best configuration for his pipeline.

### Tertiary: Sneha (Data Scientist / Researcher)
- **Background**: Evaluating chunking approaches for a research paper on RAG optimization
- **Pain Points**: No standardized tool to benchmark chunking strategies across different document types. Manual comparison is tedious and error-prone.
- **Goals**: Run controlled experiments across multiple documents and strategies, collect metrics (chunk size distribution, overlap coverage, retrieval precision), and export results for analysis.

---

## User Stories

### Epic 1: Document Input & Management

**US-1.1: Upload Document for Chunking**
> As a user, I want to upload a text document (TXT, MD, or PDF) so that I can explore how different chunking strategies split it.

**Acceptance Criteria:**
- Accepts file uploads via drag-and-drop or file picker
- Supported formats: `.txt`, `.md`, `.pdf`
- File size limit: 10MB per document
- Extracts plain text from uploaded file (PDF → text extraction, MD → stripped markdown)
- Displays document preview with character count, word count, and line count
- Stores document in session for repeated chunking experiments

**US-1.2: Paste Text Directly**
> As a user, I want to paste raw text directly into the app so that I can quickly test chunking without needing a file.

**Acceptance Criteria:**
- Large text area input with paste support
- Character count shown in real-time as user types/pastes
- Minimum 50 characters required to run chunking
- Maximum 500,000 characters accepted
- Sample texts provided as quick-load buttons (e.g., "Wikipedia Article", "Legal Contract", "Technical Docs", "Novel Excerpt")
- Pasted text treated identically to uploaded document text

**US-1.3: Use Sample Documents**
> As a user, I want to load pre-built sample documents of different types so that I can quickly see how strategies behave on varied content.

**Acceptance Criteria:**
- At least 5 built-in sample documents:
  - **Wikipedia article** (structured headings, paragraphs, lists)
  - **Legal contract** (numbered clauses, formal language, long sentences)
  - **Technical documentation** (code blocks, short paragraphs, mixed formatting)
  - **News article** (short paragraphs, quotes, datelines)
  - **Academic paper abstract** (dense prose, citations, technical terms)
- One-click load into the workspace
- Document metadata shown (source, word count, character count, structure type)

---

### Epic 2: Chunking Strategy Configuration

**US-2.1: Configure Fixed-Size Chunking**
> As a user, I want to configure fixed-size chunking parameters so that I can control chunk length and overlap precisely.

**Acceptance Criteria:**
- Configurable parameters:
  - **Chunk size**: 100–5000 characters (slider + input, default: 1000)
  - **Overlap**: 0–50% of chunk size (slider + input, default: 200 characters)
- Splits text at exact character boundaries
- Overlap creates shared text between consecutive chunks
- Real-time preview updates as parameters change
- Displays warning if chunk size exceeds typical embedding model limits (~8000 tokens)

**US-2.2: Configure Semantic Chunking**
> As a user, I want to configure semantic chunking that respects sentence and paragraph boundaries so that chunks contain complete thoughts.

**Acceptance Criteria:**
- Two semantic modes:
  - **Sentence-based**: Splits on sentence boundaries (`.`, `!`, `?` followed by whitespace)
  - **Paragraph-based**: Splits on paragraph boundaries (double newline `\n\n`)
- Configurable parameters:
  - **Max chunk size**: Target maximum characters per chunk (default: 1000)
  - **Min chunk size**: Minimum characters before forcing a new chunk (default: 100)
  - **Overlap sentences**: Number of trailing sentences to overlap (default: 1)
- Never cuts mid-sentence (sentence mode) or mid-paragraph (paragraph mode)
- Falls back to character split if a single sentence/paragraph exceeds max chunk size
- Shows which sentence/paragraph boundaries were used as split points

**US-2.3: Configure Recursive Character Chunking**
> As a user, I want to configure recursive character chunking that tries multiple separators in priority order so that chunks respect document structure hierarchically.

**Acceptance Criteria:**
- Default separator hierarchy: `["\n\n", "\n", ". ", " ", ""]`
- Configurable parameters:
  - **Chunk size**: 100–5000 characters (default: 1000)
  - **Overlap**: 0–50% of chunk size (default: 200)
  - **Separators**: Editable ordered list of separator strings
  - **Keep separator**: Toggle — include separator in chunk text or strip it
- Tries first separator; if chunks are still too large, recurses with next separator
- Shows which separator was used for each split point
- Supports custom separator lists (e.g., for code: `["\nclass ", "\ndef ", "\n\n", "\n", " "]`)

**US-2.4: Evaluate Overlap Settings**
> As a user, I want to compare different overlap values side-by-side so that I can find the optimal overlap for my use case.

**Acceptance Criteria:**
- Overlap comparison mode: Run same strategy with 3 different overlap values simultaneously
- Default comparison: 0%, 10%, 20% of chunk size
- Custom overlap values configurable
- For each overlap setting, shows:
  - Total chunk count
  - Average chunk size
  - Total characters (including duplicated overlap text)
  - Overlap ratio (duplicated chars / total chars)
- Visual diff highlighting showing exactly which text is shared between consecutive chunks
- Recommendation based on document type (structured vs. unstructured)

---

### Epic 3: Visual Comparison & Analysis

**US-3.1: Side-by-Side Strategy Comparison**
> As a user, I want to see chunking results from multiple strategies displayed side-by-side so that I can visually compare how each one splits my document.

**Acceptance Criteria:**
- Compare 2–3 strategies simultaneously in a multi-column layout
- Each column shows:
  - Strategy name and configuration summary
  - Chunk count, average size, min/max size
  - Scrollable list of chunks with index numbers
- Chunks are color-coded by strategy for visual distinction
- Synchronized scrolling option: scroll all columns together based on document position
- Click any chunk to highlight its position in the original document

**US-3.2: Document Heatmap View**
> As a user, I want to see a heatmap of the original document showing where each strategy places its chunk boundaries so that I can understand split patterns at a glance.

**Acceptance Criteria:**
- Full document text displayed with colored boundary markers
- Each strategy gets a distinct color for its boundary markers
- Overlap regions highlighted with a different shade/pattern
- Hover over any position to see which chunk(s) from each strategy contain that text
- Toggle strategies on/off in the heatmap
- Zoom in/out on document sections

**US-3.3: Chunk Detail Inspector**
> As a user, I want to click on any individual chunk to see its full content, metadata, and context so that I can evaluate chunk quality.

**Acceptance Criteria:**
- Click a chunk to open detail panel showing:
  - Full chunk text with syntax highlighting
  - Character count, word count, estimated token count
  - Position in document (start/end character indices, percentage)
  - Previous chunk's last 2 sentences (context before)
  - Next chunk's first 2 sentences (context after)
  - Overlap text highlighted (shared with previous/next chunk)
- Copy chunk text to clipboard button
- Navigate to previous/next chunk with arrow buttons

---

### Epic 4: Metrics & Quality Evaluation

**US-4.1: Chunk Size Distribution Analysis**
> As a user, I want to see statistical analysis of chunk sizes for each strategy so that I can evaluate consistency and suitability for my embedding model.

**Acceptance Criteria:**
- Per-strategy metrics:
  - **Count**: Total number of chunks
  - **Mean size**: Average characters per chunk
  - **Median size**: Median characters per chunk
  - **Std deviation**: Size consistency measure
  - **Min / Max**: Smallest and largest chunk
  - **Token estimate**: Mean estimated tokens (chars / 4)
- Histogram chart: Chunk size distribution per strategy
- Box plot: Compare size distributions across strategies
- Flag chunks that exceed common embedding model limits (512, 1024, 8192 tokens)

**US-4.2: Boundary Quality Score**
> As a user, I want a quality score for each strategy's chunk boundaries so that I can objectively compare how well each strategy preserves semantic coherence.

**Acceptance Criteria:**
- Quality metrics per strategy:
  - **Sentence completeness**: % of chunks that start and end on sentence boundaries
  - **Paragraph preservation**: % of paragraphs kept intact within a single chunk
  - **Heading respect**: % of section headings that appear at the start of a chunk (not mid-chunk)
  - **Mid-word splits**: Count of chunks that cut in the middle of a word
  - **Orphan text**: Count of chunks with < 50 characters (likely fragments)
- Overall quality score: Weighted composite (0–100)
- Scoring weights configurable by user
- Comparison table showing all strategies ranked by quality score

**US-4.3: Retrieval Simulation**
> As a user, I want to simulate a retrieval query against each chunking strategy so that I can see which strategy returns the most relevant chunks for a given question.

**Acceptance Criteria:**
- User enters a test question/query
- System embeds all chunks from each strategy using sentence-transformers
- Runs similarity search (top-k) against each strategy's chunks
- Displays per-strategy results:
  - Top 3–5 retrieved chunks with relevance scores
  - Retrieved text highlighted in the original document
  - Context coverage: How much relevant document area is captured
- Side-by-side comparison of retrieved chunks across strategies
- Supports multiple test queries for comprehensive evaluation

**US-4.4: Export Metrics & Results**
> As a user, I want to export chunking results and metrics so that I can use them in my pipeline or share with my team.

**Acceptance Criteria:**
- Export formats:
  - **JSON**: Full results with chunks, metadata, and metrics
  - **CSV**: Chunk list with index, text, size, strategy, overlap info
  - **JSONL**: One chunk per line (ready for embedding pipelines)
  - **Config**: Strategy configuration as JSON (importable into LangChain/LlamaIndex)
- Export scope: Single strategy or all strategies compared
- Include metrics summary in export
- Copy configuration snippet (Python code) for reproducing the chunking in code

---

### Epic 5: Frontend Dashboard

**US-5.1: Main Workspace Layout**
> As a user, I want a clean, intuitive dashboard layout so that I can efficiently configure, run, and compare chunking experiments.

**Acceptance Criteria:**
- Responsive layout with 3 main areas:
  - **Left panel**: Document input (upload/paste/sample) + strategy configuration
  - **Center panel**: Chunk visualization (side-by-side, heatmap, or list view)
  - **Right panel**: Metrics dashboard + retrieval simulation
- Collapsible panels for focused work
- Dark/light mode toggle
- Keyboard shortcuts for common actions (Run: `Ctrl+Enter`, Reset: `Ctrl+R`)

**US-5.2: Real-Time Chunking Preview**
> As a user, I want chunking results to update in real-time as I adjust parameters so that I can interactively explore the parameter space.

**Acceptance Criteria:**
- Debounced parameter updates (300ms delay after last change)
- Loading indicator during re-chunking
- Smooth transitions when chunk count changes
- Preserve scroll position when parameters update
- "Pin" a result to keep it visible while changing parameters for comparison
- Undo/redo for parameter changes

**US-5.3: Experiment History**
> As a user, I want to save and recall previous chunking experiments so that I can compare results across sessions.

**Acceptance Criteria:**
- Auto-save each experiment run with timestamp
- Experiment includes: document, strategy configs, results, metrics
- History panel showing last 20 experiments
- Click to restore any previous experiment
- Compare any two historical experiments side-by-side
- Clear history option
- Persisted in browser localStorage

---

### Epic 6: Backend API

**US-6.1: Chunking API Endpoints**
> As a developer, I want clean REST API endpoints for all chunking operations so that the frontend can communicate with the backend efficiently.

**Acceptance Criteria:**
- Endpoints:
  - `POST /api/chunk` — Run a single chunking strategy on provided text
  - `POST /api/compare` — Run multiple strategies and return comparison results
  - `POST /api/overlap-compare` — Run same strategy with different overlap values
  - `POST /api/metrics` — Calculate quality metrics for chunking results
  - `POST /api/retrieve` — Simulate retrieval query against chunked text
  - `GET /api/samples` — List available sample documents
  - `GET /api/samples/{id}` — Get sample document content
  - `GET /api/health` — Backend health check with library versions
- Request body for `/api/chunk`:
```json
{
  "text": "...",
  "strategy": "fixed | semantic_sentence | semantic_paragraph | recursive",
  "config": {
    "chunk_size": 1000,
    "overlap": 200,
    "separators": ["\n\n", "\n", ". ", " ", ""],
    "keep_separator": true,
    "min_chunk_size": 100
  }
}
```
- Response schema:
```json
{
  "strategy": "recursive",
  "config": { "...applied config..." },
  "chunks": [
    {
      "chunk_id": "uuid",
      "chunk_index": 0,
      "text": "...",
      "char_count": 987,
      "word_count": 164,
      "token_estimate": 246,
      "start_char": 0,
      "end_char": 987,
      "position_in_document": 0.0,
      "separator_used": "\n\n",
      "overlap_with_previous": 0,
      "overlap_with_next": 200,
      "starts_on_sentence_boundary": true,
      "ends_on_sentence_boundary": true
    }
  ],
  "metrics": {
    "total_chunks": 12,
    "mean_chunk_size": 1023,
    "median_chunk_size": 998,
    "std_chunk_size": 87,
    "min_chunk_size": 456,
    "max_chunk_size": 1200,
    "total_characters": 12276,
    "overlap_ratio": 0.16,
    "sentence_completeness": 0.92,
    "quality_score": 85
  },
  "processing_time_ms": 45
}
```

**US-6.2: Retrieval Simulation API**
> As a developer, I want the retrieval simulation to use real embeddings and vector search so that quality comparisons are meaningful.

**Acceptance Criteria:**
- Uses `sentence-transformers/all-MiniLM-L6-v2` for embedding generation
- Embeds all chunks from each strategy into a temporary ChromaDB collection
- Runs cosine similarity search for the user's query
- Returns top-k results with similarity scores
- Cleans up temporary collections after comparison
- Caches embeddings for same text + strategy combination (avoid re-embedding on parameter tweaks)
- Endpoint response time < 5s for documents up to 50,000 characters

---

## Technical Requirements

### Tech Stack

**Backend:**
| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | FastAPI | Async REST API with auto-generated docs |
| **Server** | Uvicorn | ASGI server |
| **Chunking** | LangChain Text Splitters | RecursiveCharacterTextSplitter, CharacterTextSplitter |
| **NLP** | NLTK + spaCy | Sentence tokenization, boundary detection |
| **Embeddings** | sentence-transformers | Chunk embedding for retrieval simulation |
| **Vector Store** | ChromaDB | Temporary vector store for retrieval benchmarks |
| **PDF Parsing** | PyPDF2 | Text extraction from uploaded PDFs |
| **Validation** | Pydantic | Request/response schema validation |

**Frontend:**
| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | React 19 | Component-based UI |
| **Build Tool** | Vite | Fast dev server + production bundler |
| **Styling** | Tailwind CSS | Utility-first responsive styling |
| **Charts** | Recharts or Chart.js | Histograms, box plots, bar charts |
| **Icons** | Lucide React | Consistent icon set |
| **HTTP Client** | Axios | API communication |
| **State** | React Context + useReducer | Experiment state management |

### Architecture
```
chunking-strategies-explorer/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                  # FastAPI app, CORS, router registration
│   │   ├── config.py                # Defaults, limits, model config
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes/
│   │   │       ├── __init__.py
│   │   │       ├── chunking.py      # /api/chunk, /api/compare, /api/overlap-compare
│   │   │       ├── metrics.py       # /api/metrics
│   │   │       ├── retrieval.py     # /api/retrieve
│   │   │       ├── samples.py       # /api/samples
│   │   │       └── health.py        # /api/health
│   │   │
│   │   ├── chunking/
│   │   │   ├── __init__.py
│   │   │   ├── fixed.py             # Fixed-size character chunking
│   │   │   ├── semantic.py          # Sentence-based + paragraph-based chunking
│   │   │   ├── recursive.py         # Recursive character text splitting
│   │   │   └── base.py              # BaseChunker interface + Chunk model
│   │   │
│   │   ├── evaluation/
│   │   │   ├── __init__.py
│   │   │   ├── metrics.py           # Size stats, boundary quality, quality score
│   │   │   └── retrieval.py         # Embedding + vector search simulation
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── chunk.py             # Chunk, ChunkResult Pydantic models
│   │   │   └── schemas.py           # API request/response schemas
│   │   │
│   │   └── samples/
│   │       ├── __init__.py
│   │       ├── loader.py            # Sample document loader
│   │       └── documents/           # Built-in sample .txt/.md files
│   │           ├── wikipedia_article.txt
│   │           ├── legal_contract.txt
│   │           ├── technical_docs.md
│   │           ├── news_article.txt
│   │           └── academic_abstract.txt
│   │
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DocumentInput.jsx     # Upload, paste, sample selector
│   │   │   ├── StrategyConfig.jsx    # Strategy selection + parameter controls
│   │   │   ├── ChunkViewer.jsx       # Side-by-side chunk display
│   │   │   ├── HeatmapView.jsx       # Document heatmap with boundaries
│   │   │   ├── ChunkInspector.jsx    # Single chunk detail panel
│   │   │   ├── MetricsDashboard.jsx  # Charts, scores, distribution analysis
│   │   │   ├── RetrievalSim.jsx      # Query input + retrieval results
│   │   │   ├── OverlapCompare.jsx    # Overlap value comparison view
│   │   │   └── ExperimentHistory.jsx # Saved experiments list
│   │   │
│   │   ├── api/
│   │   │   └── client.js            # Axios API client
│   │   │
│   │   ├── context/
│   │   │   └── ExperimentContext.jsx # Global experiment state
│   │   │
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
│
├── assets/                           # Screenshots for README
└── README.md
```

### Dependencies

**Backend (`requirements.txt`):**
```
fastapi>=0.109.0
uvicorn>=0.27.0
pydantic>=2.5.0
langchain>=0.1.0
langchain-text-splitters>=0.0.1
nltk>=3.8.0
sentence-transformers>=2.2.2
chromadb>=0.4.18
PyPDF2>=3.0.0
python-multipart>=0.0.6
python-dotenv>=1.0.0
numpy>=1.24.0
```

**Frontend (`package.json` key deps):**
```
react, react-dom, vite, tailwindcss, axios, lucide-react, recharts
```

### Security
- File uploads validated by extension and content inspection
- Maximum file size enforced at 10MB
- Text input capped at 500,000 characters
- No user data persisted on server (stateless API, all state in browser)
- CORS restricted to frontend origin
- No external API calls (all processing local)

---

## Non-Functional Requirements

| Aspect | Requirement |
|--------|-------------|
| **Performance** | Single strategy chunking < 500ms for documents up to 100K chars |
| **Performance** | Comparison of 3 strategies < 2s |
| **Performance** | Retrieval simulation < 5s (includes embedding generation) |
| **Responsiveness** | Parameter changes reflect in UI within 500ms |
| **File Size** | Support documents up to 10MB / 500K characters |
| **Browser Support** | Chrome, Firefox, Safari, Edge (latest 2 versions) |
| **Accessibility** | Keyboard navigable, screen reader compatible labels |
| **Storage** | Experiment history in localStorage (max 20 experiments, ~5MB) |

---

## Future Considerations (Post-MVP)

1. **Token-Aware Chunking**: Split by actual token count using tiktoken (model-specific tokenizers)
2. **Custom Strategy Builder**: Visual drag-and-drop pipeline for creating hybrid chunking strategies
3. **Batch Document Comparison**: Upload multiple documents and compare strategy performance across all of them
4. **LangChain/LlamaIndex Export**: Generate ready-to-use Python code snippets for the selected strategy
5. **Embedding Model Comparison**: Test same chunks with different embedding models (OpenAI, Cohere, BGE)
6. **Overlap Optimization**: Auto-suggest optimal overlap based on document structure analysis
7. **Multi-Language Support**: Sentence boundary detection for non-English languages
8. **Collaborative Mode**: Share experiment results via shareable URL
9. **CI/CD Integration**: API endpoint to run chunking quality checks in automated pipelines
10. **Plugin System**: Register custom chunking strategies via a plugin interface

---

## Definition of Done

- [ ] All acceptance criteria met and tested
- [ ] 3 chunking strategies fully implemented (fixed, semantic, recursive)
- [ ] Overlap comparison mode working with visual diff
- [ ] Side-by-side comparison view with synchronized scrolling
- [ ] Document heatmap view with boundary markers
- [ ] Chunk quality metrics calculated and displayed (size stats, boundary quality, quality score)
- [ ] Retrieval simulation working with real embeddings and vector search
- [ ] 5 sample documents included and loadable
- [ ] Export in JSON, CSV, JSONL, and config formats
- [ ] Experiment history saved in localStorage
- [ ] Frontend responsive and accessible
- [ ] API documentation auto-generated at `/docs`
- [ ] README with setup instructions, screenshots, and architecture diagram
- [ ] Performance benchmarks met (chunking < 500ms, retrieval sim < 5s)

---

**Estimated Effort**: 2–3 weeks (1 developer)
**MVP Target**: Week 1 (3 strategies + side-by-side comparison + basic metrics)
**Full Feature Set**: Week 2–3 (Retrieval simulation, heatmap view, overlap analysis, experiment history, export)
