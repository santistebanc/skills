export function defineLab({ fixtures, cases }) {
  const samples = new Map(Object.entries(fixtures).map(([name, value]) => [name, JSON.stringify(value)]));
  const entries = new Map();
  for (const item of cases) {
    const { id, title, component, state, fixture } = item;
    if (!id || entries.has(id)) throw new Error(`Invalid or duplicate lab case: ${id}`);
    if (!samples.has(fixture)) throw new Error(`Unknown fixture for ${id}: ${fixture}`);
    entries.set(id, Object.freeze({ id, title, component, state, fixture }));
  }

  return {
    cases: Object.freeze([...entries.values()]),
    load(id) {
      const entry = entries.get(id);
      if (!entry) throw new Error(`Unknown lab case: ${id}`);
      return { entry, data: JSON.parse(samples.get(entry.fixture)) };
    },
  };
}