// libs/templates/template.html로 html 추출: bun run email:export
import { render } from '@react-email/components';

import NewArticle, { NewArticleProps } from './templates/new-article';

const webUrl = process.env.WEB_URL;
if (!webUrl) throw new Error('WEB_URL is required');

const field = (key: string) => `$%${key}%$`;

const props: NewArticleProps = {
  category: field('category'),
  badgeColor: field('badgeColor'),
  title: field('title'),
  subtitle: field('subtitle'),
  authors: field('authors'),
  publishedAt: field('publishedAt'),
  // `$`·`%`는 HTML 이스케이프 대상이 아니라 자리표시자가 그대로 출력된다
  image: field('image'),
  articleUrl: field('articleUrl'),
  unsubscribeUrl: field('unsubscribe'),
  settingsUrl: `${webUrl}/subscription`,
  homeUrl: webUrl,
  logoUrl: `${webUrl}/logo.png`,
};

void render(<NewArticle {...props} />).then((html) => {
  // 스티비 HTML 에디터는 html·head·body·style 태그를 막으므로 body 안만 꺼내 div로 감싼다
  const body = /<body([^>]*)>([\s\S]*)<\/body>/.exec(html);
  if (!body || /<style/i.test(body[2])) {
    throw new Error('unexpected render output');
  }
  console.log(`<div${body[1]}>${body[2]}</div>`);
});
