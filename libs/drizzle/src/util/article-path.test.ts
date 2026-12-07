import { Category } from '../enum';
import { articlePath } from './article-path';

test('articlePath sends notices to the notice page', () => {
  expect(articlePath(7, [Category.NOTICE])).toBe('/notice/7');
  expect(articlePath(928, [Category.CAMPUS])).toBe('/article/928');
  expect(articlePath(5, [])).toBe('/article/5');
});
