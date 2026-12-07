import { GithubService } from '@lib/github';
import { Role } from '@lib/drizzle';
import { instanceToPlain } from 'class-transformer';
import { MemberRepository } from 'src/member/member.repository';
import { MemberService } from 'src/member/member.service';

describe('MemberService', () => {
  let repository: jest.Mocked<
    Pick<
      MemberRepository,
      'findStaff' | 'registerMembers' | 'updateMember' | 'deleteMember'
    >
  >;
  let triggerFrontendDeploy: jest.Mock;
  let service: MemberService;

  beforeEach(() => {
    repository = {
      findStaff: jest.fn(),
      registerMembers: jest.fn().mockResolvedValue(undefined),
      updateMember: jest.fn().mockResolvedValue(undefined),
      deleteMember: jest.fn().mockResolvedValue(undefined),
    };
    triggerFrontendDeploy = jest.fn();
    service = new MemberService(
      repository as unknown as MemberRepository,
      { triggerFrontendDeploy } as unknown as GithubService,
    );
  });

  it('orders staff by role declaration then name, exposing only name, role and picture', async () => {
    repository.findStaff.mockResolvedValue([
      { name: '하늘', role: Role.ALUMNI, picture: null },
      { name: '나래', role: Role.CUB_REPORTER, picture: null },
      { name: '가람', role: Role.CUB_REPORTER, picture: 'https://p/1.jpg' },
      // repository가 실수로 더 내려줘도 응답에는 빠져야 한다
      {
        name: '다온',
        role: Role.EDITOR_IN_CHIEF,
        picture: null,
        email: 'chief@gist.ac.kr',
        permission: 'EDITORSHIP',
        id: 'uuid',
      } as { name: string; role: Role; picture: null },
    ]);

    expect(instanceToPlain(await service.findStaff())).toEqual([
      { name: '다온', role: Role.EDITOR_IN_CHIEF, picture: null },
      { name: '가람', role: Role.CUB_REPORTER, picture: 'https://p/1.jpg' },
      { name: '나래', role: Role.CUB_REPORTER, picture: null },
      { name: '하늘', role: Role.ALUMNI, picture: null },
    ]);
  });

  it('redeploys the frontend after member writes succeed', async () => {
    await service.registerMembers([
      { email: 'a@gist.ac.kr', name: '가람', role: Role.CUB_REPORTER },
    ]);
    await service.updateMember('caller', 'target', { role: Role.ALUMNI });
    await service.deleteMember('caller', 'target');
    expect(triggerFrontendDeploy).toHaveBeenCalledTimes(3);
  });

  it('does not redeploy when the write fails', async () => {
    repository.deleteMember.mockRejectedValue(new Error('Member not found'));
    await expect(service.deleteMember('caller', 'target')).rejects.toThrow();
    await expect(service.deleteMember('caller', 'caller')).rejects.toThrow();
    expect(triggerFrontendDeploy).not.toHaveBeenCalled();
  });
});
