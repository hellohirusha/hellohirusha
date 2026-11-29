import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/data/projects.ts';

const publicDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../public');
const knownProjects = new Map([
  ['forge', 'https://github.com/hellohirusha/hexari'],
  ['hexari', 'https://github.com/hellohirusha/hexari'],
  ['ownstall', 'https://github.com/hellohirusha/ownstall'],
  ['solemate', 'https://github.com/hellohirusha/solemate'],
  ['smart-city-360', 'https://github.com/hellohirusha/smart-city-360'],
  ['docket', 'https://github.com/hellohirusha/docket'],
  ['globaltrade-logistics', 'https://github.com/hellohirusha/globaltrade-logistics'],
  ['techmart', 'https://github.com/hellohirusha/techmart'],
  ['microstores-mobile', 'https://github.com/hellohirusha/microstores-mobile'],
  ['personal-portfolio', 'https://github.com/hellohirusha/hellohirusha'],
]);
const liveSites = new Map([
  ['forge', 'https://forge.hirusha.space/'],
  ['hexari', 'https://hexari.hirusha.space/'],
  ['ownstall', 'https://ownstall.hirusha.space/'],
]);

test('catalogue contains the requested projects and repository links', () => {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));

  assert.equal(bySlug.size, projects.length, 'project slugs must be unique');
  for (const [slug, repositoryUrl] of knownProjects) {
    assert.ok(bySlug.has(slug), `missing project: ${slug}`);
    assert.equal(bySlug.get(slug).repositoryUrl, repositoryUrl, `${slug} repository`);
  }
  assert.deepEqual(
    projects.map((project) => project.slug),
    [
      'forge',
      'hexari',
      'ownstall',
      'solemate',
      'smart-city-360',
      'docket',
      'globaltrade-logistics',
      'techmart',
      'personal-portfolio',
      'microstores-mobile',
    ],
  );
  assert.deepEqual(
    projects.map((project) => project.number),
    projects.map((_, index) => String(index + 1).padStart(2, '0')),
  );
});

test('published project links use their correct destinations', () => {
  for (const [slug, liveUrl] of liveSites) {
    const project = projects.find((candidate) => candidate.slug === slug);
    assert.ok(project, `missing project: ${slug}`);
    assert.equal(project.liveUrl, liveUrl, `${slug} live site`);
  }

  for (const project of projects) {
    for (const value of [project.repositoryUrl, project.liveUrl].filter(Boolean)) {
      assert.equal(new URL(value).protocol, 'https:', `${project.slug} link must use HTTPS`);
    }
  }
});

test('every project has valid metadata for cards, filters, and project pages', () => {
  const categories = new Set(['Web', 'Enterprise', 'Mobile', 'Game']);
  const numbers = new Set();

  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.match(project.number, /^\d{2}$/);
    assert.ok(!numbers.has(project.number), `duplicate project number: ${project.number}`);
    numbers.add(project.number);
    assert.ok(categories.has(project.category), `invalid category: ${project.category}`);
    for (const field of ['title', 'descriptor', 'description', 'details']) {
      assert.ok(project[field]?.trim(), `${project.slug} requires ${field}`);
    }
    assert.ok(project.stack.length > 0, `${project.slug} requires technologies`);
    assert.ok(project.highlights.length > 0, `${project.slug} requires highlights`);
  }
});

test('every project preview is an existing file inside public', async () => {
  for (const project of projects) {
    assert.ok(project.previewImage, `${project.slug} requires a preview image`);
    const asset = resolve(publicDirectory, project.previewImage);
    const relativeAsset = relative(publicDirectory, asset);
    assert.ok(
      relativeAsset && !relativeAsset.startsWith('..') && !isAbsolute(relativeAsset),
      `${project.slug} preview must be inside public`,
    );
    const metadata = await stat(asset);
    assert.ok(
      metadata.isFile() && metadata.size > 0,
      `${project.slug} preview must be a nonempty file`,
    );
  }
});
