// Relative paths of site pages. The only place where page paths are written.
export const pages = {
  home: '/',
  articles: '/clanky/',
  games: '/hry-pro-senior/',
  puzzle: '/skladaci-puzzle/',
  // Since 2026-12 the games page links to this WordPress page, not to the poznej-podvod subdomain.
  scamGame: '/poznej-podvod/',
  downloads: '/materialy-ke-stazeni/',
  about: '/about-us/',
  contact: '/kontakty/',
  privacy: '/ochrana-osobnich-udaju/',
  passwordArticle: '/bezpecne-heslo-pro-seniory/',
} as const;
