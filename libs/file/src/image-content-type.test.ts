import { BadRequestException } from '@nestjs/common';
import { imageContentType } from './image-content-type';

test('imageContentType maps allowed image extensions', () => {
  expect(imageContentType('chart.png')).toBe('image/png');
  expect(imageContentType('a.b.JPG')).toBe('image/jpeg');
  expect(imageContentType('photo.jpeg')).toBe('image/jpeg');
  expect(imageContentType('anim.gif')).toBe('image/gif');
  expect(imageContentType('img.webp')).toBe('image/webp');
});

test('imageContentType rejects other extensions', () => {
  expect(() => imageContentType('doc.pdf')).toThrow(BadRequestException);
  expect(() => imageContentType('noext')).toThrow(BadRequestException);
  expect(() => imageContentType('x.constructor')).toThrow(BadRequestException);
});
