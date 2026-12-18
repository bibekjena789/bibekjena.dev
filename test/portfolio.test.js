import assert from 'node:assert/strict';
import test from 'node:test';
import { contactLinks, profile } from '../src/data/profile.js';
import { filters, projects } from '../src/data/projects.js';

test('each project has a unique ID, a valid filter, and editable copy', () => {
  const ids = projects.map(({ id }) => id);
  const groups = new Set(filters.filter(({ id }) => id !== 'all').map(({ id }) => id));
  assert.equal(new Set(ids).size, projects.length);
  assert.ok(projects.length > 0);
  for (const { group, title, description, links = [] } of projects) {
    assert.ok(groups.has(group));
    assert.ok(title.trim() && description.trim());
    for (const { href } of links) assert.equal(new URL(href).protocol, 'https:');
  }
});

test('contact uses only email, LinkedIn, and GitHub, with no phone destination', () => {
  assert.ok(profile.name);
  assert.deepEqual(contactLinks.map(({ label }) => label).sort(), ['Email', 'GitHub', 'LinkedIn']);
  assert.equal(new URL(contactLinks.find(({ label }) => label === 'Email').href).protocol, 'mailto:');
  for (const { label, href } of contactLinks) {
    if (label === 'LinkedIn') assert.equal(new URL(href).hostname, 'www.linkedin.com');
    if (label === 'GitHub') assert.equal(new URL(href).hostname, 'github.com');
    assert.ok(!href.startsWith('tel:'));
  }
});
