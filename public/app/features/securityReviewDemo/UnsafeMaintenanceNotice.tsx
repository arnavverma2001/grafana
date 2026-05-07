/**
 * SECURITY REVIEW DEMO ONLY — not imported by Grafana runtime.
 * Intentionally unsafe: renders arbitrary HTML without sanitization (stored XSS).
 */
import React from 'react';

interface Props {
  title: string;
  messageHtml: string;
}

export function UnsafeMaintenanceNotice({ title, messageHtml }: Props) {
  return (
    <section aria-label={title}>
      <h2>{title}</h2>
      <div dangerouslySetInnerHTML={{ __html: messageHtml }} />
    </section>
  );
}
