export interface StandardsViolation {
  line: number;
  rule: 'no-tab-indentation' | 'import-order';
  message: string;
}

export function checkCodeStandards(content: string): StandardsViolation[] {
  if (!content) return [];
  const violations: StandardsViolation[] = [];
  const lines = content.split(/\r?\n/);

  let seenRelativeImport = false;
  let inMultilineImport = false;

  lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    if (/^\t+/.test(lineText)) {
      violations.push({
        line: lineNum,
        rule: 'no-tab-indentation',
        message: 'Use 2-space indentation instead of tabs.',
      });
    }

    const trimmed = lineText.trim();
    if (inMultilineImport) {
      const fromMatch = trimmed.match(/^}\s*from\s+['"]([^'"]+)['"]/);
      if (fromMatch) {
        inMultilineImport = false;
        const spec = fromMatch[1];
        const isRel = spec.startsWith('./') || spec.startsWith('../');
        if (isRel) {
          seenRelativeImport = true;
        } else if (seenRelativeImport) {
          violations.push({
            line: lineNum,
            rule: 'import-order',
            message: `External import "${spec}" must appear before relative imports.`,
          });
        }
      }
      return;
    }

    if (/^import\s+/.test(trimmed)) {
      const singleLineFrom = trimmed.match(/\sfrom\s+['"]([^'"]+)['"]/);
      const sideEffectImport = trimmed.match(/^import\s+['"]([^'"]+)['"]/);
      const spec = singleLineFrom?.[1] ?? sideEffectImport?.[1];

      if (!spec) {
        inMultilineImport = true;
        return;
      }

      const isRel = spec.startsWith('./') || spec.startsWith('../');
      if (isRel) {
        seenRelativeImport = true;
      } else if (seenRelativeImport) {
        violations.push({
          line: lineNum,
          rule: 'import-order',
          message: `External import "${spec}" must appear before relative imports.`,
        });
      }
    }
  });

  return violations;
}
