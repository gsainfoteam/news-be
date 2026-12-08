import { Module } from '@nestjs/common';
import { DrizzleModule } from '@lib/drizzle';
import { FileModule } from '@lib/file';
import { GithubModule } from '@lib/github';
import { MemberModule } from 'src/member/member.module';
import { AboutController } from './about.controller';
import { AboutService } from './about.service';
import { AboutRepository } from './about.repository';

@Module({
  imports: [DrizzleModule, FileModule, GithubModule, MemberModule],
  controllers: [AboutController],
  providers: [AboutService, AboutRepository],
})
export class AboutModule {}
