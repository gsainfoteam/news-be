import { render } from '@react-email/components';

import NewArticle, {
  ArticleImage,
} from '../../libs/templates/src/templates/new-article';
import { articleImageHtml } from './article-image';

test('articleImageHtml escapes attributes', () => {
  const html = articleImageHtml({
    src: 'https://cdn.example.com/a.png?x=1&y="2"',
    alt: '<제목> & "따옴표"',
    href: 'https://news.gistory.me/article/1',
  });
  expect(html).toContain(
    'src="https://cdn.example.com/a.png?x=1&amp;y=&quot;2&quot;"',
  );
  expect(html).toContain('alt="&lt;제목&gt; &amp; &quot;따옴표&quot;"');
  expect(html).toContain('href="https://news.gistory.me/article/1"');
});

test('articleImageHtml is empty without an image', () => {
  expect(articleImageHtml({ src: undefined, alt: 't', href: 'h' })).toBe('');
});

test('articleImageHtml matches the template render', async () => {
  const props = {
    src: 'https://cdn.example.com/a.png',
    alt: 'title',
    href: 'https://news.gistory.me/article/1',
  };
  const html = await render(
    <NewArticle
      {...NewArticle.PreviewProps}
      image={<ArticleImage {...props} />}
    />,
  );
  expect(html).toContain(articleImageHtml(props));
});
