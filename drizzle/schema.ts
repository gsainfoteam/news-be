import { Category, Permission, Role } from '../libs/drizzle/src/enum';
import { sql } from 'drizzle-orm';
import { pgEnum } from 'drizzle-orm/pg-core';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import { uniqueIndex, index, primaryKey } from 'drizzle-orm/pg-core';
import {
  pgTable,
  serial,
  uuid,
  text,
  timestamp,
  integer,
  date,
} from 'drizzle-orm/pg-core';

export const category = pgEnum(
  'category',
  Object.values(Category) as [string, ...string[]],
);

export const role = pgEnum(
  'role',
  Object.values(Role) as [string, ...string[]],
);

export const permission = pgEnum(
  'permission',
  Object.values(Permission) as [string, ...string[]],
);

export const user = pgTable('user', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  picture: text('picture'),
  nickname: text('nickname'),
  termsAgreedAt: timestamp('terms_agreed_at'),
  privacyAgreedAt: timestamp('privacy_agreed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const refreshToken = pgTable('refresh_token', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const member = pgTable(
  'member',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    // 직책 (FE 신문사 명단 표기용)
    role: role('role').$type<Role>().default(Role.CUB_REPORTER).notNull(),
    // 권한 (BE 권한 제어용)
    permission: permission('permission')
      .$type<Permission>()
      .default(Permission.NONE)
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => [
    uniqueIndex('member_email_unique_idx')
      .on(table.email)
      .where(sql`${table.deletedAt} IS NULL`),
  ],
);

export const article = pgTable('article', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  content: text('content').notNull(),
  imageKeys: text('image_keys').array(),
  thumbnailKey: text('thumbnail_key'),
  views: integer('views').default(0).notNull(),
  categories: category('categories').array().$type<Category[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});

export const articleAuthor = pgTable(
  'article_author',
  {
    articleId: integer('article_id')
      .notNull()
      .references(() => article.id, { onDelete: 'cascade' }),
    memberId: uuid('member_id')
      .notNull()
      .references(() => member.id),
    sortOrder: integer('sort_order').default(0).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.articleId, table.memberId] }),
    index('article_author_member_idx').on(table.memberId),
  ],
);

export const comment = pgTable('comment', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id),
  articleId: integer('article_id')
    .notNull()
    .references(() => article.id),
  parentId: integer('parent_id').references((): AnyPgColumn => comment.id),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
});

export const report = pgTable('report', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  title: text('title'),
  description: text('description').notNull(),
  // 비공개 S3 키. 공개 URL로 내보내지 않고 조회 시 서명 URL을 발급한다
  fileKeys: text('file_keys').array().default([]).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categorySubscription = pgTable(
  'category_subscription',
  {
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    category: category('category').$type<Category>().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.category] }),
    index('category_subscription_category_idx').on(table.category),
  ],
);

export const newspaper = pgTable('newspaper', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  fileKey: text('file_key').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 신문사 소개. 항상 한 행만 유지한다
export const about = pgTable('about', {
  id: serial('id').primaryKey(),
  introduction: text('introduction').notNull(),
  foundedAt: date('founded_at').notNull(),
  publisher: text('publisher').notNull(),
  director: text('director').notNull(),
  editorInChief: text('editor_in_chief').notNull(),
  address: text('address').notNull(),
  email: text('email').notNull(),
  homepage: text('homepage').notNull(),
  instagram: text('instagram').notNull(),
  organizationChartKey: text('organization_chart_key'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const history = pgTable('history', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  content: text('content').notNull(),
});
