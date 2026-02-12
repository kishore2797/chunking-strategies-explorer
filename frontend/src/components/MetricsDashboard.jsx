import { BarChart3, Award, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#4f46e5', '#059669', '#d97706', '#e11d48'];
const STRATEGY_LABELS = {
  fixed: 'Fixed',
  semantic_sentence: 'Sentence',
  semantic_paragraph: 'Paragraph',
  recursive: 'Recursive',
};

function MetricCard({ label, value, sub }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 text-center">
      <div className="text-lg font-bold text-gray-800">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}

export default function MetricsDashboard({ results, documentStats }) {
  if (!results || results.length === 0) return null;

  const chartData = results.map((r, i) => ({
    name: STRATEGY_LABELS[r.strategy] || r.strategy,
    chunks: r.metrics.total_chunks,
    avgSize: Math.round(r.metrics.mean_chunk_size),
    quality: r.metrics.quality_score,
    overlap: Math.round(r.metrics.overlap_ratio * 100),
    color: COLORS[i % COLORS.length],
  }));

  const best = results.reduce((a, b) =>
    a.metrics.quality_score >= b.metrics.quality_score ? a : b
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 space-y-5">
      <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        <BarChart3 size={20} className="text-indigo-600" />
        Metrics Dashboard
      </h2>

      {/* Document stats */}
      {documentStats && (
        <div className="grid grid-cols-4 gap-2">
          <MetricCard label="Characters" value={documentStats.char_count?.toLocaleString()} />
          <MetricCard label="Words" value={documentStats.word_count?.toLocaleString()} />
          <MetricCard label="Lines" value={documentStats.line_count?.toLocaleString()} />
          <MetricCard label="Paragraphs" value={documentStats.paragraph_count?.toLocaleString()} />
        </div>
      )}

      {/* Best strategy badge */}
      <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg p-3">
        <Award size={18} className="text-green-600" />
        <span className="text-sm font-medium text-green-800">
          Best: <strong>{STRATEGY_LABELS[best.strategy] || best.strategy}</strong> — Quality Score {best.metrics.quality_score}/100
        </span>
      </div>

      {/* Per-strategy metrics table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2 text-gray-500 font-medium">Strategy</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Chunks</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Avg Size</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Std Dev</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Min</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Max</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Overlap %</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Sent. Complete</th>
              <th className="text-right py-2 px-2 text-gray-500 font-medium">Quality</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 px-2 font-medium" style={{ color: COLORS[i % COLORS.length] }}>
                  {STRATEGY_LABELS[r.strategy] || r.strategy}
                </td>
                <td className="text-right py-2 px-2">{r.metrics.total_chunks}</td>
                <td className="text-right py-2 px-2">{Math.round(r.metrics.mean_chunk_size)}</td>
                <td className="text-right py-2 px-2">{Math.round(r.metrics.std_chunk_size)}</td>
                <td className="text-right py-2 px-2">{r.metrics.min_chunk_size}</td>
                <td className="text-right py-2 px-2">{r.metrics.max_chunk_size}</td>
                <td className="text-right py-2 px-2">{(r.metrics.overlap_ratio * 100).toFixed(1)}%</td>
                <td className="text-right py-2 px-2">{(r.metrics.sentence_completeness * 100).toFixed(0)}%</td>
                <td className="text-right py-2 px-2 font-bold">{r.metrics.quality_score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Chunk count chart */}
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
            <TrendingUp size={14} /> Chunk Count
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="chunks" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quality score chart */}
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-1">
            <Award size={14} /> Quality Score
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="quality" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
