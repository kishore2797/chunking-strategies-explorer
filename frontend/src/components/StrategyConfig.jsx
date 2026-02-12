import { useState } from 'react';
import { Settings, Plus, X } from 'lucide-react';

const STRATEGIES = [
  { value: 'fixed', label: 'Fixed-Size', desc: 'Split at exact character boundaries' },
  { value: 'semantic_sentence', label: 'Semantic (Sentence)', desc: 'Split on sentence boundaries' },
  { value: 'semantic_paragraph', label: 'Semantic (Paragraph)', desc: 'Split on paragraph boundaries' },
  { value: 'recursive', label: 'Recursive Character', desc: 'Try separators in priority order' },
];

const DEFAULT_CONFIG = { chunk_size: 1000, overlap: 200, min_chunk_size: 100 };

function StrategyPanel({ entry, index, onUpdate, onRemove, canRemove }) {
  const { strategy, config } = entry;

  function setStrategy(val) {
    onUpdate(index, { ...entry, strategy: val });
  }
  function setConfig(key, val) {
    onUpdate(index, { ...entry, config: { ...config, [key]: val } });
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative">
      {canRemove && (
        <button
          onClick={() => onRemove(index)}
          className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition"
        >
          <X size={16} />
        </button>
      )}

      <select
        value={strategy}
        onChange={(e) => setStrategy(e.target.value)}
        className="w-full p-2 border border-gray-300 rounded-lg text-sm font-medium bg-white focus:ring-2 focus:ring-indigo-500 outline-none mb-3"
      >
        {STRATEGIES.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>

      <p className="text-xs text-gray-500 mb-3">
        {STRATEGIES.find((s) => s.value === strategy)?.desc}
      </p>

      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium text-gray-600 block mb-1">
            Chunk Size: {config.chunk_size}
          </label>
          <input
            type="range"
            min={100}
            max={5000}
            step={50}
            value={config.chunk_size}
            onChange={(e) => setConfig('chunk_size', Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>100</span><span>5000</span>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-600 block mb-1">
            Overlap: {config.overlap}
          </label>
          <input
            type="range"
            min={0}
            max={Math.floor(config.chunk_size / 2)}
            step={10}
            value={config.overlap}
            onChange={(e) => setConfig('overlap', Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0</span><span>{Math.floor(config.chunk_size / 2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StrategyConfig({ strategies, onStrategiesChange, onRun, loading, textReady }) {
  function addStrategy() {
    if (strategies.length >= 4) return;
    onStrategiesChange([
      ...strategies,
      { strategy: 'recursive', config: { ...DEFAULT_CONFIG } },
    ]);
  }

  function updateEntry(index, entry) {
    const next = [...strategies];
    next[index] = entry;
    onStrategiesChange(next);
  }

  function removeEntry(index) {
    onStrategiesChange(strategies.filter((_, i) => i !== index));
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Settings size={20} className="text-indigo-600" />
        Strategy Configuration
      </h2>

      <div className="space-y-3">
        {strategies.map((entry, i) => (
          <StrategyPanel
            key={i}
            entry={entry}
            index={i}
            onUpdate={updateEntry}
            onRemove={removeEntry}
            canRemove={strategies.length > 1}
          />
        ))}
      </div>

      {strategies.length < 4 && (
        <button
          onClick={addStrategy}
          className="mt-3 w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition flex items-center justify-center gap-1"
        >
          <Plus size={16} /> Add Strategy
        </button>
      )}

      <button
        onClick={onRun}
        disabled={loading || !textReady}
        className="mt-4 w-full py-2.5 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {loading ? 'Chunking...' : 'Compare Strategies'}
      </button>
    </div>
  );
}
