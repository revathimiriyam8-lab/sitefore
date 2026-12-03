export interface SecretMatch {
  rule: string;
  line: number;
}

const SECRET_RULES: ReadonlyArray<{ rule: string; pattern: RegExp }> = [
  { rule: 'github-classic-pat', pattern: /\bghp_[A-Za-z0-9]{20,}\b/ },
  { rule: 'github-fine-grained-pat', pattern: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { rule: 'google-api-key', pattern: /\bAIza[0-9A-Za-z_-]{25,}\b/ },
  { rule: 'private-key-block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

export function scanTextForSecrets(content: string): SecretMatch[] {
  if (!content) return [];
  const matches: SecretMatch[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((lineText, idx) => {
    for (const { rule, pattern } of SECRET_RULES) {
      if (pattern.test(lineText)) {
        matches.push({ rule, line: idx + 1 });
      }
    }
  });

  return matches;
}
