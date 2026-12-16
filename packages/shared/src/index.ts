export const APP_NAME = 'Conectaê';
export const APP_TAGLINE = 'Encontre. Compare. Contrate.';

/** Resposta de `GET /health` da API. */
export interface HealthResponse {
  status: 'ok';
  service: string;
}

export * from './money.js';
export * from './status.js';
