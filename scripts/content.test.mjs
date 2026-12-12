import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readContent, saveContent, validate, languages } from './content.mjs';

const { content: base } = await readContent();
await test('中英文资料共用稳定编号，简历与首页共用同一份工作记录', () => {
  validate(base, base);
  for (const d of Object.values(base)) {
    assert.equal(d.resume.jobs, undefined);
    assert.ok(d.home.experience.jobs.every((x) => Array.isArray(x.bullets)));
  }
});
await test('拒绝语言顺序不一致和无效关联', () => {
  const copy = structuredClone(base);
  copy.en.home.experience.jobs.reverse();
  assert.throws(() => validate(copy, base), /顺序/);
  copy.en.home.experience.jobs.reverse();
  copy.zh.graph.skills[0].links.push('missing');
  assert.throws(() => validate(copy, base), /连线/);
});
await test('新增技能无需坐标，可以选择已有节点与经历', () => {
  const copy = structuredClone(base);
  for (const d of Object.values(copy)) {
    d.graph.skills.push({
      id: 'new',
      group: 'fae',
      jobId: d.home.experience.jobs[0].id,
      links: ['fae'],
      label: 'Example',
      short: 'Example',
      description: 'Example',
    });
  }
  validate(copy, base);
  copy.zh.graph.skills.at(-1).jobId = 'missing';
  assert.throws(() => validate(copy, base), /经历/);
});
await test('缺少字段、邮箱无效或未经允许的字段均不能保存', () => {
  const copy = structuredClone(base);
  delete copy.en.home.name;
  assert.throws(() => validate(copy, base));
  copy.en.home.name = base.en.home.name;
  copy.en.home.email = 'not-email';
  assert.throws(() => validate(copy, base), /邮箱/);
  copy.en.home.email = base.en.home.email;
  copy.en.extra = 'test';
  assert.throws(() => validate(copy, base));
});
await test('在临时目录成对写入资料，旧窗口不能覆盖新版本', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'wh-editor-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(join(dir, 'data'));
  for (const lang of languages)
    await writeFile(
      join(dir, 'data', lang + '.json'),
      JSON.stringify(base[lang]),
    );
  const old = await readContent(dir);
  const next = structuredClone(old);
  next.content.zh.home.name = '测试';
  next.content.en.home.name = 'Test';
  const saved = await saveContent(next, dir);
  assert.notEqual(old.revision, saved.revision);
  assert.equal(saved.content.en.home.name, 'Test');
  await assert.rejects(saveContent(old, dir), /其他地方/);
  assert.deepEqual((await readContent(dir)).content, next.content);
});
