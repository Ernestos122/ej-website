import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLinks } from '../scripts/check-links.mjs';

// Fake fetch: answers each URL with the status in the table; records calls.
function fakeFetch(statuses) {
  const calls = [];
  const fn = async (url) => {
    calls.push(url);
    if (!(url in statuses)) throw new Error(`unexpected fetch ${url}`);
    const s = statuses[url];
    if (s instanceof Error) throw s;
    return { status: s };
  };
  fn.calls = calls;
  return fn;
}

const A = 'https://a.example';
const R = 'https://github.com/x/a';

test('live url answering 200 is fine', async () => {
  assert.deepEqual(await checkLinks([{ name: 'Alpha', url: A }], fakeFetch({ [A]: 200 })), []);
});

test('live url answering 404 is reported with name and status', async () => {
  const problems = await checkLinks([{ name: 'Alpha', url: A }], fakeFetch({ [A]: 404 }));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Alpha/);
  assert.match(problems[0], /404/);
});

test('offline project whose url answers 200 is reported as back up', async () => {
  const problems = await checkLinks([{ name: 'Alpha', url: A, offline: true }], fakeFetch({ [A]: 200 }));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Alpha/);
  assert.match(problems[0], /back up/);
});

test('offline project whose url answers 404 is fine', async () => {
  assert.deepEqual(await checkLinks([{ name: 'Alpha', url: A, offline: true }], fakeFetch({ [A]: 404 })), []);
});

test('network error is reported with the name', async () => {
  const problems = await checkLinks([{ name: 'Alpha', url: A }], fakeFetch({ [A]: new Error('ENOTFOUND') }));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Alpha/);
});

test('project with no url and no repo is never fetched', async () => {
  const f = fakeFetch({});
  assert.deepEqual(await checkLinks([{ name: 'Alpha' }], f), []);
  assert.equal(f.calls.length, 0);
});

test('repo answering 404 is reported with name and "repo"', async () => {
  const problems = await checkLinks([{ name: 'Alpha', repo: R }], fakeFetch({ [R]: 404 }));
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Alpha/);
  assert.match(problems[0], /repo/);
});
