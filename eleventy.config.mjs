import { readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';

const imagesDirectory = resolve('images');
const dateLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function validateEntry(entry, collection) {
  const { title, date, kind, image, image_alt: imageAlt } = entry.data;
  const file = entry.inputPath;
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error(file + ': add a title in the Markdown header.');
  }

  const day = date instanceof Date ? date.toISOString().slice(0, 10) : date;
  const parsed = new Date(day + 'T00:00:00Z');
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
      Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
    throw new Error(file + ': add a valid date in YYYY-MM-DD format.');
  }

  if (collection === 'partners' && !['university', 'lab'].includes(kind)) {
    throw new Error(file + ': use university or lab for the partner kind.');
  }

  if (image) {
    if (typeof image !== 'string' || isAbsolute(image)) {
      throw new Error(file + ': give the cover image filename relative to images/.');
    }
    const path = resolve(imagesDirectory, image);
    const filename = relative(imagesDirectory, path);
    if (!filename || filename === '..' || filename.startsWith('..' + sep) ||
        isAbsolute(filename) || !statSync(path, { throwIfNoEntry: false })?.isFile()) {
      throw new Error(file + ': the cover image must be a file in images/.');
    }
    if (typeof imageAlt !== 'string' || !imageAlt.trim()) {
      throw new Error(file + ': add image_alt for the cover image.');
    }
  }

  for (const field of ['link', 'arxiv']) {
    const url = entry.data[field];
    if (url && (typeof url !== 'string' || !URL.canParse(url) || new URL(url).protocol !== 'https:')) {
      throw new Error(file + ': ' + field + ' needs a full https URL.');
    }
  }
}

export default function configure(eleventy) {
  eleventy.addPassthroughCopy('assets');
  eleventy.addPassthroughCopy('images/**/*');
  eleventy.addWatchTarget('images/');
  eleventy.addWatchTarget('assets/nnll-logo.svg');
  eleventy.ignores.add('README.md');
  eleventy.amendLibrary('md', (markdown) => markdown.set({ html: false }));
  eleventy.addShortcode('nnllLogo', () =>
    readFileSync(new URL('./assets/nnll-logo.svg', import.meta.url), 'utf8'));

  for (const section of ['project', 'about']) {
    eleventy.addCollection(section, (api) => api.getFilteredByGlob('./content/' + section + '.md'));
  }

  for (const name of ['updates', 'partners', 'publications', 'data']) {
    eleventy.addCollection(name, (api) => {
      const entries = api.getFilteredByGlob('./content/' + name + '/*.md');
      for (const entry of entries) validateEntry(entry, name);
      if (name === 'partners') {
        return entries.sort((a, b) => a.data.title.localeCompare(b.data.title, 'en'));
      }
      return entries.sort((a, b) => b.date - a.date || a.inputPath.localeCompare(b.inputPath, 'en'));
    });
  }

  eleventy.addFilter('calendarDate', (date) => date.toISOString().slice(0, 10));
  eleventy.addFilter('dateLabel', (date) => dateLabel.format(date));
  eleventy.addFilter('coverPath', (image) => 'images/' + image.split('/').map(encodeURIComponent).join('/'));
  eleventy.addFilter('ofKind', (entries, kind) => entries.filter((entry) => entry.data.kind === kind));
  eleventy.addFilter('inRegion', (entries, region) => entries
    .filter((entry) => entry.data.region === region)
    .sort((a, b) => b.data.kind.localeCompare(a.data.kind, 'en')));

  return {
    dir: { output: 'dist' },
    templateFormats: ['njk', 'md'],
    markdownTemplateEngine: false,
  };
}
