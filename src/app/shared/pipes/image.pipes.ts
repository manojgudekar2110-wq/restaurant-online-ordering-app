import { Pipe, PipeTransform } from '@angular/core';

export const IMAGE_QUALITY = 70;

/**
 * Builds a resized, compressed Unsplash URL so phones never download desktop-sized images.
 * Pass `aspect` (height / width) to have the CDN crop to the shape the image is shown in,
 * so we don't download pixels that `object-fit: cover` would cut off.
 *
 * Keep the parameter order in sync with the hero preload script in `src/index.html`.
 */
export function sizedImage(url: string, width: number, aspect?: number): string {
  const height = aspect ? `&h=${Math.round(width * aspect)}` : '';
  return `${url}?w=${width}${height}&q=${IMAGE_QUALITY}&auto=format&fit=crop`;
}

export function sizedSrcset(url: string, widths: readonly number[], aspect?: number): string {
  return widths.map((width) => `${sizedImage(url, width, aspect)} ${width}w`).join(', ');
}

@Pipe({ name: 'imgSize', standalone: true })
export class ImageSizePipe implements PipeTransform {
  transform(url: string, width: number, aspect?: number): string {
    return sizedImage(url, width, aspect);
  }
}

@Pipe({ name: 'imgSrcset', standalone: true })
export class ImageSrcsetPipe implements PipeTransform {
  transform(url: string, widths: readonly number[], aspect?: number): string {
    return sizedSrcset(url, widths, aspect);
  }
}
