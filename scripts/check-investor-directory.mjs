import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/investor-data.json'), 'utf8'));

const ranked = data.ranked_partners;
const extra = data.additional_portal_references;
const nd = ranked.filter((p) => p.channel === 'non-delegated');
const br = ranked.filter((p) => p.channel === 'broker');
const rankedUrls = ranked.filter((p) => typeof p.portal_url === 'string').map((p) => p.portal_url);
const extraUrls = extra.map((p) => p.portal_url);
const allUrls = [...rankedUrls, ...extraUrls];

const failures = [];
if (ranked.length !== 15) failures.push(`expected 15 ranked, got ${ranked.length}`);
if (nd.length !== 5) failures.push(`expected 5 non-delegated, got ${nd.length}`);
if (br.length !== 10) failures.push(`expected 10 broker, got ${br.length}`);
if (extra.length !== 4) failures.push(`expected 4 additional references, got ${extra.length}`);
if (allUrls.length !== 11) failures.push(`expected 11 supplied URLs, got ${allUrls.length}`);
if (!allUrls.every((url) => url.startsWith('https://'))) failures.push('non-https portal URL');
if (ranked.some((p) => p.account_executive != null || p.programs != null)) {
  failures.push('inferred AE/programs present');
}
const rocket = ranked.find((p) => p.id === 'br-rocket-tpo');
if (rocket?.portal_status !== 'mapping-to-confirm') failures.push('Rocket mapping flag missing');
const brokerAverra = ranked.find((p) => p.id === 'br-averra-financial');
if (brokerAverra?.portal_url != null) failures.push('broker Averra portal should be unknown');
const ids = new Set(ranked.map((p) => p.id));
if (ids.size !== ranked.length) failures.push('duplicate ranked ids');

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('investor directory seed checks passed');
