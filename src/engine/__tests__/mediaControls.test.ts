import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { makeImage } from '../../data/components.ts';
import {
  buildImageStylePatch,
  normalizeImageUrl,
  updateImageAttributes,
} from '../mediaControls.ts';

describe('mediaControls', () => {
  it('updates image src, alt, loading, and aspect-ratio style patches safely', () => {
    const img = makeImage('/src/assets/images/template_product_hero_1796016248011.jpg', 'Product');
    const updated = updateImageAttributes(img, {
      src: 'https://example.com/photo.jpg',
      alt: '  Updated Alt  ',
      loading: 'lazy',
    });

    assert.equal(updated.attributes.src, 'https://example.com/photo.jpg');
    assert.equal(updated.attributes.alt, 'Updated Alt');
    assert.equal(updated.attributes.loading, 'lazy');

    const patch = buildImageStylePatch('cover', '16:9');
    assert.equal(patch.objectFit, 'cover');
    assert.equal(patch.width, '100%');
  });

  it('rejects unsafe image URLs and non-image data URLs', () => {
    assert.equal(normalizeImageUrl(''), '');
    assert.throws(() => normalizeImageUrl('javascript:alert(1)'), /Unsafe image URL/);
    assert.throws(() => normalizeImageUrl('data:text/html,<script>'), /Only data:image/);
  });
});
