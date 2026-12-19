"""Read-only bounded tracked/untracked text, Markdown size and local-link check."""
from pathlib import Path
import json
import re
import subprocess

root = Path(__file__).resolve().parents[2]
names = subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], cwd=root).decode().split('\0')
paths = [root / name for name in set(names) if name and (root / name).is_file()]
issues = []
markdown = 0
text_files = 0
secret = re.compile(r'(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----')
for path in paths:
    if path.suffix.lower() in {'.png', '.woff2', '.jpg', '.jpeg', '.gif', '.ico'}:
        continue
    try:
        content = path.read_text(encoding='utf-8')
    except UnicodeError:
        continue
    text_files += 1
    if path.suffix.lower() == '.md' and '\0' in content:
        issues.append({'file': str(path.relative_to(root)), 'issue': 'NUL in Markdown; possible mixed text encoding'})
    if secret.search(content):
        issues.append({'file': str(path.relative_to(root)), 'issue': 'secret pattern; value omitted'})
    if path.suffix.lower() != '.md':
        continue
    markdown += 1
    if len(content.splitlines()) > 600:
        issues.append({'file': str(path.relative_to(root)), 'issue': 'Markdown exceeds600lines'})
    for target in re.findall(r'\]\(([^)]+)\)', content):
        target = target.split(' "', 1)[0].strip('<>').split('#', 1)[0]
        if not target or re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', target) or target.startswith('/'):
            continue
        if not (path.parent / target.replace('%20', ' ')).exists():
            issues.append({'file': str(path.relative_to(root)), 'issue': 'missing local link', 'target': target})
result = {'method': 'Read-only tracked/untracked project text; common token/private-key patterns, Markdown600line/local-link checks. Not a comprehensive secret scanner.', 'textFiles': text_files, 'markdownFiles': markdown, 'issues': issues}
print(json.dumps(result, indent=2))
raise SystemExit(1 if issues else 0)
