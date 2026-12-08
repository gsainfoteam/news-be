import { BadRequestException, Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { AboutEntity, HistoryEntity } from '@lib/drizzle';
import { FileService, imageContentType } from '@lib/file';
import { GithubService } from '@lib/github';
import { MemberService } from 'src/member/member.service';
import { StaffDto } from 'src/member/dto/res/staff.dto';
import { Loggable } from '@lib/logger';
import { AboutRepository } from './about.repository';
import { UpdateAboutDto } from './dto/req/update-about.dto';
import { CreateHistoryDto } from './dto/req/create-history.dto';
import { UpdateHistoryDto } from './dto/req/update-history.dto';
import { CreateAboutUploadUrlDto } from './dto/req/create-about-upload-url.dto';
import { AboutDto } from './dto/res/about.dto';
import { AboutUploadUrlDto } from './dto/res/about-upload-url.dto';
import { HistoryDto } from './dto/res/history.dto';

const ORGANIZATION_CHART_KEY_PREFIX = 'about/';
// 업로드 API가 만드는 키와 같은 문자만 허용한다(getUrl이 키를 인코딩하지 않아 #, ?가 URL을 자름)
const ORGANIZATION_CHART_KEY_PATTERN = /^about\/[\w./-]+$/;

@Loggable()
@Injectable()
export class AboutService {
  constructor(
    private readonly aboutRepository: AboutRepository,
    private readonly githubService: GithubService,
    private readonly fileService: FileService,
    private readonly memberService: MemberService,
  ) {}

  private toAboutDto(about: AboutEntity, histories: HistoryEntity[]): AboutDto {
    return new AboutDto(
      about,
      histories,
      about.organizationChartKey &&
        this.fileService.getUrl(about.organizationChartKey),
    );
  }

  async getAbout(): Promise<AboutDto> {
    const [about, histories] = await Promise.all([
      this.aboutRepository.getAbout(),
      this.aboutRepository.findHistories(),
    ]);
    return this.toAboutDto(about, histories);
  }

  async getStaff(): Promise<StaffDto[]> {
    return await this.memberService.findStaff();
  }

  async updateAbout(body: UpdateAboutDto): Promise<AboutDto> {
    if (body.organizationChartKey) {
      // 버킷 전체가 public-read라 report/ 등 비공개 키가 공개 URL로 노출되지 않게 막는다
      if (!ORGANIZATION_CHART_KEY_PATTERN.test(body.organizationChartKey))
        throw new BadRequestException(
          `organizationChartKey must be an ${ORGANIZATION_CHART_KEY_PREFIX} key from the upload URL`,
        );
      await this.fileService.verifyFileExist(body.organizationChartKey);
    }
    const [about, histories] = await Promise.all([
      this.aboutRepository.updateAbout(body).then((about) => {
        this.githubService.triggerFrontendDeploy();
        return about;
      }),
      this.aboutRepository.findHistories(),
    ]);
    return this.toAboutDto(about, histories);
  }

  async getUploadUrl({
    fileName,
    contentLength,
  }: CreateAboutUploadUrlDto): Promise<AboutUploadUrlDto> {
    const contentType = imageContentType(fileName);
    const key = `${ORGANIZATION_CHART_KEY_PREFIX}${new Date().toISOString().split('T')[0]}/${crypto.randomBytes(16).toString('base64url')}-${fileName}`;
    return {
      uploadUrl: await this.fileService.createPresignedUrl(
        key,
        contentLength,
        contentType,
      ),
      contentType,
      publicUrl: this.fileService.getUrl(key),
      key,
    };
  }

  async createHistory(body: CreateHistoryDto): Promise<HistoryDto> {
    const history = await this.aboutRepository.createHistory(body);
    this.githubService.triggerFrontendDeploy();
    return new HistoryDto(history);
  }

  async updateHistory(id: number, body: UpdateHistoryDto): Promise<HistoryDto> {
    // history엔 updatedAt이 없어 빈 SET이 되면 drizzle이 에러를 던진다
    if (Object.keys(body).length === 0)
      throw new BadRequestException('Nothing to update');
    const history = await this.aboutRepository.updateHistory(id, body);
    this.githubService.triggerFrontendDeploy();
    return new HistoryDto(history);
  }

  async deleteHistory(id: number): Promise<void> {
    await this.aboutRepository.deleteHistory(id);
    this.githubService.triggerFrontendDeploy();
  }
}
