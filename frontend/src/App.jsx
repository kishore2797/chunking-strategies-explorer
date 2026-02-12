import { useState } from 'react';
import { Scissors } from 'lucide-react';
import DocumentInput from './components/DocumentInput';
import StrategyConfig from './components/StrategyConfig';
import ChunkViewer from './components/ChunkViewer';
import MetricsDashboard from './components/MetricsDashboard';
import HeatmapView from './components/HeatmapView';
import RetrievalSim from './components/RetrievalSim';
import { compareStrategies } from './api/client';

const DEFAULT_STRATEGIES = [
  { strategy: 'fixed', config: { chunk_size: 1000, overlap: 200, min_chunk_size: 100 } },
  { strategy: 'semantic_sentence', config: { chunk_size: 1000, overlap: 200, min_chunk_size: 100 } },
  { strategy: 'recursive', config: { chunk_size: 1000, overlap: 200, min_chunk_size: 100 } },
];

function App() {
  const [text, setText] = useState('');
  const [strategies, setStrategies] = useState(DEFAULT_STRATEGIES);
  const [results, setResults] = useState(null);
  const [documentStats, setDocumentStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [view, setView] = useState('chunks'); // chunks | heatmap

  async function handleRun() {
    if (text.length < 50) return;
    setLoading(true);
    setError(null);
    try {
      const data = await compareStrategies(text, strategies);
      setResults(data.results);
      setDocumentStats(data.document_stats);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Something went wrong');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Scissors size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Chunking Strategies Explorer</h1>
              <p className="text-xs text-gray-500">Compare fixed-size, semantic, and recursive chunking</p>
            </div>
          </div>
          {results && (
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setView('chunks')}
                className={`text-xs px-3 py-1.5 rounded-md font-medium transition ${
                  view === 'chunks' ? 'bg-white shadow text-indigo-700' : 'text-gray-500'
                }`}
              >
                Chunks
              </button>
              <button
                onClick={() => setView('heatmap')}
                className={`text-xs px-3 py-1.5 rounded-md font-medium transition ${
                  view === 'heatmap' ? 'bg-white shadow text-indigo-700' : 'text-gray-500'
                }`}
              >
                Heatmap
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-[1600px] mx-auto px-4 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left sidebar — input + config */}
          <div className="lg:col-span-3 space-y-4">
            <DocumentInput text={text} onTextChange={setText} />
            <StrategyConfig
              strategies={strategies}
              onStrategiesChange={setStrategies}
              onRun={handleRun}
              loading={loading}
              textReady={text.length >= 50}
            />
          </div>

          {/* Center — results */}
          <div className="lg:col-span-6 space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
                {error}
              </div>
            )}

            {view === 'chunks' && <ChunkViewer results={results} />}
            {view === 'heatmap' && results && (
              <HeatmapView text={text} results={results} />
            )}

            {results && (
              <RetrievalSim text={text} strategies={strategies} />
            )}
          </div>

          {/* Right sidebar — metrics */}
          <div className="lg:col-span-3">
            <MetricsDashboard results={results} documentStats={documentStats} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
