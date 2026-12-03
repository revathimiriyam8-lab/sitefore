import { auditDocumentLandmarks } from './semanticLandmarks.ts';

export interface ExportAuditFinding {
  category: 'a11y' | 'seo';
  severity: 'error' | 'warning';
  message: string;
}

export interface ExportAuditReport {
  passed: boolean;
  score: number;
  findings: ExportAuditFinding[];
}

export function auditExportedHtml(html: string): ExportAuditReport {
  const findings: ExportAuditFinding[] = [];

  if (!/<html[^>]*\blang=["'][a-z-]+["']/i.test(html)) {
    findings.push({
      category: 'a11y',
      severity: 'error',
      message: 'Document <html> element is missing a valid lang attribute.',
    });
  }

  const landmarkReport = auditDocumentLandmarks(html);
  for (const issue of landmarkReport.issues) {
    findings.push({ category: 'a11y', severity: 'error', message: issue });
  }

  if (!/<title>[^<]+<\/title>/i.test(html)) {
    findings.push({
      category: 'seo',
      severity: 'error',
      message: 'Document is missing a non-empty <title> tag.',
    });
  }

  if (!/<meta[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)) {
    findings.push({
      category: 'seo',
      severity: 'warning',
      message: 'Document is missing a meta description.',
    });
  }

  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const img of imgTags) {
    if (!/\balt=/i.test(img)) {
      findings.push({
        category: 'a11y',
        severity: 'warning',
        message: 'An exported <img> element is missing an alt attribute.',
      });
      break;
    }
  }

  const errorCount = findings.filter((f) => f.severity === 'error').length;
  const warningCount = findings.filter((f) => f.severity === 'warning').length;
  const score = Math.max(0, 100 - errorCount * 25 - warningCount * 10);

  return {
    passed: errorCount === 0,
    score,
    findings,
  };
}
