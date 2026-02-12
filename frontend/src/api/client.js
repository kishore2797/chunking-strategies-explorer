import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function chunkText(text, strategy, config = {}) {
  const { data } = await api.post('/chunk', { text, strategy, config });
  return data;
}

export async function compareStrategies(text, strategies) {
  const { data } = await api.post('/compare', { text, strategies });
  return data;
}

export async function overlapCompare(text, strategy, baseConfig, overlaps) {
  const { data } = await api.post('/overlap-compare', {
    text,
    strategy,
    base_config: baseConfig,
    overlaps,
  });
  return data;
}

export async function simulateRetrieval(text, query, strategies, topK = 5) {
  const { data } = await api.post('/retrieve', {
    text,
    query,
    strategies,
    top_k: topK,
  });
  return data;
}

export async function getSamples() {
  const { data } = await api.get('/samples');
  return data;
}

export async function getSample(id) {
  const { data } = await api.get(`/samples/${id}`);
  return data;
}

export async function getHealth() {
  const { data } = await api.get('/health');
  return data;
}
