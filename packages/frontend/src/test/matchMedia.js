// jsdom n'implémente pas matchMedia : simule la préférence système et ses changements.
export const mockSystemTheme = (theme) => {
  const listeners = new Set();
  const query = {
    addEventListener: (_event, listener) => listeners.add(listener),
    matches: theme === 'dark',
    removeEventListener: (_event, listener) => listeners.delete(listener)
  };
  const queries = [];
  window.matchMedia = (media) => {
    queries.push(media);
    return query;
  };
  return {
    change: (next) => {
      query.matches = next === 'dark';
      listeners.forEach((listener) => listener({ matches: query.matches }));
    },
    listeners,
    queries
  };
};

export const resetTheme = () => {
  delete window.matchMedia;
  document.documentElement.classList.remove('dark');
};
