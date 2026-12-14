'use strict';

// Guard against common accidental leaks. This intentionally reports only filenames.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const credentials = [
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/,
  /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{35,})\b/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/
];
const findings = [];
for (const file of files) {
  const name = path.basename(file);
  if (/^(?:\.env(?:\..*)?|\.npmrc|\.netrc|credentials\.json|id_(?:rsa|ed25519))$/i.test(name) ||
      /\.(?:pfx|p12|pem|key)$/i.test(name)) {
    findings.push(file);
    continue;
  }
  const info = fs.lstatSync(file);
  if (info.isSymbolicLink() || !info.isFile()) {
    findings.push(file);
    continue;
  }
  if (credentials.some(pattern => pattern.test(fs.readFileSync(file, 'utf8')))) findings.push(file);
}
if (findings.length) {
  console.error('Public-tree check refused these paths:', JSON.stringify(findings));
  process.exitCode = 1;
} else {
  console.log(`Public-tree check: ${files.length} tracked paths passed.`);
}
