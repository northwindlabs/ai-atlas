import { atlas } from '../../lib/atlas-data';
import {
  REPO,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  anchor,
  summary,
  listed,
} from '../../lib/site';

export const dynamic = 'force-static';

// A plain-text summary for AI assistants and agents (llmstxt.org convention).
export function GET() {
  const byCat = new Map<string, typeof listed>();
  for (const i of listed) {
    const c = i.cats[0] || 'other';
    byCat.set(c, [...(byCat.get(c) || []), i]);
  }
  const cats = [...byCat.keys()].sort((a, b) =>
    (atlas.categories[a] || a).localeCompare(atlas.categories[b] || b)
  );

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `An independent, open-source directory of ${listed.length} AI services from Europe. For each one it records where the company is based, the legal entity customers sign with where found (plus any parent company or acquisition we know of), where data is hosted (and by whom), and which AI models process it. Facts come from the companies' own privacy policies, terms, data processing agreements and imprints; sources are listed per service. Last checked ${atlas.checked}.`,
    '',
    'How to read the labels:',
    '- Hosting score 3/3: European-owned servers in Europe. 2/3: data in Europe, but at least one hosting or AI provider is US-owned or some processing happens in the US. 1/3: data hosted outside Europe or by default in the US. 0: hosting not confirmed yet.',
    "- AI: 'European AI' = the company's own or a European provider's models. 'Open models, hosted in Europe' = open-weight models (e.g. Qwen, Llama, Mistral) run on European servers, so prompts never reach the model maker. 'Choose EU or US models', 'European + US AI' and 'US AI models' as named.",
    '- Fully European: European-owned hosting, a European legal entity and AI that runs in Europe. Each service lists its sources.',
    '',
    '## Data',
    '',
    `- [Full dataset (JSON)](${SITE_URL}/atlas.json): every listed service with company, hosting, AI provider and sources`,
    `- [Source code and data on GitHub](${REPO}): MIT licensed; corrections via issues or pull requests`,
    '',
    '## Services',
    '',
  ];
  for (const c of cats) {
    lines.push(`### ${atlas.categories[c] || c}`, '');
    for (const i of byCat.get(c)!) {
      lines.push(
        `- [${i.name}](${anchor(i)}): ${summary(i)} Website: ${i.link}`
      );
    }
    lines.push('');
  }
  lines.push('## Optional', '', `- [Privacy policy](${SITE_URL}/privacy)`, '');

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
