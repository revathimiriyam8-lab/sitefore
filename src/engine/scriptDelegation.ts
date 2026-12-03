const UNSAFE_SCRIPT_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'eval()', regex: /\beval\s*\(/i },
  { label: 'new Function()', regex: /\bnew\s+Function\s*\(/i },
  { label: 'document.write()', regex: /\bdocument\.write\s*\(/i },
  { label: 'innerHTML assignment', regex: /\.innerHTML\s*=/i },
];

export interface ScriptSafetyFinding {
  label: string;
}

export function scanScriptSafety(script: string): ScriptSafetyFinding[] {
  const findings: ScriptSafetyFinding[] = [];
  for (const pattern of UNSAFE_SCRIPT_PATTERNS) {
    if (pattern.regex.test(script)) {
      findings.push({ label: pattern.label });
    }
  }
  return findings;
}

export function buildDelegatedRuntimeScript(): string {
  return `(function () {
  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('[data-sf-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-sf-action');
    var selector = target.getAttribute('data-sf-target');
    if (action === 'toggle' && selector) {
      var el = document.querySelector(selector);
      if (el) el.classList.toggle('is-open');
    } else if (action === 'scroll-top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
})();`;
}
