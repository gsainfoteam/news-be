import { Category } from '../enum';

// news-fe는 공지 카테고리가 붙은 기사를 /notice/:id에서만 보여준다
export function articlePath(id: number, categories: Category[]): string {
  return categories.includes(Category.NOTICE)
    ? `/notice/${id}`
    : `/article/${id}`;
}
