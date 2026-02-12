"""Application configuration and defaults."""

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
MAX_TEXT_LENGTH = 500_000  # characters
MIN_TEXT_LENGTH = 50

DEFAULT_CHUNK_SIZE = 1000
DEFAULT_OVERLAP = 200
MIN_CHUNK_SIZE = 100
MAX_CHUNK_SIZE = 5000

DEFAULT_SEPARATORS = ["\n\n", "\n", ". ", " ", ""]

SUPPORTED_EXTENSIONS = {".txt", ".md", ".pdf"}

EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]
