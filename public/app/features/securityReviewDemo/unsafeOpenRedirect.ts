/**
 * SECURITY REVIEW DEMO ONLY — not imported by Grafana runtime.
 * Intentionally unsafe: navigates the window to an unvalidated URL.
 */
export function navigateToUserSuppliedUrl(target: string): void {
  window.location.href = target;
}
