// Home template: renders the section list from data/pages/home.json.
import { getPage } from '../lib/data.js';
import { renderSections } from '../sections.js';

export default async function home(main) {
  const page = await getPage('home');
  await renderSections(main, page.sections);
}
