import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
