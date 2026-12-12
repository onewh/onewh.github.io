import { readContent, validate } from './content.mjs';
const { content } = await readContent();
validate(content, content);
console.log('中英文内容、经历和技能关联检查通过');
