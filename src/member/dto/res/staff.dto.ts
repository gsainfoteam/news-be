import { Role } from '@lib/drizzle';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { ROLE_DOC } from '../../member.policy';

@Exclude()
export class StaffDto {
  @ApiProperty({
    description: 'member id, usable as GET /article?authorId',
    example: '7c3a1f2e-9b4d-4e8a-a6c1-2f5d8e9b0a13',
    format: 'uuid',
  })
  @Expose()
  id!: string;

  @ApiProperty({ description: 'name', example: '홍길동' })
  @Expose()
  name!: string;

  @ApiProperty({
    description: `position\n\n${ROLE_DOC}`,
    example: Role.REPORTING_REPORTER,
    enum: Role,
  })
  @Expose()
  role!: Role;

  @ApiProperty({
    description: 'profile picture, null when the member has never logged in',
    example: 'https://.../picture.jpg',
    type: String,
    nullable: true,
  })
  @Expose()
  picture!: string | null;

  constructor(staff: StaffDto) {
    Object.assign(this, staff);
  }
}
