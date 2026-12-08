import { AboutEntity } from '@lib/drizzle';
import { FileService } from '@lib/file';
import { GithubService } from '@lib/github';
import { BadRequestException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { AboutRepository } from 'src/about/about.repository';
import { AboutService } from 'src/about/about.service';
import { MemberService } from 'src/member/member.service';

const about = (organizationChartKey: string | null) =>
  ({ id: 1, introduction: 'intro', organizationChartKey }) as AboutEntity;

describe('AboutService', () => {
  let repository: jest.Mocked<
    Pick<AboutRepository, 'getAbout' | 'updateAbout' | 'findHistories'>
  >;
  let fileService: jest.Mocked<
    Pick<FileService, 'getUrl' | 'verifyFileExist' | 'createPresignedUrl'>
  >;
  let triggerFrontendDeploy: jest.Mock;
  let service: AboutService;

  beforeEach(() => {
    repository = {
      getAbout: jest.fn(),
      updateAbout: jest.fn(),
      findHistories: jest.fn().mockResolvedValue([]),
    };
    fileService = {
      getUrl: jest.fn((key: string) => `https://s3/${key}`),
      verifyFileExist: jest.fn().mockResolvedValue(true),
      createPresignedUrl: jest.fn().mockResolvedValue('https://presigned'),
    };
    triggerFrontendDeploy = jest.fn();
    service = new AboutService(
      repository as unknown as AboutRepository,
      { triggerFrontendDeploy } as unknown as GithubService,
      fileService as unknown as FileService,
      {} as MemberService,
    );
  });

  it('exposes the organization chart as a public URL, never the key', async () => {
    repository.getAbout.mockResolvedValue(about('about/chart.png'));
    const plain = instanceToPlain(await service.getAbout());
    expect(plain.organizationChartUrl).toBe('https://s3/about/chart.png');
    expect(plain).not.toHaveProperty('organizationChartKey');

    repository.getAbout.mockResolvedValue(about(null));
    expect((await service.getAbout()).organizationChartUrl).toBeNull();
  });

  it('verifies a new organization chart key before saving', async () => {
    repository.updateAbout.mockResolvedValue(about('about/chart.png'));
    await service.updateAbout({ organizationChartKey: 'about/chart.png' });
    expect(fileService.verifyFileExist).toHaveBeenCalledWith('about/chart.png');
    expect(triggerFrontendDeploy).toHaveBeenCalled();
  });

  it('rejects organization chart keys outside about/', async () => {
    await expect(
      service.updateAbout({ organizationChartKey: 'report/abc/secret.pdf' }),
    ).rejects.toThrow(BadRequestException);
    expect(fileService.verifyFileExist).not.toHaveBeenCalled();
    expect(repository.updateAbout).not.toHaveBeenCalled();
  });

  it('rejects organization chart keys that would break the public URL', async () => {
    await expect(
      service.updateAbout({ organizationChartKey: 'about/chart#2026.png' }),
    ).rejects.toThrow(BadRequestException);
    expect(fileService.verifyFileExist).not.toHaveBeenCalled();
  });

  it('clears the organization chart without checking S3', async () => {
    repository.updateAbout.mockResolvedValue(about(null));
    await service.updateAbout({ organizationChartKey: null });
    expect(fileService.verifyFileExist).not.toHaveBeenCalled();
    expect(repository.updateAbout).toHaveBeenCalledWith({
      organizationChartKey: null,
    });
  });

  it('issues upload URLs under about/ for images only', async () => {
    const result = await service.getUploadUrl({
      fileName: 'chart.png',
      contentLength: 10,
    });
    expect(result.key).toMatch(/^about\/\d{4}-\d{2}-\d{2}\/[\w-]+-chart\.png$/);
    expect(result.contentType).toBe('image/png');
    expect(result.publicUrl).toBe(`https://s3/${result.key}`);

    await expect(
      service.getUploadUrl({ fileName: 'chart.pdf', contentLength: 10 }),
    ).rejects.toThrow(BadRequestException);
  });
});
