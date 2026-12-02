import { atlas } from '../../lib/atlas-data';
import { SITE_URL, listed } from '../../lib/site';

export const dynamic = 'force-static';

// The public dataset: the same listed services as the site and the GitHub repo.
// No internal notes exist in this file (they live in the gitignored data-internal/).
export function GET() {
  return Response.json(
    {
      name: 'European AI Atlas',
      url: SITE_URL,
      license: 'MIT',
      checked: atlas.checked,
      categories: atlas.categories,
      items: listed,
    },
    { headers: { 'Access-Control-Allow-Origin': '*' } }
  );
}
