// Synthetic demo fixture for the isolated triage experiment.
// The form enables Login only when the entered email equals a lowercased, trimmed copy.
export function isLoginEnabled(email) {
  return typeof email === 'string' && email.length > 0 && email === email.trim().toLowerCase();
}
