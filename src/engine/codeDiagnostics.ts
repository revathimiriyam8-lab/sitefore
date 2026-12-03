import { scanScriptSafety } from './scriptDelegation.ts';

export type CodeDiagnosticLanguage = 'html' | 'css' | 'js';
export type CodeDiagnosticSeverity = 'error' | 'warning';

export interface CodeDiagnostic {
  language: CodeDiagnosticLanguage;
  severity: CodeDiagnosticSeverity;
  line: number;
  message: string;
}

function countBraces(text: string): { open: number; close: number } {
  let open = 0;
  let close = 0;
  for (const ch of text) {
    if (ch === '{') open += 1;
    if (ch === '}') close += 1;
  }
  return { open, close };
}

export function validateCustomHtml(html: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const lines = html.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    if (/javascript:/i.test(lineText)) {
      diagnostics.push({
        language: 'html',
        severity: 'error',
        line: idx + 1,
        message: 'Avoid javascript: URLs in custom HTML.',
      });
    }
    if (/<script\b/i.test(lineText)) {
      diagnostics.push({
        language: 'html',
        severity: 'warning',
        line: idx + 1,
        message: 'Prefer placing custom scripts in the JS tab instead of inline <script> tags.',
      });
    }
  });
  return diagnostics;
}

export function validateCustomCss(css: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const { open, close } = countBraces(css);
  if (open !== close) {
    diagnostics.push({
      language: 'css',
      severity: 'error',
      line: 1,
      message: `Unbalanced CSS braces (${open} opening, ${close} closing).`,
    });
  }
  const lines = css.split(/\r?\n/);
  lines.forEach((lineText, idx) => {
    if (/expression\s*\(|@import/i.test(lineText)) {
      diagnostics.push({
        language: 'css',
        severity: 'warning',
        line: idx + 1,
        message: 'Avoid @import or legacy expression() rules in custom CSS.',
      });
    }
  });
  return diagnostics;
}

export function validateCustomJs(js: string): CodeDiagnostic[] {
  const diagnostics: CodeDiagnostic[] = [];
  const { open, close } = countBraces(js);
  if (open !== close) {
    diagnostics.push({
      language: 'js',
      severity: 'error',
      line: 1,
      message: `Unbalanced JavaScript braces (${open} opening, ${close} closing).`,
    });
  }
  const safetyFindings = scanScriptSafety(js);
  for (const finding of safetyFindings) {
    diagnostics.push({
      language: 'js',
      severity: 'warning',
      line: 1,
      message: `Unsafe pattern detected: ${finding.label}`,
    });
  }
  return diagnostics;
}
