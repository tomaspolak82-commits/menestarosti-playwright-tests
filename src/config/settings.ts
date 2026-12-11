import path from 'path';
import dotenv from 'dotenv';

// Local runs read BASE_URL from .env; secrets (PAGESPEED_API_KEY) are never stored in .env:
// locally they come from Bitwarden Secrets Manager via bws-run, in CI from the workflow (GitHub Secrets).
// dotenv does not override variables that are already set, so a key injected by bws-run wins.
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

const HINTS: Record<string, string> = {
  BASE_URL: 'Add it to src/config/.env (see src/config/.env.example).',
  PAGESPEED_API_KEY: 'Run the tests via bws-run (see README, section "Spuštění na počítači"); do not put the key into .env.',
};

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. ${HINTS[name] ?? ''}`.trim());
  }
  return value;
}

export const settings = {
  baseURL: required('BASE_URL'),
  // Read lazily: only performance tests need the key.
  get pageSpeedApiKey(): string {
    return required('PAGESPEED_API_KEY');
  },
};
