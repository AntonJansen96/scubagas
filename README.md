# ScubaGas

An educational tool for exploring scuba diving gas mixtures.

## Run locally

From this repository:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000.

The site uses plain HTML, CSS and JavaScript. The same files can be deployed to any static web host and served under a custom domain.

Depths are oxygen-based estimates using 0.18–1.4 bar oxygen partial pressure and one of three pressure-to-depth conventions: EN13319 (default, 10 m per bar), salt water (approximately 9.9269 m per bar), or fresh water (approximately 10.2277 m per bar). Surface pressure is set to 1 bar at zero altitude. At nonzero altitudes, it uses the standard tropospheric atmosphere model converted to bar and capped at 1 bar (-500 to 11,000 m or equivalent in feet). Altitude input follows the selected unit system; the model uses metres internally. Minimum depths round up and maximum depths round down to the nearest 0.1 m or ft. Oxygen, nitrogen and helium fractions always total 100% for valid mixtures. The calculator is intended for education only.

## Dive modes

Recreational mode offers air and common nitrox presets, limits oxygen to 18–40%, calculates nitrogen automatically, disables helium input, and hides the separate minimum operating depth result. Its overall envelope combines the oxygen-based depth limits with a 40 m metric or 130 ft imperial maximum depth. Technical mode also offers EAN50, EAN100, trimix and heliox presets, enables helium input with nitrogen calculated automatically, and displays an additional oxygen-based decompression MOD at or below 1.6 bar for mixtures containing more than 40% oxygen. Switching back to recreational mode replaces helium with nitrogen and adjusts oxygen to the 18–40% range if needed.

Technical mode also exposes gas density and equivalent narcotic depth (END) limits. The defaults are 5.2 g/L and 30 m or 100 ft. END follows the selected depth units and references air at sea level using EN13319. The narcosis operating depth uses the selected water model and surface pressure to match the narcotic gas partial pressure limit. The gas-density operating depth uses the BS 8547 reference densities at 0°C and 1 bar, scaled by absolute pressure and rounded down to the nearest 0.1 m or ft. Its footer reports density at the working oxygen MOD.

The Parameters dialog allows users to select the water type in either mode. Technical mode additionally allows users to change the reference component densities, minimum, working and decompression oxygen partial pressure thresholds, the oxygen fraction above which the decompression MOD is displayed, and whether oxygen is counted equally with nitrogen in END. Nitrogen alone is the default. Apply updates the selected parameters for the current page session; Reset defaults restores the original values in the dialog before applying. Recreational mode uses the standard gas calculation defaults and the selected water type.

## Sharing settings

Copy the browser address to share the current valid mixture, modes, units, water type, altitude, gas limits and applied parameters. The settings are encoded in the URL fragment, processed locally, and restored when the link is opened. Default values are omitted. Decimal input uses periods consistently, with commas automatically converted to periods.

## Information text

Edit `information.txt` to change the content displayed by the information icons. Each topic begins with a `## Topic name` heading. Keep those headings unchanged. Blank lines separate paragraphs, and Write named source links on their own line as `[Source title](https://example.com)`. Save the file and click an information icon again to see the revised text.

Write inline mathematics between single dollar signs, for example `$P_s = 1$`. Place display equations between double dollar signs, for example `$$P = P_s + \frac{d}{K}$$`. KaTeX renders the LaTeX notation locally.
