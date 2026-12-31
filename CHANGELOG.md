# Changelog

Notable changes to ScubaGas are documented here. The dated entries summarize the project history before formal versioned releases.

## 2026-12-31

### Added

- Optional CoolProp 8.2.0 HEOS real-gas density model in technical mode, running locally in the browser via WebAssembly.
- Real-gas density limits, interactive density and operating envelope charts, and information explaining the ideal- and real-gas models, including parameter sweep results.
- PolyForm Strict 1.0.0 license for ScubaGas.
- GitHub issue forms for bug reports and suspected calculation errors.
- Ko-fi funding configuration and a GitHub social preview image.
- This changelog.

### Changed

- Expanded and reordered the README feature list to cover gas composition units, environmental settings, calculation models, educational information and sharing.
- Displayed minimum operating depth in recreational mode when the calculated minimum depth is greater than zero, with side-by-side operating depth cards on desktop and stacked cards on mobile.

### Fixed

- Enforced a 1.6 bar ceiling on both working and decompression oxygen partial-pressure parameters, including settings restored from shared links.

## 2026-12-30

### Added

- Target-depth gas mixture optimizer in technical mode.
- Local development server with an information dialog editor.
- Desktop and mobile regression checks.
- Ko-fi donations and screenshots in the README.

### Changed

- Refined responsive calculator controls and desktop dialog placement.
- Extended the Dalton's law visualization to the mobile gas mixture heading and refined its pressure readout.
- Added separate oxygen and gas density axes to the overall envelope chart and improved chart readouts.
- Simplified the narcosis and gas density calculation explanations.
- Updated the README and website donation information.

## 2026-12-29

### Added

- Adjustable breathing gas temperature.
- Combined interactive depth graphs and information on mobile.
- Overall envelope and Dalton's law graphs.

### Changed

- Improved graph visualizations, controls and gas explanations.
- Refined desktop keyboard input and oxygen exposure chart colors.

## 2026-12-27

### Added

- Interactive depth graphs on mobile and desktop.
- Combined desktop operating-limit information and charts.

### Changed

- Refined responsive layouts, operating limit cards and controls.
- Improved calculation precision, handling of edge cases and information text.

## 2026-12-26

### Added

- Shareable calculator settings in the URL fragment.
- Experimental hydrogen support and adjustable narcotic potency.
- Responsive mobile calculator and gas mixture editor.
- Highlighted limiting factors in the overall envelope.
- Ethereum donation option.

### Changed

- Refined dive modes, mixture balancing, operating limits and altitude bounds.
- Updated project branding, README, site information and calculator explanations.

## 2026-12-25

### Added

- Initial browser-based ScubaGas calculator.
- Recreational and technical modes with gas mixture presets.
- Altitude and water settings, oxygen operating depths, gas density and END limits.
- Configurable calculation parameters, educational information dialogs and KaTeX equation rendering.
