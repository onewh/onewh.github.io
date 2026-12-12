import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync } from 'node:fs';
import { root, readContent } from './content.mjs';
const run = promisify(execFile);
const files = ['data/zh.json', 'data/en.json'];
const tag = 'content: 更新个人网站中英文资料';
const desktop = '/Applications/GitHub Desktop.app/Contents/Resources/app/git';
export async function publish(revision) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0' };
  let executable = 'git';
  try {
    await run('git', ['--version']);
  } catch {
    if (existsSync(desktop + '/bin/git')) {
      executable = desktop + '/bin/git';
      env.GIT_EXEC_PATH = desktop + '/libexec/git-core';
    }
  }
  const opts = { cwd: root, env, timeout: 120000 };
  const auth = await run('gh', ['auth', 'status', '--active'], opts).then(
    () => [
      '-c',
      'credential.helper=',
      '-c',
      'credential.helper=!gh auth git-credential',
    ],
    () => [],
  );
  const git = async (...args) =>
    (await run(executable, [...auth, ...args], opts)).stdout.trim();
  if (
    (await git('branch', '--show-current')) !== 'source' ||
    !/^https:\/\/github\.com\/onewh\/onewh\.github\.io(?:\.git)?$/.test(
      await git('remote', 'get-url', '--push', 'origin'),
    )
  )
    throw new Error('发布仅限原网站的 source 分支。');
  const diff = async () =>
    (await git('diff', '--name-only', 'HEAD')).split('\n').filter(Boolean);
  if ((await diff()).some((file) => !files.includes(file)))
    throw new Error('有其他源码变更，请先处理。内容发布只会提交中英文资料。');
  const head = await git('rev-parse', 'HEAD');
  const remote = (await git('ls-remote', 'origin', 'refs/heads/source')).split(
    /\s/,
  )[0];
  const dirty = (await diff()).length > 0;
  if (remote !== head) {
    const retry =
      !dirty &&
      (await git('log', '-1', '--format=%s')) === tag &&
      remote === (await git('rev-parse', 'HEAD^')) &&
      (await git('diff', '--name-only', remote, head))
        .split('\n')
        .every((file) => files.includes(file));
    if (!retry) throw new Error('本地与远端版本不一致，请先同步源码。');
  } else if (!dirty) {
    return { sha: head, unchanged: true };
  }
  await run('npm', ['run', 'build', '--', '--prerender-all'], opts);
  if (
    (await readContent()).revision !== revision ||
    head !== (await git('rev-parse', 'HEAD')) ||
    (await git('branch', '--show-current')) !== 'source'
  )
    throw new Error('构建期间资料或分支发生变化，已停止发布。');
  if (dirty) await git('commit', '--only', '-m', tag, '--', ...files);
  const sha = await git('rev-parse', 'HEAD');
  await git('push', 'origin', sha + ':refs/heads/source');
  return { sha, unchanged: false };
}
