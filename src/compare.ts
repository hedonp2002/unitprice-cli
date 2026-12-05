import type { Offer } from './parse.ts';

export interface Comparison {
  best: Offer;
  sorted: Offer[];
  savingsPerBase: number;
}

export function compareOffers(offers: Offer[]): Comparison {
  if (offers.length === 0) {
    throw new Error('At least one offer is required');
  }

  const baseUnit = offers[0].baseUnit;
  if (offers.some((offer) => offer.baseUnit !== baseUnit)) {
    throw new Error('Cannot compare mass and volume offers');
  }

  const sorted = [...offers].sort((a, b) => a.unitPrice - b.unitPrice);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  return {
    best,
    sorted,
    savingsPerBase: Math.max(0, worst.unitPrice - best.unitPrice),
  };
}

export function formatMoney(value: number, currency = '$'): string {
  return `${currency}${value.toFixed(2)}`;
}

export function formatQuantity(offer: Offer): string {
  return `${offer.quantity}${offer.unit}`;
}
