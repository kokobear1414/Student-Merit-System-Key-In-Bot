// Supabase Auth logs in with email + password.
// Users only know their matric number, so we turn it into a hidden email.
// Must match EMAIL_DOMAIN in scripts/seed.mjs.
const EMAIL_DOMAIN = "merit.example.com";

export function matricToEmail(matric: string) {
  return `${matric.trim()}@${EMAIL_DOMAIN}`;
}
