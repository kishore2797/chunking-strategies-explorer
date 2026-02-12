import { useState } from 'react';
import { Search, Zap, ExternalLink } from 'lucide-react';
import { simulateRetrieval } from '../api/client';

const STRATEGY_LABELS = {
  fixed: 'Fixed',
  semantic_sentence: 'Sentence',
  semantic_paragraph: 'Paragraph',
  recursive: 'Recursive',
};

const COLORS = ['#4f46e5', '#059669', '#d97706', '#e11d48'];

export default function RetrievalSim({ text, strategies }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim() || !text || !strategies?.length) return;
    setLoading(true);
    try {
      const data = await simulateRetrieval(text, query, strategies, 5);
      setResults(data.results);
      setElapsed(data.processing_time_ms);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  const ready = text?.length >= 50 && strategies?.length > 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Zap size={20} className="text-indigo-600" />
        Retrieval Simulation
      </h2>

      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ready ? 'Ask a question to test retrieval...' : 'Load a document and run comparison first'}
          disabled={!ready}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={loading || !ready || !query.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
        >
          <Search size={14} />
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {results && (
        <>
          <div className="text-xs text-gray-400 mb-3">
            Retrieved in {elapsed.toFixed(0)}ms across {results.length} strategies
          </div>

          <div className={`grid gap-4 ${results.length === 1 ? 'grid-cols-1' : results.length === 2 ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
            {results.map((sr, si) => (
              <div key={si}>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-xs font-bold text-white px-2 py-0.5 rounded"
                    style={{ backgroundColor: COLORS[si % COLORS.length] }}
                  >
                    {STRATEGY_LABELS[sr.strategy] || sr.strategy}
                  </span>
                  <span className="text-xs text-gray-400">{sr.hits.length} hits</span>
                </div>
                <div className="space-y-2">
                  {sr.hits.map((hit, hi) => (
                    <div key={hi} className="border border-gray-200 rounded-lg p-2.5 bg-gray-50">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-500">
                          Chunk #{hit.chunk_index}
                        </span>
                        <span className="text-xs font-mono bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                          {(hit.score * 100).toFixed(1)}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 font-mono whitespace-pre-wrap line-clamp-4">
                        {hit.text.slice(0, 300)}{hit.text.length > 300 ? '…' : ''}
                      </p>
                    </div>
                  ))}
                  {sr.hits.length === 0 && (
                    <p className="text-xs text-gray-400 italic">No relevant chunks found</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!results && !loading && (
        <p className="text-xs text-gray-400 text-center py-4">
          Enter a query to simulate retrieval against each chunking strategy
        </p>
      )}
    </div>
  );
}
