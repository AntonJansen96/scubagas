## Air

Air is the most common breathing gas in recreational scuba diving. Here, dry air is modelled as 21% oxygen and 79% nitrogen, omitting small amounts of argon and other trace gases.

As you dive deeper and ambient pressure increases, the partial pressures of both oxygen and nitrogen rise. At greater depths, oxygen exposure, nitrogen narcosis and increasing gas density become important limitations.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Richard Harris — Choose Your Poison, Part 1: Air (video)](https://www.youtube.com/watch?v=zcT9nB84pCk)

## Nitrox

Nitrox is a mixture of nitrogen and oxygen. In scuba diving, the term usually refers to **Enriched Air Nitrox** (EAN), which contains more oxygen than ordinary air. For example, EAN32 contains 32% oxygen, while EAN36 contains 36% oxygen.

Reducing the nitrogen fraction can reduce decompression stress and extend no-decompression (bottom) time. However, increasing the oxygen content reduces the maximum operating depth (MOD). There is therefore often a balance to be struck. Recreational nitrox diving is limited to mixtures with up to 40% oxygen (EAN40).

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Wikipedia — Nitrox](https://en.wikipedia.org/wiki/Nitrox)
- [Richard Harris — Choose Your Poison, Part 2: Nitrox (video)](https://www.youtube.com/watch?v=od2__3IK9JA)

## Trimix

Trimix contains oxygen, nitrogen and helium. The two numbers in its designation specify the oxygen and helium percentages, with nitrogen making up the rest. For example, trimix 21/35 contains 21% oxygen, 35% helium and 44% nitrogen.

Displacing nitrogen with helium reduces the narcotic effect and breathing gas density associated with nitrogen at depth. The oxygen fraction determines the oxygen-based minimum and maximum operating depths. Hypoxic trimix may require a separate breathing gas at shallow depths, and helium also changes decompression requirements. On very deep trimix dives (typically below 150 m), breathing helium-rich gas at high pressure can contribute to high-pressure neurological syndrome (HPNS). This condition is still poorly understood and can cause tremors, nausea and impaired coordination. Its severity is also influenced by the rate of descent, making it an additional consideration for very deep technical dives.

Helium conducts heat much more readily than nitrogen. On deep dives, breathing helium-rich mixtures can increase respiratory heat loss. Its high thermal conductivity also makes trimix a poor choice for drysuit inflation.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Wikipedia — Trimix](https://en.wikipedia.org/wiki/Trimix_%28breathing_gas%29)
- [StatPearls — High-pressure neurological syndrome](https://www.ncbi.nlm.nih.gov/books/NBK513359/)
- [Richard Harris — Choose Your Poison, Part 3: Trimix (video)](https://www.youtube.com/watch?v=96RRN6tZs-0)

## Heliox

Heliox contains helium and oxygen. It is used in specialized deep diving, including commercial saturation diving, because helium reduces breathing gas density and eliminates the nitrogen component of narcosis.

In ScubaGas, heliox 21/79 means 21% oxygen and 79% helium. The nitrogen-based narcosis model has no depth limit for heliox. Oxygen exposure, gas density and decompression requirements still apply, and including oxygen in the END model changes the narcosis result.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Wikipedia — Heliox](https://en.wikipedia.org/wiki/Heliox)

## Water type

Salt water is denser than fresh water. Pressure increases more rapidly with depth in salt water, so the same ambient pressure is reached at a slightly shallower depth. Water type selects the pressure-to-depth conversion used in every depth result.

The calculator uses the following approximate depth increments (K) for an increase in pressure of one bar:

EN13319 (default):
$$K = 10\,\mathrm{m/bar}$$
EN13319 is a European standard covering diving depth gauges and combined depth and time measuring devices. Shearwater's EN13319 setting uses a reference water density of 1020 kg/m³, between fresh and salt water. This is the default water type in ScubaGas. At sea level, 30 m corresponds to 4 bar absolute pressure in this model.

Salt water:
$$K = \frac{10.0584}{1.01325}\,\mathrm{m/bar} \approx 9.9269\,\mathrm{m/bar}$$
Fresh water:
$$K = \frac{10.3632}{1.01325}\,\mathrm{m/bar} \approx 10.2277\,\mathrm{m/bar}$$

The salt and fresh water increments are converted from the conventional 33 and 34 ft per standard atmosphere, respectively. One standard atmosphere equals 1.01325 bar.

Conversion: $1\,\mathrm{ft} = 0.3048\,\mathrm{m}$

Ambient absolute pressure at depth d:

$$P = P_s + \frac{d}{K}$$

$P_s$ = absolute atmospheric pressure at the water surface (bar)
$P$ = absolute pressure at depth (bar)
$d$ = depth below the water surface (m or ft)
$K$ = depth per bar in the same units as d

The calculator approximates sea-level pressure as $P_s = 1\,\mathrm{bar}$ (standard atmospheric pressure is 1.01325 bar). Actual water density varies with salinity and temperature.

### References & further reading

- [Wikipedia — Depth gauge](https://en.wikipedia.org/wiki/Depth_gauge)
- [Shearwater Perdix — Water type and depth readings](https://shearwater.com/pages/perdix-support)

## Altitude

Altitude is the elevation of the water surface relative to sea level. Atmospheric pressure decreases as altitude increases.

At zero altitude, the calculator uses a simplified surface pressure of 1 bar. For nonzero altitudes, it uses the standard tropospheric atmosphere model converted to bar and capped at 1 bar:

$$P_s = \min\left(1, 1.01325\left(1 - \frac{0.0065h}{288.15}\right)^{5.25588}\right)\,\mathrm{bar}$$

$h$ = altitude in meters
$288.15\,\mathrm{K}$ = standard sea-level temperature
$0.0065\,\mathrm{K/m}$ = standard temperature lapse rate

At $h = 0\,\mathrm{m}$, $P_s = 1\,\mathrm{bar}$. At $h = 2000\,\mathrm{m}$, $P_s \approx 0.795\,\mathrm{bar}$. The cap avoids a discontinuity near sea level.

The input range is 0 to 11,000 m (approximately 0 to 36,089.24 ft). Altitude is converted to meters for the atmospheric equation when imperial units are selected:

$$h_{\mathrm{m}} = 0.3048h_{\mathrm{ft}}$$

The surface pressure display is rounded to two decimals. The operating-depth calculations use the unrounded pressure. Real surface pressure depends on weather and local conditions. Altitude also affects decompression requirements.

### References & further reading

- [Wikipedia — Barometric formula](https://en.wikipedia.org/wiki/Barometric_formula)

## Oxygen

Oxygen (O₂) is essential for life, allowing cells to produce the energy needed to function. Too little oxygen (hypoxia) can cause impaired judgment and loss of consciousness, while excessive oxygen (hyperoxia) can cause oxygen toxicity, including seizures. Common diving planning limits for oxygen partial pressure are a minimum of 0.18 bar, a maximum of 1.4 bar during the working phase of a dive and 1.6 bar for resting decompression. Oxygen toxicity also depends on exposure time and exertion.

Perhaps surprisingly, the physiological effects of inhaled oxygen depend primarily on its partial pressure. At 40 m depth (approximately 5 bar ambient pressure), even a gas containing just 5% oxygen has an oxygen partial pressure of 0.25 bar, slightly higher than that of air at sea level. The same mixture at the surface would be severely hypoxic.

### References & further reading

- [MSD Manual — Gas toxicity during diving](https://www.msdmanuals.com/home/injuries-and-poisoning/diving-and-compressed-air-injuries/gas-toxicity-during-diving)
- [Edge and Wilmshurst — The pathophysiologies of diving diseases (2021)](https://pubmed.ncbi.nlm.nih.gov/34447581/)

## Nitrogen

Nitrogen (N₂) is an inert component of many breathing mixtures. Its partial pressure increases with ambient pressure. Elevated nitrogen partial pressure can cause nitrogen narcosis (also known as the Martini effect or raptures of the deep), resulting in impaired judgment, coordination and concentration, with effects similar to alcohol intoxication. Nitrogen also dissolves into tissues during diving and must be released during ascent, contributing to decompression requirements.

The precise mechanism of nitrogen narcosis is still poorly understood. One theory suggests that nitrogen dissolves into the lipid membranes of neurons, altering their physical properties and interfering with nerve signalling. Interactions with proteins, including ion channels and neurotransmitter receptors, may also play a role.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Clark — Inert gas narcosis and underwater activities (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4337274/)

## Helium

Helium is an inert gas, mainly used in technical and commercial diving. Blends of oxygen, nitrogen and helium are called trimix, while blends of oxygen and helium are called heliox. As a gas, helium is much less dense than nitrogen and is treated as non-narcotic in the calculator's narcosis model. Replacing nitrogen with helium can therefore reduce nitrogen narcosis and work of breathing. Helium also affects decompression requirements as it is absorbed and released by the body differently than nitrogen is.

Dalton's law:

$$P_{\mathrm{He}} = F_{\mathrm{He}}P$$

When helium is edited, nitrogen normally adjusts while oxygen remains fixed. In hydrogen mode, helium can also displace hydrogen once nitrogen reaches zero. The nitrogen fraction is calculated as:

$$F_{\mathrm{N_2}} = 1 - F_{\mathrm{O_2}} - F_{\mathrm{He}} - F_{\mathrm{H_2}}$$

Changing helium alone leaves the oxygen-based depth limits unchanged when oxygen stays constant, but it affects the gas-density depth limit. Trimix and heliox presets use oxygen/helium percentages, with nitrogen making up the remainder in trimix.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)

## Hydrogen

Hydrogen (H₂) has been used experimentally for extremely deep dives. It reduces gas density but can have narcotic effects and creates serious ignition and explosion hazards when mixed with oxygen. The 0–4% oxygen input range is a calculator constraint and does not establish a safe mixture or safe blending procedure.

ScubaGas estimates hydrogen mixture density using a reference density of 0.0888 g/L at 0°C and 1 bar (ideal gas approximation). Oxygen depth limits use the same partial-pressure model as other mixtures. In hydrogen mode, the narcosis model uses an adjustable experimental relative potency of hydrogen (default 0.20 relative to nitrogen). The overall envelope includes this estimated narcosis limit alongside oxygen partial-pressure and gas density limits. Hydreliox contains oxygen, helium and hydrogen. For other hydrogen mixtures, nitrogen is the remaining percentage. Increasing oxygen consumes nitrogen first, then helium. Increasing helium consumes nitrogen first, then hydrogen. Hydrogen exchanges directly with helium. Decreasing oxygen or helium increases nitrogen. The inputs are constrained so all four fractions total 100%.

### References & further reading

- [Mitchell et al. — The first deep rebreather dive using hydrogen (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11065502/)
- [Simon Mitchell — The first deep rebreather dive using hydrogen: a gateway to deep exploration? (video)](https://www.youtube.com/watch?v=skL5EQa8DFY)

## Minimum operating depth

### Calculation

$$d_{\min}=\max\left(0,K\left(p_{\text{O}_2}^{\text{min}}/F_{\mathrm{O_2}}-p_s\right)\right)$$

<!-- if valid -->
<!-- if oxygenPresent -->
<!-- if minDepthFinite -->
$$d_{\min}=\max\left(0,{{depthPerBar}}\left({{minPpo2}}/{{modOxygenFraction}}-{{surfacePressure}}\right)\right)=\text{{{minDepth}}}$$
<!-- else -->
Result: {{minDepth}}
<!-- endif -->

| Symbol | Value | Comment |
| --- | --- | --- |
| $K$ | $ {{depthPerBar}} $ {{unit}}/bar | Depends on water type |
| $p_{\text{O}_2}^{\text{min}}$ | $ {{minPpo2}} $ bar | Min ppO₂ |
| $F_{\mathrm{O_2}}$ | $ {{modOxygenFraction}} $ | Oxygen fraction |
| $p_s$ | $ {{surfacePressure}} $ bar | Surface pressure |

<!-- else -->
Result: — (the oxygen fraction is zero).
<!-- endif -->
<!-- else -->
Enter a valid gas mixture and altitude to see the calculation.
<!-- endif -->

### Explanation

The minimum operating depth is the shallowest depth at which the minimum oxygen partial pressure is reached. Insufficient oxygen (hypoxia) can impair judgment and coordination and lead to sudden unconsciousness, potentially resulting in drowning. The default lower limit is 0.18 bar, and can be adjusted in Parameters. The minimum operating depth is especially relevant to hypoxic mixtures and diving at altitude. A result of 0.0 m means the threshold is already reached at the surface.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)

## Maximum operating depth (MOD)

### Calculation

$$d_{\max}=K\left(p_{\text{O}_2}^{\text{max}}/F_{\mathrm{O_2}}-p_s\right)$$

<!-- if valid -->
<!-- if oxygenPresent -->
<!-- if modFinite -->
$$d_{\max}={{modDepthPerBar}}\left({{modMaxPpo2}}/{{modOxygenFraction}}-{{modSurfacePressure}}\right)=\text{{{mod}}}$$
<!-- else -->
Result: {{mod}}
<!-- endif -->

<!-- if showDeco -->
<!-- if decoModFinite -->
$$d_{\mathrm{deco}}={{modDepthPerBar}}\left({{modDecoPpo2}}/{{modOxygenFraction}}-{{modSurfacePressure}}\right)=\text{{{decoMod}}}$$
<!-- else -->
Decompression MOD: {{decoMod}}
<!-- endif -->
<!-- endif -->

| Symbol | Value | Comment |
| --- | --- | --- |
| $K$ | $ {{modDepthPerBar}} $ {{unit}}/bar | Depends on water type |
| $p_{\text{O}_2}^{\text{max}}$ | $ {{modMaxPpo2}} $ bar | Max working ppO₂ |
| $F_{\mathrm{O_2}}$ | $ {{modOxygenFraction}} $ | Oxygen fraction |
| $p_s$ | $ {{modSurfacePressure}} $ bar | Surface pressure |
<!-- if showDeco -->
| $p_{\text{O}_2}^{\text{deco}}$ | $ {{modDecoPpo2}} $ bar | Max deco ppO₂ |
<!-- endif -->

<!-- else -->
Result: — (the oxygen fraction is zero).
<!-- endif -->
<!-- else -->
Enter a valid gas mixture and altitude to see the calculation.
<!-- endif -->

### Explanation

The maximum operating depth (MOD) is the deepest depth at which the oxygen partial-pressure limit is not exceeded. Hyperoxia can cause central nervous system (CNS) oxygen toxicity, with symptoms such as impaired vision, nausea and muscle twitching. Seizures may occur without warning, causing loss of consciousness and potentially drowning. The default working limit is 1.4 bar, with an additional decompression MOD based on 1.6 bar for resting decompression. Both limits and the display threshold are adjustable in Parameters.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)

## Max gas density

Select the gas density limit in grams per litre (g/L). The gas-density depth limit is the estimated depth where the selected mixture reaches this density. Higher density increases the effort needed to breathe and can promote carbon dioxide retention.

The ScubaGas default is 5.2 g/L. Anthony and Mitchell (2016) proposed 5.2 g/L as a preferred maximum and 6.2 g/L as an upper limit for rebreather dive planning. The setting is adjustable to illustrate how different limits affect the calculated depth.

### References & further reading

- [Anthony and Mitchell — Respiratory physiology of rebreather diving (2016)](https://www.omao.noaa.gov/sites/default/files/documents/Rebreathers%20and%20Scientific%20Diving%20Proceedings%202016.pdf#page=77)

## Max END

END stands for **Equivalent Narcotic Depth**. This setting specifies an equivalent depth on air at sea level using EN13319, with a default of 30 m or 100 ft. Nitrogen is the reference gas. Parameters allows oxygen to be counted equally with nitrogen and adjusts the relative potency of hydrogen.

For example, a 30 m END corresponds to a nitrogen partial pressure of 3.16 bar in the nitrogen-only model. The same END under the combined nitrogen and oxygen model corresponds to 4.0 bar of those gases together.

### References & further reading

- [Wikipedia — Equivalent narcotic depth](https://en.wikipedia.org/wiki/Equivalent_narcotic_depth)

## Narcosis

### Calculation

$$d_{\max}=K\left(p_{\text{narc}}^{\text{max}}/F_{\text{narc}}-p_s\right)$$

<!-- if valid -->
<!-- if endValid -->
<!-- if narcosisDepthFinite -->
$$d_{\max}={{depthPerBar}}\left({{narcoticLimit}}/{{narcoticFraction}}-{{surfacePressure}}\right)=\text{{{narcosisDepth}}}$$
<!-- else -->
Result: {{narcosisDepth}}
<!-- endif -->

$$p_{\text{narc}}^{\text{max}}={{airNarcoticFraction}}\left(1+{{endMeters}}/10\right)={{narcoticLimit}}\,\mathrm{bar}$$

<!-- if hydrogenMode -->
$$F_{\text{narc}}={{nitrogenFraction}}+{{oxygenWeight}}\times{{oxygenFraction}}+{{hydrogenWeight}}\times{{hydrogenFraction}}={{narcoticFraction}}$$
<!-- else -->
$$F_{\text{narc}}={{nitrogenFraction}}+{{oxygenWeight}}\times{{oxygenFraction}}={{narcoticFraction}}$$
<!-- endif -->

| Symbol | Value | Comment |
| --- | --- | --- |
| $K$ | $ {{depthPerBar}} $ {{unit}}/bar | Depends on water type |
| $p_{\text{narc}}^{\text{max}}$ | $ {{narcoticLimit}} $ bar | Narcotic pressure at max END |
| $F_{\text{narc}}$ | $ {{narcoticFraction}} $ | Weighted narcotic fraction |
| $p_s$ | $ {{surfacePressure}} $ bar | Surface pressure |
| $\mathrm{END}_{\mathrm{m}}$ | $ {{endMeters}} $ m | Max END in metres |
| $F_{\text{air}}$ | $ {{airNarcoticFraction}} $ | Narcotic fraction of air |
| $F_{\mathrm{N_2}}$ | $ {{nitrogenFraction}} $ | Nitrogen fraction |
| $F_{\mathrm{O_2}}$ | $ {{oxygenFraction}} $ | Oxygen fraction |
| $w_{\mathrm{O_2}}$ | $ {{oxygenWeight}} $ | Oxygen narcotic potency |
<!-- if hydrogenMode -->
| $F_{\mathrm{H_2}}$ | $ {{hydrogenFraction}} $ | Hydrogen fraction |
| $w_{\mathrm{H_2}}$ | $ {{hydrogenWeight}} $ | Hydrogen narcotic potency |
<!-- endif -->

<!-- else -->
Enter a valid maximum END to see the calculation.
<!-- endif -->
<!-- else -->
Enter a valid gas mixture and altitude to see the calculation.
<!-- endif -->

### Explanation

The narcosis limit estimates the depth at which the weighted narcotic gas partial pressure equals that of air at the selected equivalent narcotic depth (END). Narcosis can impair attention, judgment and coordination, with effects varying between individuals. Nitrogen has a relative narcotic potency of 1, helium 0 and oxygen 0 or 1, depending on Parameters. Hydrogen uses an adjustable experimental potency of 0.20 by default, with substantial uncertainty. A mixture without any gas counted as narcotic has no narcosis limit under the selected model.

### References & further reading

- [Wikipedia — Equivalent narcotic depth](https://en.wikipedia.org/wiki/Equivalent_narcotic_depth)

## Hydrogen narcosis

The default relative narcotic potency of hydrogen is 0.20, with nitrogen defined as 1.00. This adjustable model assumes additive, pressure-linear narcotic effects.

COMEX HYDRA IV (1984, report p. 52) estimated the relative potency of hydrogen at 0.21 from arithmetic performance and 0.15 from number similarity tests. HYDRA V (1986, section 6) reported an average of approximately 0.16 across three cognitive tests and cited an earlier estimate of 0.25. These were small experimental human studies; reported symptoms and subjective impairment varied. A 2015 review lists a higher estimate of 0.60 based on lipid solubility.

Hydrogen can also cause perceptual disturbances and hallucinations. Its relative potency is uncertain and depends on exposure conditions. The weighted END estimate is an experimental approximation and has not been validated as a safe operating limit for hydrogen diving.

### References & further reading

- [COMEX — HYDRA IV (1984)](https://hal.univ-brest.fr/hal-04510148)
- [COMEX — HYDRA V (1986)](https://hal.univ-brest.fr/hal-04512454)
- [Rostain and Balon — Neurochemical basis of inert gas narcosis (2006)](https://pubmed.ncbi.nlm.nih.gov/16869533/)
- [Clark — Inert gas narcosis and underwater activities (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4337274/)
- [Simon Mitchell — The first deep rebreather dive using hydrogen: a gateway to deep exploration? (video)](https://www.youtube.com/watch?v=skL5EQa8DFY)

## Gas density

### Calculation

$$d_{\max}=K\left(\rho_{\max}/\rho_1\cdot 1\,\mathrm{bar}-p_s\right)$$

<!-- if valid -->
<!-- if densityValid -->
<!-- if densityDepthFinite -->
$$d_{\max}={{depthPerBar}}\left({{densityLimit}}/{{mixtureDensity}}-{{surfacePressure}}\right)=\text{{{densityDepth}}}$$
<!-- else -->
Result: {{densityDepth}}
<!-- endif -->

$$\rho_0=\sum_i F_i\rho_i$$

<!-- if hydrogenMode -->
$$\rho_0=\begin{aligned}[t] &{{oxygenFraction}}\cdot{{oxygenDensity}}+{{nitrogenFraction}}\cdot{{nitrogenDensity}}\\ &+{{heliumFraction}}\cdot{{heliumDensity}}+{{hydrogenFraction}}\cdot{{hydrogenDensity}}\\ &={{referenceMixtureDensity}}\,\mathrm{g/L}\end{aligned}$$
<!-- else -->
<!-- if technical -->
$$\rho_0=\begin{aligned}[t] &{{oxygenFraction}}\cdot{{oxygenDensity}}+{{nitrogenFraction}}\cdot{{nitrogenDensity}}\\ &+{{heliumFraction}}\cdot{{heliumDensity}}={{referenceMixtureDensity}}\,\mathrm{g/L}\end{aligned}$$
<!-- else -->
$$\rho_0={{oxygenFraction}}\cdot{{oxygenDensity}}+{{nitrogenFraction}}\cdot{{nitrogenDensity}}={{referenceMixtureDensity}}\,\mathrm{g/L}$$
<!-- endif -->
<!-- endif -->

$$\rho_1=\rho_0\frac{273.15}{273.15+T}={{referenceMixtureDensity}}\frac{273.15}{{{absoluteGasTemperature}}}={{mixtureDensity}}\,\mathrm{g/L}$$

| Symbol | Value | Comment |
| --- | --- | --- |
| $K$ | $ {{depthPerBar}} $ {{unit}}/bar | Depends on water type |
| $\rho_{\max}$ | $ {{densityLimit}} $ g/L | Max gas density |
| $\rho_1$ | $ {{mixtureDensity}} $ g/L | Mixture density at 1 bar and selected temperature |
| $T$ | {{gasTemperature}} °C | Gas temperature |
| $\rho_0$ | $ {{referenceMixtureDensity}} $ g/L | Mixture density at 0°C and 1 bar |
| $p_s$ | $ {{surfacePressure}} $ bar | Surface pressure |
| $F_{\mathrm{O_2}}$ | $ {{oxygenFraction}} $ | Oxygen fraction |
| $\rho_{\mathrm{O_2}}$ | $ {{oxygenDensity}} $ g/L | Oxygen reference density |
| $F_{\mathrm{N_2}}$ | $ {{nitrogenFraction}} $ | Nitrogen fraction |
| $\rho_{\mathrm{N_2}}$ | $ {{nitrogenDensity}} $ g/L | Nitrogen reference density |
<!-- if technical -->
| $F_{\mathrm{He}}$ | $ {{heliumFraction}} $ | Helium fraction |
| $\rho_{\mathrm{He}}$ | $ {{heliumDensity}} $ g/L | Helium reference density |
<!-- endif -->
<!-- if hydrogenMode -->
| $F_{\mathrm{H_2}}$ | $ {{hydrogenFraction}} $ | Hydrogen fraction |
| $\rho_{\mathrm{H_2}}$ | $ {{hydrogenDensity}} $ g/L | Hydrogen reference density |
<!-- endif -->

<!-- else -->
Enter a valid maximum gas density to see the calculation.
<!-- endif -->
<!-- else -->
Enter a valid gas mixture and altitude to see the calculation.
<!-- endif -->

### Explanation

Gas density is mass per unit volume. As depth and pressure increase, denser breathing gas increases the work of breathing and can promote CO₂ retention (hypercapnia), impairing performance underwater. Helium reduces mixture density. The calculator estimates density assuming constant temperature and proportional scaling with absolute pressure, using reference densities for dry gases at 0°C and 1 bar from BS 8547 and an ideal-gas approximation for hydrogen. Gas density is scaled inversely with absolute temperature using the ideal-gas law. The gas temperature, reference densities and maximum density limit are adjustable in technical mode. The default temperature of 0°C follows the reference convention. The selected temperature is assumed constant at all depths.

### References & further reading

- [BSAC — Open circuit gas density table](https://www.bsac.com/document/bsac-gas-density-table-open-circuit-max-14-bar/oc-gas-density-chart-1.4-bar-po2-v05.pdf)
- [Anthony and Mitchell — Respiratory physiology of rebreather diving (2016)](https://www.omao.noaa.gov/sites/default/files/documents/Rebreathers%20and%20Scientific%20Diving%20Proceedings%202016.pdf#page=77)

## Overall envelope

The overall envelope combines the applicable oxygen partial-pressure, gas density and narcosis limits in technical mode. Recreational mode uses the oxygen limit and recreational depth limit.

The combined graph overlays oxygen partial pressure, equivalent narcotic depth and gas density on a common depth axis. Each curve has its own fixed vertical scale (0–2 bar, 0–70 m END or equivalent in feet, and 0–8 g/L). Coloured dashed lines mark the corresponding selected limits. The shaded vertical range is the intersection of the applicable constraints, including any additional decompression range.

In hydrogen mode, the envelope also includes an experimental hydrogen narcosis estimate using the relative potency selected in Parameters.

## Dalton’s law

### Partial pressures

Dalton’s law states that the total pressure of an ideal gas mixture is the sum of the individual gas partial pressures.

$$p_i=F_i\,p_{\mathrm{amb}}$$

$$p_{\mathrm{amb}}=\sum_i p_i$$

Here, $p_i$ is the partial pressure of gas $i$, $F_i$ its fraction in the mixture and $p_{\mathrm{amb}}$ the absolute ambient pressure. Pressures are expressed in bar.

### Pressure and depth

For a fixed gas mixture, partial pressures rise proportionally with ambient pressure as depth increases.

$$p_{\mathrm{amb}}=p_s+d/K$$

Here, $p_s$ is surface pressure, $d$ is depth and $K$ is the depth increment per bar.

### References & further reading

- [Wikipedia — Dalton’s law](https://en.wikipedia.org/wiki/Dalton%27s_law)
