/**
 * SECURITY REVIEW DEMO — reachable from `initDevFeatures` (dev bootstrap only).
 * Intentional CWE-79 pattern: query parameter flows into `innerHTML` without sanitization.
 */
export function runSecurityReviewDemoDomXssFromQuery(): void {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  const untrustedHtml = new URLSearchParams(window.location.search).get('securityReviewDemoHtml');
  if (!untrustedHtml) {
    return;
  }

  const mount = document.createElement('div');
  mount.innerHTML = untrustedHtml;
  document.body.appendChild(mount);
}
