export type BaseUnit = 'kg' | 'l';
export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'oz' | 'lb';

export interface Offer {
  label: string;
  price: number;
  quantity: number;
  unit: Unit;
  baseQuantity: number;
  baseUnit: BaseUnit;
  unitPrice: number;
}

interface UnitInfo {
  factor: number;
  baseUnit: BaseUnit;
}

const UNITS: Record<Unit, UnitInfo> = {
  g: { factor: 0.001, baseUnit: 'kg' },
  kg: { factor: 1, baseUnit: 'kg' },
  ml: { factor: 0.001, baseUnit: 'l' },
  l: { factor: 1, baseUnit: 'l' },
  oz: { factor: 0.028349523125, baseUnit: 'kg' },
  lb: { factor: 0.45359237, baseUnit: 'kg' },
};

export function parseOffer(token: string): Offer {
  const separator = token.lastIndexOf(':');
  if (separator <= 0 || separator === token.length - 1) {
    throw new Error(`Expected quantity:price, got ${token}`);
  }

  const quantityPart = token.slice(0, separator).trim();
  const pricePart = token.slice(separator + 1).trim();
  const match = /^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/.exec(quantityPart);
  if (!match) {
    throw new Error(`Expected a quantity and unit, got ${quantityPart}`);
  }

  const quantity = Number(match[1]);
  const unit = match[2].toLowerCase() as Unit;
  if (!(unit in UNITS)) {
    throw new Error(`Unsupported unit ${match[2]}`);
  }
  if (!(quantity > 0)) {
    throw new Error('Quantity must be greater than zero');
  }

  const price = Number(pricePart);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error(`Invalid price ${pricePart}`);
  }

  const info = UNITS[unit];
  const baseQuantity = quantity * info.factor;
  return {
    label: `${quantityPart}:${pricePart}`,
    price,
    quantity,
    unit,
    baseQuantity,
    baseUnit: info.baseUnit,
    unitPrice: price / baseQuantity,
  };
}
