import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ref = 'refs/heads/source';
const repository = 'repos/onewh/onewh.github.io/git/';
export async function github(path, method = 'GET', body) {
  const args = [
    'api',
    '--hostname',
    'github.com',
    repository + path,
    '--method',
    method,
  ];
  if (body) args.push('--input', '-');
  const result = run('gh', args, {
    timeout: 30000,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (body) {
    // JSON travels over stdin, outside the command line and shell history.
    result.child.stdin.on('error', () => {});
    result.child.stdin.end(JSON.stringify(body));
  }
  return JSON.parse((await result).stdout);
}
export async function remoteSource(api = github) {
  return (await api('ref/heads/source')).object.sha;
}

// Recreate this specific local text commit via the Git Data API. Updating the
// branch is the last step and only happens if both Git object hashes match.
export async function pushTextCommit({
  rawGit,
  sha,
  base,
  paths,
  api = github,
}) {
  const git = async (...args) => (await rawGit(...args)).trim();
  if ((await git('rev-parse', sha + '^')) !== base)
    throw new Error('本地版本已变更，已暂停发布。');
  const tree = [];
  for (const path of paths) {
    const content = await rawGit('show', sha + ':' + path);
    tree.push({ path, type: 'blob', mode: '100644', content });
  }
  const root = await api('trees', 'POST', {
    base_tree: await git('rev-parse', base + '^{tree}'),
    tree,
  });
  if (root.sha !== (await git('rev-parse', sha + '^{tree}')))
    throw new Error('远端文件与本地提交不一致，已暂停发布。');
  const [name, email, date, cn, ce, cd] = (
    await git(
      'show',
      '-s',
      '--format=%an%x00%ae%x00%aI%x00%cn%x00%ce%x00%cI',
      sha,
    )
  ).split('\0');
  const raw = await rawGit('cat-file', 'commit', sha);
  const commit = await api('commits', 'POST', {
    message: raw.slice(raw.indexOf('\n\n') + 2),
    tree: root.sha,
    parents: [base],
    author: { name, email, date },
    committer: { name: cn, email: ce, date: cd },
  });
  if (commit.sha !== sha)
    throw new Error('远端提交与本地提交不一致，已暂停发布。');
  const current = await remoteSource(api);
  if (current !== sha) {
    if (current !== base)
      throw new Error('发布期间远端已有更新，请先同步源码。');
    const result = await api(ref, 'PATCH', { sha, force: false });
    if (result.object.sha !== sha)
      throw new Error('无法确认发布版本，请稍后重试。');
  }
  const tracking = 'refs/remotes/origin/source';
  if ((await git('rev-parse', '--verify', tracking).catch(() => '')) === base) {
    await git('update-ref', tracking, sha, base);
  }
}
