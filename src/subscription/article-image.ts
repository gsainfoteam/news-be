const HTML_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPE[char]);

// 템플릿의 ArticleImage를 react-email로 렌더한 결과와 같은 HTML이다
export function articleImageHtml({
  src,
  alt,
  href,
}: {
  src?: string;
  alt: string;
  href: string;
}): string {
  if (!src) return '';
  return `<a href="${escapeHtml(href)}" style="color:#067df7;text-decoration-line:none" target="_blank"><img alt="${escapeHtml(alt)}" src="${escapeHtml(src)}" style="display:block;outline:none;border:none;text-decoration:none;margin-bottom:1.5rem;width:100%;border-radius:1rem" width="536"/></a>`;
}
