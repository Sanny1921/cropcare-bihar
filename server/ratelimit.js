// Small in-memory limit per visitor, so one phone cannot use up the free AI quota.
function createLimiter({ max, windowMs, maxKeys = 5000, now = Date.now }) {
  const hits = new Map();
  return function allow(key) {
    const t = now();
    const recent = (hits.get(key) || []).filter((time) => t - time < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(t);
    hits.delete(key); // re-insert so the oldest visitor is always first
    hits.set(key, recent);
    if (hits.size > maxKeys) hits.delete(hits.keys().next().value);
    return true;
  };
}

module.exports = { createLimiter };
