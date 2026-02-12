import { useState } from 'react';
import { Copy, Check, ChevronDown, ChevronUp, Layers } from 'lucide-react';

const COLORS = [
  { bg: 'bg-indigo-50', border: 'border-indigo-300', badge: 'bg-indigo-600', text: 'text-indigo-700' },
  { bg: 'bg-emerald-50', border: 'border-emerald-300', badge: 'bg-emerald-600', text: 'text-emerald-700' },
  { bg: 'bg-amber-50', border: 'border-amber-300', badge: 'bg-amber-600', text: 'text-amber-700' },
  { bg: 'bg-rose-50', border: 'border-rose-300', badge: 'bg-rose-600', text: 'text-rose-700' },
];

const STRATEGY_LABELS = {
  fixed: 'Fixed-Size',
  semantic_sentence: 'Sentence',
  semantic_paragraph: 'Paragraph',
  recursive: 'Recursive',
};

function ChunkCard({ chunk, color }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(chunk.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const preview = chunk.text.length > 200 ? chunk.text.slice(0, 200) + '…' : chunk.text;

  return (
    <div className={`border ${color.border} rounded-lg p-3 ${color.bg} transition`}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-gray-500">#{chunk.chunk_index}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">{chunk.char_count} chars</span>
          <span className="text-xs text-gray-400">~{chunk.token_estimate} tokens</span>
          <button onClick={copy} className="text-gray-400 hover:text-gray-600">
            {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
          </button>
        </div>
      </div>
      <p className="text-xs text-gray-700 font-mono whitespace-pre-wrap leading-relaxed">
        {expanded ? chunk.text : preview}
      </p>
      {chunk.text.length > 200 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className={`mt-1.5 text-xs font-medium ${color.text} flex items-center gap-0.5`}
        >
          {expanded ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> More</>}
        </button>
      )}
      <div className="mt-1.5 flex gap-2 flex-wrap">
        {chunk.starts_on_sentence_boundary && (
          <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">sentence start</span>
        )}
        {chunk.ends_on_sentence_boundary && (
          <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">sentence end</span>
        )}
        {chunk.overlap_with_previous > 0 && (
          <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">
            overlap: {chunk.overlap_with_previous}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ChunkViewer({ results }) {
  if (!results || results.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <Layers size={40} className="mx-auto text-gray-300 mb-3" />
        <p className="text-gray-400 text-sm">Configure strategies and click "Compare" to see results</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Layers size={20} className="text-indigo-600" />
        Chunk Comparison
      </h2>

      <div className={`grid gap-4 ${results.length === 1 ? 'grid-cols-1' : results.length === 2 ? 'grid-cols-2' : results.length === 3 ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-4'}`}>
        {results.map((result, ri) => {
          const color = COLORS[ri % COLORS.length];
          return (
            <div key={ri} className="min-w-0">
              <div className="flex items-center gap-2 mb-3 sticky top-0 bg-white py-1 z-10">
                <span className={`${color.badge} text-white text-xs font-bold px-2 py-0.5 rounded`}>
                  {STRATEGY_LABELS[result.strategy] || result.strategy}
                </span>
                <span className="text-xs text-gray-500">
                  {result.metrics.total_chunks} chunks · {result.processing_time_ms}ms
                </span>
              </div>
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {result.chunks.map((chunk) => (
                  <ChunkCard key={chunk.chunk_id} chunk={chunk} color={color} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
