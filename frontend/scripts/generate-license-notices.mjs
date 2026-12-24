import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const folders = execFileSync(
  process.platform === 'win32' ? 'rtk.exe' : 'rtk',
  ['proxy', 'npm', 'ls', '--omit=dev', '--parseable', '--all'],
  { cwd: root, encoding: 'utf8' },
)
  .trim()
  .split(/\r?\n/)
  .filter((folder) => folder !== root);
const sections = [
  'GeoLens production dependency notices. Generated from the installed locked dependency graph.\nApplication code is MIT; these dependencies retain their separate licenses. Dataset and font notices are separate.',
];
const missing = [];
for (const folder of [...new Set(folders)].sort()) {
  const manifest = JSON.parse(
    readFileSync(join(folder, 'package.json'), 'utf8'),
  );
  const notices = readdirSync(folder, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        /^(licen[cs]e|copying|notice)(\.|$)/i.test(entry.name),
    )
    .map((entry) => entry.name);
  sections.push(
    `\n${'='.repeat(72)}\n${manifest.name}@${manifest.version} · ${manifest.license ?? 'See notice'}\n${'='.repeat(72)}`,
  );
  if (!notices.length) {
    const readme = readdirSync(folder).find((name) =>
      /^readme\.md$/i.test(name),
    );
    const text = readme
      ? readFileSync(join(folder, readme), 'utf8').replaceAll('\r\n', '\n')
      : '';
    const license = text.match(/^## License[^\n]*\n[\s\S]+/im)?.[0];
    if (license)
      sections.push(`${readme} - license section\n${license.trim()}`);
    else missing.push(manifest.name);
  }
  for (const name of notices)
    sections.push(
      `${name}\n${readFileSync(join(folder, name), 'utf8').replaceAll('\r\n', '\n').trim()}`,
    );
}
if (missing.length)
  throw new Error(`Missing installed license notices: ${missing.join(', ')}`);
mkdirSync(join(root, 'public', 'licenses'), { recursive: true });
writeFileSync(
  join(root, 'public', 'licenses', 'THIRD_PARTY_NOTICES.txt'),
  sections.join('\n\n') + '\n',
);
console.log(`Wrote notices for ${new Set(folders).size} production packages.`);
