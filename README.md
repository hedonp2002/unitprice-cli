# unitprice-cli

Compare package sizes by unit price. Give it `quantity:price` pairs and it prints the cheapest option, the price per kilogram or litre, and the gap to the next best choice.

```sh
node --experimental-strip-types src/cli.ts 500g:2.49 1kg:4.20
```

```text
Cheapest  1kg at 4.20
Unit price  4.20 per kg
Save  0.78 per kg vs 500g (4.98 per kg)
Compared 2 offers
```

The same command with JSON output:

```sh
node --experimental-strip-types src/cli.ts --json 500g:2.49 1kg:4.20
```

```json
{
  "best": {
    "label": "1kg",
    "price": 4.2,
    "baseQuantity": 1,
    "baseUnit": "kg",
    "unitPrice": 4.2
  },
  "offers": [
    {
      "label": "1kg",
      "unitPrice": 4.2
    },
    {
      "label": "500g",
      "unitPrice": 4.98
    }
  ],
  "savingsPerBase": 0.78
}
```

## How it works

- Each token is parsed as a positive quantity plus a unit and a non-negative price.
- Supported mass units are `g`, `kg`, `oz`, and `lb`; volume units are `ml` and `l`.
- Mass and volume offers cannot be compared in one run. The CLI exits with an error instead of guessing.
- Offers are sorted by unit price, then by original input order when prices tie.
- The cheapest offer is reported first; the next cheapest sets the savings figure.

## Options

| Flag | Purpose |
| --- | --- |
| `--json` | Print a machine-readable result object. |
| `--currency=USD` | Change the currency prefix in text output. |
| `--help`, `-h` | Show usage and exit. |

Exit codes: `0` for a successful comparison, `1` for bad input, `2` for usage errors.

## Output

Text output keeps one line per fact so it works in shell pipelines:

```text
Cheapest  1kg at 4.20
Unit price  4.20 per kg
Save  0.78 per kg vs 500g (4.98 per kg)
Compared 2 offers
```

JSON output contains the full parsed offer list, the selected best offer, and the per-base-unit savings. Prices are numbers, not formatted strings.

## Project layout

- `src/parse.ts` parses tokens and normalizes units.
- `src/compare.ts` sorts offers and checks that units are compatible.
- `src/cli.ts` handles flags, text output, and exit codes.
- `tests/compare.test.ts` covers parsing and comparison rules.

## Development

Run the test suite with Node 22 and no install step:

```sh
npm test
```

Run a syntax check before committing:

```sh
npm run check
```

## Limitations

The tool assumes prices are already in the same currency. It does not fetch prices, handle coupons, or compare package types such as count versus weight. Licence: MIT.
