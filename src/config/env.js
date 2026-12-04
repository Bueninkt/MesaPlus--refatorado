const rawDelay = import.meta.env.VITE_MOCK_DELAY_MS;
const parsedDelay = Number(rawDelay ?? 300);

export const env = {
  useMocks: import.meta.env.VITE_USE_MOCKS !== 'false',
  mockDelayMs: Number.isFinite(parsedDelay) && parsedDelay >= 0 ? parsedDelay : 300,
  apiUrl: (import.meta.env.VITE_API_URL || 'http://localhost:8080/v1/mesa-plus').replace(/\/$/, ''),
};
