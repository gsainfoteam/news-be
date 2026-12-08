import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class AboutUploadUrlDto {
  @ApiProperty({
    description:
      'Upload URL (presigned url). PUT the file here within 5 minutes with the same Content-Length and the `Content-Type` header set to `contentType`.',
    example: 'https://example.com/upload',
  })
  @Expose()
  uploadUrl!: string;

  @ApiProperty({
    description: 'Content-Type header to send with the PUT request',
    example: 'image/png',
  })
  @Expose()
  contentType!: string;

  @ApiProperty({
    description: 'Public Image URL (accessible after upload)',
    example: 'https://example.com/image.png',
  })
  @Expose()
  publicUrl!: string;

  @ApiProperty({
    description: 'Image key for `organizationChartKey` in `PATCH /about`',
    example: 'about/2026-01-01/abc123-organization-chart.png',
  })
  @Expose()
  key!: string;
}
