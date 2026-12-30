import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stripImageMarkup } from '../generate-md.mjs';

test('a single zoomable image keeps its Markdown caption without a group', () => {
    const caption = 'The **blue hills** appear around the corners.';
    const image = `<ZoomImage id="a.webp" alt="Hills">${caption}</ZoomImage>`;
    assert.equal(stripImageMarkup(image).trim(), caption);
});

test('side-by-side images keep their Markdown captions in reading order', () => {
    const input = `<CaptionedImages>
  <ZoomImage id="a.webp" alt="First">
    **First**

    One example.
  </ZoomImage>
  <ZoomImage
    id="b.webp" alt="Second">
    **Second**

    Another example.
  </ZoomImage>
</CaptionedImages>`;
    const out = stripImageMarkup(input).trim().replace(/\n{3,}/g, '\n\n');
    assert.equal(out, '**First**\n\nOne example.\n\n**Second**\n\nAnother example.');
});

test('standalone screenshots disappear and MDX examples stay intact', () => {
    const example = '~~~mdx\n<CaptionedImages>\n<ZoomImage id="a.webp" />\n</CaptionedImages>\n~~~';
    const image = '<ZoomImage id="a.webp" width="340px" alt="Settings > Project" />';
    assert.equal(stripImageMarkup(image + '\n' + example + '\n' + image), '\n' + example + '\n');
});
