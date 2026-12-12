import test from 'node:test';
import assert from 'node:assert/strict';
import { pushTextCommit } from './github.mjs';

const base = 'before',
  sha = 'after';
const person = ['Editor', 'test@example.com', '2026-12-12T00:00:00+00:00'];
const paths = ['data/zh.json', 'data/en.json'];
function simulated({ tree = 'newTree', commit = sha, remote = base } = {}) {
  const updates = [];
  const rawGit = async (cmd, ...args) => {
    if (cmd === 'rev-parse')
      return args[0] === sha + '^{tree}'
        ? 'newTree\n'
        : args[0] === base + '^{tree}'
          ? 'oldTree\n'
          : base + '\n';
    if (cmd === 'show')
      return args[0] === '-s'
        ? [...person, ...person].join('\0') + '\n'
        : args[0].slice(sha.length + 1) + '\n';
    if (cmd === 'cat-file') return 'tree newTree\nparent before\n\nTest\n';
    if (cmd === 'update-ref') {
      updates.push(args);
      return '';
    }
    throw Error(cmd);
  };
  const api = async (path, method, body) => {
    if (path === 'trees') {
      assert.equal(body.base_tree, 'oldTree');
      assert.deepEqual(
        body.tree.map((i) => i.content),
        paths.map((p) => p + '\n'),
      );
      return { sha: tree };
    }
    if (path === 'commits') {
      assert.equal(body.message, 'Test\n');
      assert.equal(body.committer.date, person[2]);
      assert.deepEqual(body.parents, [base]);
      return { sha: commit };
    }
    if (path === 'ref/heads/source') return { object: { sha: remote } };
    assert.equal(method, 'PATCH');
    assert.equal(path, 'refs/heads/source');
    updates.push(body);
    return { object: { sha } };
  };
  return {
    updates,
    push: () => pushTextCommit({ rawGit, sha, base, paths, api }),
  };
}
await test('发布保留双语文件的换行和提交编号，分支仅允许快进', async () => {
  const { push, updates } = simulated();
  await push();
  assert.deepEqual(updates, [
    { sha, force: false },
    ['refs/remotes/origin/source', sha, base],
  ]);
});
await test('重复发布同一提交时无需再次更新远端', async () => {
  const { push, updates } = simulated({ remote: sha });
  await push();
  assert.deepEqual(updates, [['refs/remotes/origin/source', sha, base]]);
});
await test('文件、提交编号或远端版本不一致时不更新分支', async () => {
  for (const scenario of [
    { tree: 'mismatch' },
    { commit: 'mismatch' },
    { remote: 'concurrent' },
  ]) {
    const { push, updates } = simulated(scenario);
    await assert.rejects(push, /不一致|远端已有更新/);
    assert.deepEqual(updates, []);
  }
});
