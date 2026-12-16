// Simple in-memory lockout: 5 failed logins per email every 15 minutes
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const failedLogins = new Map<string, { count: number; firstAttempt: number }>();

export function isLockedOut(email: string) {
  const entry = failedLogins.get(email);
  if (!entry) return false;

  if (Date.now() - entry.firstAttempt > WINDOW_MS) {
    failedLogins.delete(email);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailedLogin(email: string) {
  const entry = failedLogins.get(email);

  if (!entry || Date.now() - entry.firstAttempt > WINDOW_MS) {
    failedLogins.set(email, { count: 1, firstAttempt: Date.now() });
    return;
  }
  entry.count += 1;
}

export function clearFailedLogins(email: string) {
  failedLogins.delete(email);
}
