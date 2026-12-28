"""What both browser tests use to see whether every button is big enough for its words, in any language."""

# The buttons in a part of the page that are too small for their words. Browsers don't agree on when something "runs
# over" (in Chrome's scrollWidth, words may lie on a button's padding), so this measures the words themselves: they
# may not come into the padding. And in the theme selector, where everything outside a tile is cut off, a name may
# not lose a corner to the tile's round ones.
TOO_SMALL = '''(part) => { const bad = [], range = document.createRange();
  for (const el of document.querySelectorAll(`${part} :is(button, label)`)) { const css = getComputedStyle(el), box = el.getBoundingClientRect();
    // one of its styles, in px
    const px = (name) => parseFloat(css[name]) || 0;
    if (!box.width) continue;
    const lines = [], texts = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), round = px('borderBottomLeftRadius');
    while (texts.nextNode()) if (texts.currentNode.data.trim() && !texts.currentNode.parentElement.closest('option')) { range.selectNodeContents(texts.currentNode); lines.push(...range.getClientRects()); }
    const name = `"${el.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40)}"`;
    if (lines.some((r) => r.left < box.left + px('paddingLeft') - 1 || r.right > box.right - px('paddingRight') + 1)) bad.push(`${name} is too long for its button`);
    // (how far the last line comes past where the corners begin to be round: its letters stand a quarter of their size above its end)
    if (el.matches('.tile') && lines.length) { const low = lines.at(-1), y = low.bottom - px('fontSize') / 4 - (box.bottom - round), x = round - Math.min(low.left - box.left, box.right - low.right);
      if (x > 0 && y > 0 && Math.hypot(x, y) > round + 0.5) bad.push(`${name} is cut off by the round corners of its tile`); } }
  return [...new Set(bad)]; }'''
