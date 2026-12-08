import { ForbiddenException, Injectable } from '@nestjs/common';
import { MemberRepository } from './member.repository';
import { Loggable } from '@lib/logger';
import { GithubService } from '@lib/github';
import { MemberDto } from './dto/res/member.dto';
import { StaffDto } from './dto/res/staff.dto';
import { compareStaff } from './member.policy';
import { MemberEntity } from '@lib/drizzle';
import { RegisterMembersDto } from './dto/req/register-members.dto';
import { UpdateMemberDto } from './dto/req/update-member.dto';

@Loggable()
@Injectable()
export class MemberService {
  constructor(
    private readonly memberRepository: MemberRepository,
    private readonly githubService: GithubService,
  ) {}

  async findMembers(): Promise<MemberDto[]> {
    const members = await this.memberRepository.findMembers();
    const users = await this.memberRepository.findUsersByEmails(
      members.map((member) => member.email),
    );
    return members.map(
      (member) =>
        new MemberDto(
          member,
          users.find((user) => user.email === member.email) ?? null,
        ),
    );
  }

  async findStaff(): Promise<StaffDto[]> {
    const staff = await this.memberRepository.findStaff();
    return staff.sort(compareStaff).map((member) => new StaffDto(member));
  }

  async registerMembers(members: RegisterMembersDto[]): Promise<void> {
    await this.memberRepository.registerMembers(members);
    this.githubService.triggerFrontendDeploy();
  }

  async updateMember(
    callerId: string,
    id: string,
    body: UpdateMemberDto,
  ): Promise<void> {
    if (id === callerId)
      throw new ForbiddenException(
        'The editor-in-chief cannot update themselves',
      );
    await this.memberRepository.updateMember(callerId, id, body);
    this.githubService.triggerFrontendDeploy();
  }

  async deleteMember(callerId: string, id: string): Promise<void> {
    if (id === callerId)
      throw new ForbiddenException(
        'The editor-in-chief cannot delete themselves',
      );
    await this.memberRepository.deleteMember(id);
    this.githubService.triggerFrontendDeploy();
  }

  async findMemberByEmail(email: string): Promise<MemberEntity | null> {
    return await this.memberRepository.findMemberByEmail(email);
  }
}
