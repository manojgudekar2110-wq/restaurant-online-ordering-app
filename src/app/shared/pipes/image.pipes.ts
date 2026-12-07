import { Pipe, PipeTransform } from '@angular/core';

export const IMAGE_QUALITY = 70;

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
