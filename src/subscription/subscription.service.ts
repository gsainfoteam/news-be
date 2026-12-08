import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Loggable } from '@lib/logger';
import {
  ArticleEntity,
  articlePath,
  Category,
  MemberEntity,
  UserEntity,
} from '@lib/drizzle';
import { FileService } from '@lib/file';
import { StibeeService } from '@lib/stibee';
import { badgeColorOf, CATEGORY_LABEL } from '@lib/templates';
import { SubscriptionRepository } from './subscription.repository';
import { SubscriptionDto } from './dto/res/subscription.dto';
import { groupRecipientsByCategory } from './group-recipients';
import { articleImageHtml, escapeHtml } from './article-image';

@Loggable()
@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);
  private readonly webUrl: string;

  constructor(
    private readonly subscriptionRepository: SubscriptionRepository,
    private readonly stibeeService: StibeeService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
  ) {
    this.webUrl = this.configService.getOrThrow<string>('WEB_URL');
  }

  async getSubscriptions(user: UserEntity): Promise<SubscriptionDto> {
    return {
      categories: await this.subscriptionRepository.findSubscriptions(user.id),
    };
  }

  async subscribe(user: UserEntity, category: Category): Promise<void> {
    await this.stibeeService.addSubscriber(user.email);
    await this.subscriptionRepository.subscribe(user.id, category);
  }

  async unsubscribe(user: UserEntity, category: Category): Promise<void> {
    await this.subscriptionRepository.unsubscribe(user.id, category);
    const remaining = await this.subscriptionRepository.findSubscriptions(
      user.id,
    );
    if (remaining.length === 0) {
      await this.stibeeService.deleteSubscriber(user.email);
    }
  }

  async notifyNewArticle({
    article,
    authors,
  }: {
    article: ArticleEntity;
    authors: MemberEntity[];
  }): Promise<void> {
    try {
      const subscribers = await this.subscriptionRepository.findSubscribers(
        article.categories,
      );
      const groups = groupRecipientsByCategory(subscribers, article.categories);
      const imageKey = article.imageKeys?.[0];
      const imageUrl = imageKey ? this.fileService.getUrl(imageKey) : undefined;
      const articleUrl = `${this.webUrl}${articlePath(article.id, article.categories)}`;
      const fields = {
        mailSubject: article.title,
        title: escapeHtml(article.title),
        subtitle: escapeHtml(article.subtitle ?? ''),
        authors: escapeHtml(authors.map(({ name }) => name).join(', ')),
        publishedAt: article.createdAt
          .toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
          .replaceAll('-', '.'),
        image: articleImageHtml({
          src: imageUrl,
          alt: article.title,
          href: articleUrl,
        }),
        // 새 템플릿(image 필드)을 스티비에 올리면 imageUrl은 지운다
        imageUrl: imageUrl ?? `${this.webUrl}/logo.png`,
        articleUrl,
      };

      for (const [category, emails] of groups) {
        for (const email of emails) {
          await this.stibeeService
            .sendAutoEmail(email, {
              ...fields,
              category: CATEGORY_LABEL[category],
              badgeColor: badgeColorOf(category),
            })
            .catch((error) =>
              this.logger.error(
                `failed to send article ${article.id} mail: ${error}`,
              ),
            );
        }
      }
    } catch (error) {
      this.logger.error(
        `failed to notify subscribers of article ${article.id}: ${error}`,
      );
    }
  }
}
