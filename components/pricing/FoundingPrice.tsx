import { PRICING, formatUsd, formatUsdExact, foundingPriceCents } from '@/lib/pricing/config';

/**
 * A plan's price. While the founding offer is open (the caller decides: coupon set and cap not reached) the regular
 * price is struck through and the founding price is shown large beside it; otherwise it is the plain regular price.
 * Both figures come from the pricing config, so ending the offer needs no edit here.
 */
export function FoundingPrice({ cents, unit, open }: { cents: number; unit: string; open: boolean }) {
  if (!open) {
    return (
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-h2 text-navy">{formatUsd(cents)}</span>
        <span className="text-small text-muted">{unit}</span>
      </div>
    );
  }
  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <s className="text-lead text-muted">
          <span className="sr-only">Regular price </span>
          {formatUsd(cents)}
        </s>
        <span className="text-h2 text-navy">
          <span className="sr-only">Founding price </span>
          {formatUsdExact(foundingPriceCents(cents))}
        </span>
        <span className="text-small text-muted">{unit}</span>
      </div>
      <span className="mt-2 inline-flex rounded-pill bg-action/10 px-3 py-1 text-small font-semibold text-action">
        Founding price, {PRICING.founding.percentOff}% off
      </span>
    </div>
  );
}
