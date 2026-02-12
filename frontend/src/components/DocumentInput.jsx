import { useState, useEffect } from 'react';
import { Upload, FileText, Clipboard, BookOpen } from 'lucide-react';
import { getSamples, getSample } from '../api/client';

export default function DocumentInput({ text, onTextChange }) {
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('paste'); // paste | samples

  useEffect(() => {
    getSamples().then(setSamples).catch(() => {});
  }, []);

  async function loadSample(id) {
    setLoading(true);
    try {
      const doc = await getSample(id);
      onTextChange(doc.text);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onTextChange(ev.target.result);
    reader.readAsText(file);
  }

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <FileText size={20} className="text-indigo-600" />
        Document Input
      </h2>

      {/* Tabs */}
      <div className="flex gap-1 mb-3 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setTab('paste')}
          className={`flex-1 text-sm py-1.5 px-3 rounded-md font-medium transition ${
            tab === 'paste' ? 'bg-white shadow text-indigo-700' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clipboard size={14} className="inline mr-1 -mt-0.5" /> Paste / Upload
        </button>
        <button
          onClick={() => setTab('samples')}
          className={`flex-1 text-sm py-1.5 px-3 rounded-md font-medium transition ${
            tab === 'samples' ? 'bg-white shadow text-indigo-700' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <BookOpen size={14} className="inline mr-1 -mt-0.5" /> Samples
        </button>
      </div>

      {tab === 'paste' && (
        <>
          <textarea
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Paste your text here (min 50 characters)..."
            className="w-full h-48 p-3 border border-gray-300 rounded-lg text-sm font-mono resize-y focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          />
          <div className="flex items-center justify-between mt-2">
            <div className="text-xs text-gray-500">
              {charCount.toLocaleString()} chars · {wordCount.toLocaleString()} words
            </div>
            <label className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 cursor-pointer font-medium">
              <Upload size={14} />
              Upload file
              <input type="file" accept=".txt,.md,.pdf" onChange={handleFile} className="hidden" />
            </label>
          </div>
        </>
      )}

      {tab === 'samples' && (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {samples.map((s) => (
            <button
              key={s.id}
              onClick={() => loadSample(s.id)}
              disabled={loading}
              className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-indigo-400 hover:bg-indigo-50 transition"
            >
              <div className="font-medium text-sm text-gray-800">{s.title}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.description}</div>
              <div className="text-xs text-gray-400 mt-1">
                <span className="bg-gray-100 px-1.5 py-0.5 rounded">{s.category}</span>
                <span className="ml-2">{s.word_count.toLocaleString()} words</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
