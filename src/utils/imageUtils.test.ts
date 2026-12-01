import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getImageUrl, validateImageUrl, processProductImages } from './imageUtils';

// The implementation routes local "/images/..." paths to the public
// "marosaimages" Supabase storage bucket when VITE_SUPABASE_URL is set.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const storageUrl = (p: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/marosaimages/${p}`;

// jsdom never loads real images, so new Image() would hang until the
// implementation's 10s timeout. Mock the constructor to fire load/error
// events immediately, controlled per-test.
class MockImage {
  static shouldError = false;

  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  crossOrigin: string | null = null;
  complete = false;

  private _src = '';

  set src(value: string) {
    this._src = value;
    queueMicrotask(() => {
      this.complete = true;
      if (MockImage.shouldError) {
        this.onerror?.();
      } else {
        this.onload?.();
      }
    });
  }

  get src(): string {
    return this._src;
  }
}

describe('imageUtils', () => {
  beforeEach(() => {
    // validateImageUrl/processProductImages cache results in sessionStorage —
    // clear between tests to keep them independent.
    sessionStorage.clear();
    MockImage.shouldError = false;
    vi.stubGlobal('Image', MockImage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('getImageUrl', () => {
    it('should handle local paths starting with "./"', () => {
      const result = getImageUrl('./images/test.jpg');
      expect(result).toBe(storageUrl('images/test.jpg'));
    });

    it('should handle absolute paths starting with "/"', () => {
      const result = getImageUrl('/images/test.jpg');
      expect(result).toBe(storageUrl('images/test.jpg'));
    });

    it('should handle full URLs', () => {
      const result = getImageUrl('https://i.ibb.co/image.jpg');
      expect(result).toBe('https://i.ibb.co/image.jpg');
    });

    it('should convert http to https for security', () => {
      const result = getImageUrl('http://i.ibb.co/image.jpg');
      expect(result).toBe('https://i.ibb.co/image.jpg');
    });

    it('should return fallback for empty paths', () => {
      const result = getImageUrl('');
      expect(typeof result).toBe('string');
      expect(result.includes('placeholder')).toBe(true);
    });

    it('should pass through disallowed domains with a warning (current behavior)', () => {
      // The allowlist only logs a warning — unknown domains are still loaded.
      // This test documents that contract; tightening it is a product decision.
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const result = getImageUrl('https://malicious-site.com/image.jpg');
      expect(result).toBe('https://malicious-site.com/image.jpg');
      expect(warn).toHaveBeenCalled();
      warn.mockRestore();
    });

    it('should handle relative paths without "./" prefix', () => {
      const result = getImageUrl('images/test.jpg');
      expect(result).toBe(`${window.location.origin}/images/test.jpg`);
    });
  });

  describe('validateImageUrl', () => {
    it('should return true for valid image URLs', async () => {
      const result = await validateImageUrl('https://example.com/valid-image.jpg');
      expect(result).toBe(true);
    });

    it('should return false for images that fail to load', async () => {
      MockImage.shouldError = true;
      const result = await validateImageUrl('https://example.com/invalid-image.jpg');
      expect(result).toBe(false);
    });

    it('should return false for empty URLs', async () => {
      const result = await validateImageUrl('');
      expect(result).toBe(false);
    });
  });

  describe('processProductImages', () => {
    it('should process main image and additional images', async () => {
      const result = await processProductImages('/images/main.jpg', [
        '/images/additional1.jpg',
        '/images/additional2.jpg',
      ]);

      expect(result.mainImageUrl).toBe(storageUrl('images/main.jpg'));
      expect(result.validAdditionalImages).toHaveLength(2);
      expect(result.validAdditionalImages[0]).toBe(storageUrl('images/additional1.jpg'));
    });

    it('should handle undefined inputs', async () => {
      const result = await processProductImages(undefined, undefined);

      expect(typeof result.mainImageUrl).toBe('string');
      expect(result.mainImageUrl.includes('placeholder')).toBe(true);
      expect(result.validAdditionalImages).toHaveLength(0);
    });

    it('should filter out duplicates and main image from additional images', async () => {
      const result = await processProductImages('/images/main.jpg', [
        '/images/main.jpg', // Duplicate of main
        '/images/additional1.jpg',
        '/images/additional1.jpg', // Duplicate
      ]);

      expect(result.validAdditionalImages).toHaveLength(1);
      expect(result.validAdditionalImages[0]).toBe(storageUrl('images/additional1.jpg'));
    });

    it('should drop images that fail validation', async () => {
      MockImage.shouldError = true;
      const result = await processProductImages('/images/main.jpg', [
        '/images/additional1.jpg',
      ]);

      expect(result.validAdditionalImages).toHaveLength(0);
    });

    it('should limit additional images to 6', async () => {
      const additionalImages = Array.from({ length: 10 }, (_, i) => `/images/additional${i}.jpg`);

      const result = await processProductImages('/images/main.jpg', additionalImages);

      expect(result.validAdditionalImages).toHaveLength(6);
    });
  });
});
