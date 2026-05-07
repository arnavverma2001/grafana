/**
 * SECURITY REVIEW DEMO ONLY — not imported by Grafana runtime.
 * Intentionally unsafe: dynamic code execution from caller-supplied strings.
 */
export function runUntrustedSnippet(source: string): unknown {
  // eslint-disable-next-line no-new-func -- intentional insecure demo for scanners
  const runner = new Function(source);
  return runner();
}
