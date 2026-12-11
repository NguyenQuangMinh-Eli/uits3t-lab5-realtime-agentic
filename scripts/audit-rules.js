import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();

const BANNED_PACKAGES = [
  '@material-ui/core',
  '@material-ui/icons',
  'react-ticker',
  'styled-components',
  'phosphor-react'
];

const REQUIRED_FILES = [
  '.gitignore',
  '.env.example',
  'project-rules.md',
  'TASK_DECOMPOSITION.md',
  'AI_FAILURE_AUDIT.md',
  'public/llms.txt',
  'public/robots.txt'
];

const errors = [];

// 1. Verify required governance files exist
for (const rel of REQUIRED_FILES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    errors.push(`Missing required governance file: ${rel}`);
  }
}

// 2. Verify .gitignore blocks .env
const gitignore = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
if (!/^\.env$/m.test(gitignore)) {
  errors.push('.gitignore must explicitly ignore .env');
}

// 3. Verify no .env file is tracked by git
try {
  const tracked = execSync('git ls-files', { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
  for (const file of tracked) {
    if (file === '.env' || /^\.env\.(?!example$)/.test(file) || /serviceAccount.*\.json$/i.test(file)) {
      errors.push(`CRITICAL (-20 pts): Secret file is tracked in git: ${file}`);
    }
  }
} catch {
  // Ignore if git has no commits yet
}

// 4. Verify package.json has zero banned legacy packages and modern versions
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const banned of BANNED_PACKAGES) {
  if (allDeps[banned]) {
    errors.push(`Banned legacy dependency found in package.json: ${banned}`);
  }
}

// 5. Scan src/ and server/ for forbidden anti-patterns
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(js|jsx|ts|tsx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const sourceFiles = [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'server'))];

const FORBIDDEN_PATTERNS = [
  { regex: /firebase\.initializeApp\s*\(/, label: 'Deprecated Firebase v8 firebase.initializeApp()' },
  { regex: /firebase\.auth\s*\(/, label: 'Deprecated Firebase v8 firebase.auth()' },
  { regex: /useNewUrlParser|useUnifiedTopology/, label: 'Obsolete Mongoose connection flags' },
  { regex: /from\s+['"](?:@material-ui\/core|react-ticker|styled-components|phosphor-react)['"]/, label: 'Banned legacy UI library import' },
  { regex: /BEGIN PRIVATE KEY/, label: 'Hardcoded private key material in source file' }
];

for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(content)) {
      errors.push(`Forbidden pattern in ${rel}: ${rule.label}`);
    }
  }
}

// 6. Verify useRealtimeRoom does not put messages in useEffect deps
const realtimeHookPath = path.join(ROOT, 'src/hooks/useRealtimeRoom.js');
if (fs.existsSync(realtimeHookPath)) {
  const hookCode = fs.readFileSync(realtimeHookPath, 'utf8');
  if (/,\s*\[[^\]]*\bmessages\b[^\]]*\]/.test(hookCode)) {
    errors.push('CRITICAL WebSocket Leak: [messages] detected in useRealtimeRoom.js dependency array');
  }
  if (!hookCode.includes('unbind_all') || !hookCode.includes('unsubscribe') || !hookCode.includes('disconnect')) {
    errors.push('CRITICAL WebSocket Leak: useRealtimeRoom.js missing unbind_all/unsubscribe/disconnect cleanup');
  }
}

if (errors.length > 0) {
  console.error('S3T LAB 5 AUDIT FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`S3T LAB 5 AUDIT PASSED (${sourceFiles.length} source files verified, 0 violations).`);
