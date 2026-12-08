import { BadRequestException } from '@nestjs/common';

const IMAGE_CONTENT_TYPES = new Map([
  ['png', 'image/png'],
  ['jpg', 'image/jpeg'],
  ['jpeg', 'image/jpeg'],
  ['gif', 'image/gif'],
  ['webp', 'image/webp'],
]);

export const imageContentType = (fileName: string): string => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  const contentType = ext && IMAGE_CONTENT_TYPES.get(ext);
  if (!contentType)
    throw new BadRequestException(`File extension .${ext} is not allowed`);
  return contentType;
};
