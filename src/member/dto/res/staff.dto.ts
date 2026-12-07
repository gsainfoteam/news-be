import { Role } from '@lib/drizzle';
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { ROLE_DOC } from '../../member.policy';

@Exclude()
export class StaffDto {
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
