<h1 align="center">ScubaGas</h1>

<p align="center"><strong>Interactive gas mixture calculator for recreational and technical scuba diving</strong></p>

<p align="center">
  <a href="https://scubagas.com/"><strong>Open ScubaGas</strong></a> ·
  <a href="https://scubagas.com/guides/">Guides</a> ·
  <a href="https://scubagas.com/about/">About</a> ·
  <a href="#features">Features</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#calculation-models">Calculation models</a> ·
  <a href="#license">License</a> ·
  <a href="#changelog">Changelog</a>
</p>

<p align="center">Free to use, with all calculations performed locally in your browser. No ads, cookies, analytics, tracking scripts or login.</p>

[![ScubaGas technical diving calculator on desktop](docs/screenshots/desktop-calculator.png)](https://scubagas.com/)

## Screenshots

### Interactive operating envelope

![Desktop overall envelope graph showing oxygen partial pressure, gas density and END](docs/screenshots/desktop-envelope.png)

### Mobile experience

<table>
  <tr>
    <td align="center"><strong>Gas mixture calculator</strong></td>
    <td align="center"><strong>Interactive gas density graph</strong></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/mobile-calculator.png" alt="ScubaGas operating limit cards and gas mixture on mobile" width="320"></td>
    <td align="center"><img src="docs/screenshots/mobile-density.png" alt="ScubaGas gas density graph and interactive depth slider on mobile" width="320"></td>
  </tr>
</table>

## Features

* Dedicated recreational and technical diving modes, with metric and imperial depth units.
* Gas mixture input and display in percentages or fractions and automatic gas balancing.
* Common air, nitrox, trimix and heliox presets, with a colour-coded tank visualization.
* Configurable altitude and water type (EN13319, saltwater or freshwater), with automatic surface-pressure calculation.
* Minimum and maximum oxygen operating depths, decompression MOD, gas density and equivalent narcotic depth (END) limits.
* Combined operating envelope with limiting factors highlighted.
* Interactive graphs for oxygen partial pressure, END, gas density and the combined operating envelope versus depth, plus a Dalton’s law visualization of individual gas partial pressures.
* Adjustable technical diving parameters, including oxygen partial-pressure thresholds, gas density and END limits, reference gas densities, gas temperature and the option to include oxygen in END with equal weighting.
* Experimental hydrogen support in technical mode, including adjustable H₂ relative narcotic potency and reference density.
* Ideal-gas calculations with optional CoolProp real-gas density calculations in technical mode.
* Target-depth gas mixture optimizer in technical mode, with an optional 21% oxygen cap.
* Built-in educational information dialogs and searchable [guides](https://scubagas.com/guides/) covering individual gases, breathing gas mixtures, environmental settings, operating limits, calculation models, formulas and source references. The interactive dialogs also include worked calculations.
* Responsive desktop and mobile layouts, with interactive sliders for adjusting gas mixtures and exploring depth-dependent results.
* Shareable links that preserve the selected gas mixture, settings, units and calculation parameters.

## Run locally

ScubaGas is written in plain HTML, CSS and JavaScript.

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). No installation or build step is required. The files can be served by any static web host. Serve `.wasm` files with the `application/wasm` MIME type for the real-gas model. The public website is hosted on Cloudflare, with production deployed from the `main` branch.

The `dev` branch is deployed to [dev.scubagas.pages.dev](https://dev.scubagas.pages.dev/) for preview and excluded from search indexing. Cloudflare permanently redirects `www.scubagas.com` to the canonical domain `scubagas.com`.

## Local development tools

Run `python3 dev-tools/server.py` instead of the static server above to enable the information editor at [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Open any information dialog and click the pencil next to its close button. Edit the raw Markdown, including equations and placeholders, then click Save to update that topic in `information.md` and immediately see the rendered result. The editor is injected by the loopback-only development server. Static hosting serves the regular calculator interface.

The optional real-gas model is available directly on the static website, including when using the local development server. In technical mode, open Parameters, select **Real gas** under Gas model and apply the settings. **Ideal gas** is the default model and is required for the gas mixture optimizer. The bundled CoolProp WebAssembly module initializes in a background browser worker after the page loads, including its initial HEOS state setup. Real-gas calculations reuse that worker.

Run the desktop and mobile regression checks with Deno and Chrome installed:

```sh
deno run -A --no-lock tests/regression.js
```

## Dive modes

### Recreational

Air, EAN32 and EAN36 presets are available. Oxygen is restricted to 18–40% and nitrogen is calculated automatically. Helium and hydrogen inputs are hidden. The operating envelope combines oxygen-based limits with a maximum recreational depth of 40 m or 130 ft. The separate minimum operating depth result appears when the calculated minimum depth is greater than zero.

### Technical

Technical mode adds EAN50, EAN100, trimix and heliox presets and enables helium input. Nitrogen makes up the remainder of the mixture. The default oxygen partial-pressure thresholds are 0.18 bar minimum, 1.4 bar working maximum and 1.6 bar decompression maximum. Both adjustable maximum oxygen partial-pressure settings are capped at 1.6 bar. The decompression MOD is displayed for mixtures above 40% oxygen by default.

The default maximum gas density is 5.2 g/L and maximum END is 30 m or 100 ft. The overall envelope combines the oxygen, density and narcosis constraints. Dark teal outlines identify the result cards that limit the range, including the minimum oxygen partial pressure for hypoxic mixtures and applicable decompression limits.

The **Optimize mix** tool explores whole-percentage gas compositions for a target depth using the selected calculation limits. It can be opened from the desktop calculator or from Settings on mobile using **Optimize mix for depth**. The optimizer considers conventional mixtures first and requires an oxygen MOD reserve of 3 m or 10 ft. An optional oxygen cap of 21% is enabled by default. Applying a matching mixture updates the calculator directly.

### Experimental hydrogen

Enable **Include hydrogen** in technical Settings. This loads a mixture of 3% oxygen, 59% helium and 38% hydrogen, with nitrogen initially zero. Oxygen is restricted to 0–4%, the common gas presets are disabled, and the inputs automatically balance all four gas fractions to 100%.

Hydrogen density and relative narcotic potency are adjustable. The default reference density is 0.0888 g/L at 0°C and 1 bar. The experimental END model uses a default hydrogen potency of 0.20 relative to nitrogen, with references available in the information dialog. The oxygen, density and estimated END limits contribute to the operating envelope.

The oxygen input restriction does not establish a safe hydrogen mixture or blending procedure. The hydrogen model is experimental and its estimates are not validated operating limits.

## Calculation models

Ambient pressure is calculated from surface pressure and depth using the selected water convention.

| Water type | Depth per bar |
| --- | ---: |
| EN13319 (default) | 10 m |
| Salt | approximately 9.9269 m |
| Fresh | approximately 10.2277 m |

Surface pressure is 1 bar at zero altitude. Elsewhere, the calculator uses the standard tropospheric atmosphere model, converted to bar and capped at 1 bar. Altitude is restricted to 0–11,000 m, or the equivalent in feet.

Oxygen partial pressure follows Dalton's law. The default gas density model assumes ideal-gas behavior. Minimum operating depths round up and maximum operating depths round down to the nearest 0.1 m or ft.

The ideal-gas density estimate uses the fraction-weighted component reference densities at 0°C and 1 bar, scaled by absolute pressure and inversely by absolute temperature. Technical mode supports a gas temperature from 0 to 30°C, defaulting to 0°C.

| Gas | Reference density (g/L) |
| --- | ---: |
| Oxygen | 1.4102 |
| Nitrogen | 1.2346 |
| Helium | 0.1764 |
| Hydrogen | 0.0888 |

The first three defaults follow BS 8547. Hydrogen uses an ideal-gas approximation.

The optional CoolProp model uses the Helmholtz Equation of State (HEOS) backend to calculate real-gas density for mixtures of oxygen, nitrogen, helium and hydrogen at the selected temperature and absolute pressure. It also calculates the density-limited depth and supplies density values for the interactive gas density and operating envelope graphs. The compressibility factor $Z$ describes the deviation from ideal-gas behavior. A parameter sweep covering 2,333 gas compositions, temperatures from 0 to 30°C and real gas densities up to 8 g/L found maximum density differences of 2.46% for hydrogen-free mixtures and 5.99% across all sampled mixtures.

Equivalent narcotic depth (END) expresses the estimated narcotic effect of a gas mixture as an equivalent depth on air. END is referenced to air at sea level using EN13319. Nitrogen has a relative narcotic potency of 1, helium 0, and oxygen 0 by default or 1 when included in the model. Hydrogen uses its configurable experimental potency when present.

Selecting an operating limit card opens an interactive depth graph. Drag the marker or use the slider to explore the mixture at different depths. The individual gas property graphs use fixed physiological reference ranges independently of the selected calculator limits.

The overall envelope graph shows oxygen partial pressure on the left axis (0–2 bar). In technical mode, gas density is shown on the right axis (0–8 g/L), and END uses a separate scale of 0–70 m (approximately 230 ft). The coloured dashed lines mark selected limits, and the shaded depth range shows the calculated envelope, including applicable decompression ranges.

## Parameters and sharing

On mobile, recreational Settings includes altitude and water type directly. Technical Settings includes altitude, maximum gas density, maximum END and a Parameters dialog. Hydrogen inclusion is in technical Settings on desktop and mobile. On desktop, water type is available in Parameters in both modes. Technical Parameters additionally exposes the gas model, gas temperature, reference gas densities, oxygen thresholds, decompression MOD display threshold, hydrogen narcotic potency and oxygen inclusion in END. Apply saves the selected parameters. Defaults restores the original values in the current dialog.

Copy the browser address to share the valid mixture, dive mode, units, water type, altitude, gas limits and applied parameters. Settings are encoded in the URL fragment, processed locally and restored on opening the link. Default values are omitted. Decimal input uses periods, with commas automatically converted to periods.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Calculator interface, dialogs and metadata |
| `style.css` | Responsive layout and visual styling |
| `app.js` | Calculations, input handling, rendering and URL state |
| `information.md` | Explanations, formulas and source references |
| `guides/`, `about/` | Generated static information pages and topic index |
| `information-pages.css` | Styling for the static information pages |
| `robots.txt`, `sitemap.xml` | Search crawler instructions and canonical page URLs |
| `404.html`, `favicon.ico` | Custom not-found page and browser tab icon |
| `vendor/katex/` | Locally bundled KaTeX for rendering equations |
| `coolprop/` | Real-gas model interface and calculation worker |
| `vendor/coolprop/` | Locally bundled CoolProp 8.2.0 JavaScript and WebAssembly (MIT license) |
| `dev-tools/` | Local development server, information editor and Python CoolProp reference calculator |
| `tests/regression.js` | Desktop and mobile regression checks |
| `docs/screenshots/` | Calculator screenshots for this README |
| `docs/social-preview.png` | GitHub social preview image |

To edit the information dialogs, change `information.md` directly or use the local information editor. Each topic starts with a `## Topic name` heading matching its information button. Blank lines separate paragraphs. Use `### References & further reading` for the references subheading, followed by a list of links using `- [Source title](https://example.com)`. The four operating limit topics contain editable worked equations. Placeholders such as `{{modMaxPpo2}}`, `{{oxygenFraction}}` and `{{mod}}` insert live calculator values. Keep the placeholder names intact. Optional sections use `<!-- if showDeco -->` and `<!-- endif -->`, with an optional `<!-- else -->` for alternative text. The available placeholders and conditions are defined in the `informationValues()` function in `app.js`. Write inline LaTeX between single dollar signs and display equations between double dollar signs. Enclose table notes in `<small>...</small>` to display them in a smaller font. Save the file and reopen the information dialog to see changes.

After updating `information.md` or the site-information dialogs in `index.html`, regenerate the static pages and sitemap with `python3 dev-tools/generate_pages.py`. The guides use the existing explanations, references and general equations. Worked calculations that depend on the current calculator settings remain in the interactive dialogs. Commit the regenerated pages alongside the source edits.

## About

I got a little bored over Christmas 2026 and decided to build ScubaGas. I'd had the idea for a tool like this for quite some time, but without a web development background, I never got around to building it. With a little help from AI, I was finally able to bring the idea to life! I spent a lot of time tweaking the design, making decisions about what to include, writing the information pages, and testing and refining the tool. Hope you enjoy it!

I'm [Anton Jansen](https://www.linkedin.com/in/antonjansen96), the creator of ScubaGas. The source code is available on [GitHub](https://github.com/AntonJansen96/scubagas).

## Disclaimer

ScubaGas calculates breathing gas properties and operating limits using documented physical and physiological models, with default limits based on commonly used guidance from scuba diving agencies. Results depend on the selected parameters and model assumptions.

Always independently verify gas mixtures and calculated limits, and consider decompression requirements, oxygen exposure, gas reserves, training and equipment. Hydrogen narcosis estimates are experimental.

## Privacy

All calculator models, including CoolProp, perform their calculations in your browser. ScubaGas does not use cookies, analytics or tracking scripts, and keeps calculator settings in the address bar so you can share a link. The settings are stored in the URL fragment and are processed locally.

The website's hosting provider may record technical request information, such as IP addresses and browser details, to deliver and maintain the site.

External links, including GitHub, are subject to the privacy policies of their respective websites.

## Contact

Questions, feedback or suspected calculation errors? Please open an [issue on GitHub](https://github.com/AntonJansen96/scubagas/issues). Issues may be publicly visible.

## Donate

ScubaGas was built for the scuba diving community and is completely free to use. If you find it useful, you can support its development and hosting costs by donating to the Ethereum address:

`0x5553ba90D0784aF04bFBc0E97414D6109C4C3f4c`

Or [buy me a coffee on Ko-fi](https://ko-fi.com/antonjansen) ☕

## License

Copyright © 2026 Anton Jansen. The original ScubaGas software is licensed under the [PolyForm Strict License 1.0.0](LICENSE). Noncommercial use is permitted under the license terms. Commercial use, modification and redistribution require separate permission, subject to applicable law and GitHub’s terms for public repositories.

The bundled KaTeX library retains its own [MIT license](vendor/katex/LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for notable project changes.
