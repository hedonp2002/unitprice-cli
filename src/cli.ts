#!/usr/bin/env node
import process from 'node:process';
import { parseOffer } from './parse.ts';
import { compareOffers, formatMoney, formatQuantity } from './compare.ts';

const HELP = `Usage: unitprice [options] <quantity:price>...

Options:
  --json              Print JSON instead of text
  --currency=PREFIX   Prefix text prices (default: $)
  --help, -h          Show this message

Examples:
  unitprice 500g:2.49 1kg:4.20
  unitprice --json 500g:2.49 1kg:4.20`;

interface CliOptions {
  json: boolean;
  currency: string;
  tokens: string[];
  help: boolean;
}

class UsageError extends Error {}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { json: false, currency: '$', tokens: [], help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--json') {
      options.json = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--currency') {
      const value = argv[index + 1];
      if (!value) throw new UsageError('--currency needs a value');
      options.currency = value;
      index += 1;
    } else if (arg.startsWith('--currency=')) {
      const value = arg.slice('--currency='.length);
      if (!value) throw new UsageError('--currency needs a value');
      options.currency = value;
    } else if (arg.startsWith('-')) {
      throw new UsageError(`Unknown flag: ${arg}`);
    } else {
      options.tokens.push(arg);
    }
  }
  return options;
}

function pickOffer(offer: ReturnType<typeof parseOffer>) {
  return {
    label: offer.label,
    price: offer.price,
    quantity: offer.quantity,
    unit: offer.unit,
    baseQuantity: offer.baseQuantity,
    baseUnit: offer.baseUnit,
    unitPrice: offer.unitPrice,
  };
}

function renderText(comparison: ReturnType<typeof compareOffers>, currency: string): string {
  const { best, sorted, savingsPerBase } = comparison;
  const baseUnit = best.baseUnit;
  const lines = [
    `Cheapest  ${formatQuantity(best)} at ${formatMoney(best.price, currency)}`,
    `Unit price  ${formatMoney(best.unitPrice, currency)} per ${baseUnit}`,
  ];
  if (sorted.length > 1 && savingsPerBase > 0) {
    const next = sorted[1];
    lines.push(
      `Save  ${formatMoney(savingsPerBase, currency)} per ${baseUnit} vs ${formatQuantity(next)} (${formatMoney(next.unitPrice, currency)} per ${baseUnit})`,
    );
  } else {
    lines.push('Save  no cheaper option to compare');
  }
  lines.push(`Compared ${sorted.length} offers`);
  return `${lines.join('\n')}\n`;
}

export function runCli(argv: string[], stdout = process.stdout, stderr = process.stderr): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      stdout.write(`${HELP}\n`);
      return 0;
    }
    if (options.tokens.length === 0) {
      throw new UsageError('Provide at least one quantity:price pair');
    }
    const offers = options.tokens.map(parseOffer);
    const comparison = compareOffers(offers);
    if (options.json) {
      const payload = {
        best: pickOffer(comparison.best),
        offers: comparison.sorted.map(pickOffer),
        savingsPerBase: comparison.savingsPerBase,
      };
      stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    } else {
      stdout.write(renderText(comparison, options.currency));
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    stderr.write(`unitprice: ${message}\n`);
    return error instanceof UsageError ? 2 : 1;
  }
}

process.exitCode = runCli(process.argv.slice(2));
