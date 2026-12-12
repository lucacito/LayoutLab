// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { PRICING, foundingPriceCents, formatUsdExact } from '@/lib/pricing/config';
import { FoundingPrice } from '@/components/pricing/FoundingPrice';

describe('founding price maths (from the config, never typed)', () => {
  it('takes the config percent off, in whole cents, rounded like Stripe does for a percent coupon', () => {
    for (const t of PRICING.tiers) {
      expect(foundingPriceCents(t.priceCents)).toBe(Math.round((t.priceCents * (100 - PRICING.founding.percentOff)) / 100));
    }
    expect(foundingPriceCents(PRICING.lifetime.priceCents)).toBeLessThan(PRICING.lifetime.priceCents);
  });

  it('is never above the regular price and never negative', () => {
    expect(foundingPriceCents(0)).toBe(0);
    expect(foundingPriceCents(1)).toBeLessThanOrEqual(1);
  });

  it('formatUsdExact shows cents only when there are some', () => {
    expect(formatUsdExact(3430)).toBe('$34.30');
    expect(formatUsdExact(4900)).toBe('$49');
    expect(formatUsdExact(1005)).toBe('$10.05');
  });
});

describe('<FoundingPrice />', () => {
  const regular = PRICING.tiers[0]!.priceCents;

  it('offer closed: one plain price, no strikethrough, no founding words', () => {
    const { container } = render(<FoundingPrice cents={regular} unit="/year" open={false} />);
    expect(container.querySelector('s, del')).toBeNull();
    expect(container.textContent).not.toMatch(/founding|regular|% off/i);
    expect(container.textContent).toContain(`$${regular / 100}`);
  });

  it('offer open: regular price struck through, founding price large, both labelled for screen readers', () => {
    const { container } = render(<FoundingPrice cents={regular} unit="/year" open />);
    const struck = container.querySelector('s');
    expect(struck?.textContent).toContain(`$${regular / 100}`);
    expect(struck?.textContent).toMatch(/regular price/i);
    expect(container.textContent).toContain(formatUsdExact(foundingPriceCents(regular)));
    expect(container.textContent).toMatch(/founding price/i);
    expect(container.textContent).toContain(`${PRICING.founding.percentOff}% off`);
    expect(container.textContent).toContain('/year');
  });
});
