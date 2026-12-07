import { Role } from '@lib/drizzle';
import { instanceToPlain } from 'class-transformer';
import { MemberRepository } from 'src/member/member.repository';
import { MemberService } from 'src/member/member.service';

describe('MemberService.findStaff', () => {
  it('orders by role declaration then name, exposing only name, role and picture', async () => {
    const findStaff = jest.fn().mockResolvedValue([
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
      },
    ]);
    const service = new MemberService({
      findStaff,
    } as unknown as MemberRepository);

    expect(instanceToPlain(await service.findStaff())).toEqual([
      { name: '다온', role: Role.EDITOR_IN_CHIEF, picture: null },
      { name: '가람', role: Role.CUB_REPORTER, picture: 'https://p/1.jpg' },
      { name: '나래', role: Role.CUB_REPORTER, picture: null },
      { name: '하늘', role: Role.ALUMNI, picture: null },
    ]);
  });
});
