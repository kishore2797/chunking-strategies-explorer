import { useState } from 'react';
import { Map, Eye, EyeOff } from 'lucide-react';

const COLORS = [
  { bg: 'rgba(79,70,229,0.15)', border: '#4f46e5', name: 'indigo' },
  { bg: 'rgba(5,150,105,0.15)', border: '#059669', name: 'emerald' },
  { bg: 'rgba(217,119,6,0.15)', border: '#d97706', name: 'amber' },
  { bg: 'rgba(225,29,72,0.15)', border: '#e11d48', name: 'rose' },
];

const STRATEGY_LABELS = {
  fixed: 'Fixed',
  semantic_sentence: 'Sentence',
  semantic_paragraph: 'Paragraph',
  recursive: 'Recursive',
};

export default function HeatmapView({ text, results }) {
  const [visible, setVisible] = useState(() => results.map(() => true));

  if (!text || !results || results.length === 0) return null;

  function toggleStrategy(idx) {
    setVisible((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  }

  // Collect all boundary positions
  const boundaries = [];
  results.forEach((result, ri) => {
    if (!visible[ri]) return;
    result.chunks.forEach((chunk) => {
      boundaries.push({ pos: chunk.start_char, type: 'start', ri, idx: chunk.chunk_index });
      boundaries.push({ pos: chunk.end_char, type: 'end', ri, idx: chunk.chunk_index });
    });
  });
  boundaries.sort((a, b) => a.pos - b.pos);

  // Build segments between boundary positions
  const positions = [...new Set(boundaries.map((b) => b.pos))].sort((a, b) => a - b);
  if (positions[0] !== 0) positions.unshift(0);
  if (positions[positions.length - 1] !== text.length) positions.push(text.length);

  const segments = [];
  for (let i = 0; i < positions.length - 1; i++) {
    const start = positions[i];
    const end = positions[i + 1];
    if (end <= start) continue;

    // Which strategies cover this segment?
    const covering = [];
    results.forEach((result, ri) => {
      if (!visible[ri]) return;
      for (const chunk of result.chunks) {
        if (chunk.start_char <= start && chunk.end_char >= end) {
          covering.push(ri);
          break;
        }
      }
    });

    segments.push({ start, end, text: text.slice(start, end), covering });
  }

  // Only show first ~3000 chars for performance
  const maxChars = 3000;
  const truncated = text.length > maxChars;
  const displaySegments = segments.filter((s) => s.start < maxChars);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Map size={20} className="text-indigo-600" />
        Document Heatmap
      </h2>

      {/* Toggle buttons */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => toggleStrategy(i)}
            className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border transition"
            style={{
              backgroundColor: visible[i] ? COLORS[i % COLORS.length].bg : 'transparent',
              borderColor: COLORS[i % COLORS.length].border,
              color: COLORS[i % COLORS.length].border,
              opacity: visible[i] ? 1 : 0.4,
            }}
          >
            {visible[i] ? <Eye size={12} /> : <EyeOff size={12} />}
            {STRATEGY_LABELS[r.strategy] || r.strategy}
          </button>
        ))}
      </div>

      {/* Heatmap text */}
      <div className="font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto border border-gray-100 rounded-lg p-3 bg-gray-50">
        {displaySegments.map((seg, i) => {
          if (seg.covering.length === 0) {
            return <span key={i}>{seg.text}</span>;
          }
          // Use first covering strategy's color, with intensity based on overlap count
          const primary = seg.covering[0];
          const opacity = Math.min(0.1 + seg.covering.length * 0.12, 0.5);
          return (
            <span
              key={i}
              style={{
                backgroundColor: COLORS[primary % COLORS.length].border + Math.round(opacity * 255).toString(16).padStart(2, '0'),
                borderBottom: seg.covering.length > 1 ? `2px solid ${COLORS[seg.covering[1] % COLORS.length].border}` : 'none',
              }}
              title={`Covered by: ${seg.covering.map((ri) => STRATEGY_LABELS[results[ri].strategy] || results[ri].strategy).join(', ')}`}
            >
              {seg.text}
            </span>
          );
        })}
        {truncated && (
          <span className="text-gray-400 italic"> ... (showing first {maxChars.toLocaleString()} of {text.length.toLocaleString()} characters)</span>
        )}
      </div>
    </div>
  );
}
