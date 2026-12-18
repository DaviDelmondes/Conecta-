import type { NextConfig } from 'next';

// Definido só no workflow do GitHub Pages (ex.: "/Conecta-"): gera o site estático em `out/`.
const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  // Arquivos de public/ usados em <img> precisam do mesmo prefixo do site.
  env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath ?? '' },
  ...(pagesBasePath !== undefined && {
    output: 'export',
    basePath: pagesBasePath,
    trailingSlash: true,
  }),
  // As instruções para agentes ficam no CLAUDE.md da raiz.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
