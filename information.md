## Air

Air is the most common breathing gas in recreational scuba diving. Here, dry air is modelled as 21% oxygen and 79% nitrogen, omitting small amounts of argon and other trace gases.

As you dive deeper and ambient pressure increases, the partial pressures of both oxygen and nitrogen rise. At greater depths, oxygen exposure, nitrogen narcosis and increasing gas density become important limitations.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Richard Harris — Choose Your Poison, Part 1: Air (video)](https://www.youtube.com/watch?v=zcT9nB84pCk)

## Nitrox

Nitrox is a mixture of nitrogen and oxygen. In scuba diving, the term usually refers to **Enriched Air Nitrox** (EAN), which contains more oxygen than ordinary air. For example, EAN32 contains 32% oxygen, while EAN36 contains 36% oxygen.

Reducing the nitrogen content decreases decompression stress and extends no-decompression (bottom) time. However, increasing the oxygen content reduces the maximum operating depth (MOD). There is therefore often a balance to be struck. Note that displacing part of the nitrogen content with more oxygen is not a practical way to mitigate the narcotic effects of nitrogen. For that, one should use helium (trimix). Recreational nitrox diving is limited to mixtures with up to 40% oxygen (EAN40).

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Wikipedia — Nitrox](https://en.wikipedia.org/wiki/Nitrox)
- [Richard Harris — Choose Your Poison, Part 2: Nitrox (video)](https://www.youtube.com/watch?v=od2__3IK9JA)

## Trimix

Trimix contains oxygen, nitrogen and helium. The two numbers in its designation specify the oxygen and helium percentages, with nitrogen making up the rest. For example, trimix 21/35 contains 21% oxygen, 35% helium and 44% nitrogen.

Displacing nitrogen with helium reduces narcosis and breathing gas density at depth. The oxygen fraction determines the oxygen-based minimum and maximum operating depths. Hypoxic trimix may require a separate breathing gas at shallow depths, and the inclusion of helium changes decompression requirements.

Helium-rich trimix can increase respiratory heat loss and is a poor choice for drysuit inflation in cold water. On very deep trimix dives, high-pressure neurological syndrome (HPNS) can also become a consideration.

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

Salt water is denser than fresh water because it contains dissolved salts. As a result, pressure increases slightly faster with depth in salt water. An increase of 1 bar therefore occurs over approximately 9.93 m in salt water and 10.23 m in fresh water. Actual water density varies with salinity and temperature.

EN 13319 is a European standard for diving depth gauges that defines a depth increase of exactly 10 m per bar, corresponding to a reference water density of approximately 1020 kg/m³.

### References & further reading

- [Wikipedia — Dive computer (accuracy of displayed data)](https://en.wikipedia.org/wiki/Dive_computer#Accuracy_of_displayed_data)

## Altitude

Altitude is the elevation of the water surface relative to sea level, such as when diving in a high-altitude lake. In scuba diving, we must account for both the pressure exerted by the water **and** the pressure exerted by the atmosphere. Atmospheric pressure is approximately 1 bar at sea level but decreases with increasing altitude, directly affecting the physical properties of breathing gases.

### Calculation

At zero altitude, the calculator uses a simplified surface pressure $p_\text{s}$ of 1 bar. For nonzero altitudes, it uses the standard tropospheric atmosphere model, with the result capped at 1.00 bar:
$$p_\text{s} = \min\left(1.00, 1.01325\left(1 - \frac{0.0065h}{288.15}\right)^{5.25588}\right)\,\mathrm{bar}$$Here, $h$ is the altitude in meters, $288.15\,\mathrm{K}$ the standard sea-level temperature, and $0.0065\,\mathrm{K/m}$ the standard temperature lapse rate.

### References & further reading

- [Wikipedia — Altitude diving](https://en.wikipedia.org/wiki/Altitude_diving)
- [Wikipedia — Barometric formula](https://en.wikipedia.org/wiki/Barometric_formula)

## Oxygen

Oxygen (O₂) is essential for life, allowing cells to produce the energy needed to function.

As you dive deeper, the weight of the water above you increases the surrounding pressure. At sea level, this pressure is approximately 1 bar at the surface and 2 bar at 10 m depth. The partial pressure of oxygen is the portion of the total gas pressure contributed by oxygen. When breathing air (21% oxygen), it therefore increases from 0.21 bar at the surface to 0.42 bar at 10 m, even though the oxygen percentage stays the same.

Too little oxygen (hypoxia) can cause impaired judgment and loss of consciousness, while excessive oxygen (hyperoxia) can cause oxygen toxicity, including seizures. Common diving planning limits for oxygen partial pressure are a minimum of 0.18 bar, a maximum of 1.4 bar during the working phase of a dive and 1.6 bar for resting decompression. Oxygen toxicity also depends on exposure time and exertion.

Perhaps surprisingly, the physiological effects of inhaled oxygen depend primarily on its partial pressure. At 40 m depth (approximately 5 bar ambient pressure), even a gas containing just 5% oxygen has an oxygen partial pressure of 0.25 bar, slightly higher than that of air at sea level. The same mixture at the surface would be severely hypoxic.

### References & further reading

- [Wikipedia — Hypoxia (medicine)](https://en.wikipedia.org/wiki/Hypoxia_(medicine))
- [Wikipedia — Hyperoxia](https://en.wikipedia.org/wiki/Hyperoxia)

## Nitrogen

Nitrogen (N₂) is an inert component of air. Its partial pressure increases with ambient pressure. Elevated nitrogen partial pressure can cause nitrogen narcosis (also known as the Martini effect or raptures of the deep), resulting in impaired judgment, coordination and concentration, with effects similar to alcohol intoxication. Nitrogen also dissolves into tissues during diving and must be released during ascent, contributing to decompression requirements.

The precise mechanism of nitrogen narcosis is still poorly understood. One theory suggests that nitrogen dissolves into the lipid membranes of neurons, altering their physical properties and interfering with nerve signalling. Interactions with proteins, including ion channels and neurotransmitter receptors, may also play a role.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [Clark — Inert gas narcosis and underwater activities (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4337274/)

## Helium

Helium is an inert gas, mainly used in technical and commercial diving. Blends of oxygen, nitrogen and helium are called trimix, while blends of oxygen and helium are called heliox. Helium is much less dense than nitrogen and has little narcotic effect. Replacing nitrogen with helium can therefore reduce nitrogen narcosis and the work of breathing. Helium also affects decompression requirements, as it is absorbed and released by the body differently than nitrogen is.

Helium conducts heat much more readily than nitrogen. Breathing helium-rich mixtures can increase respiratory heat loss, and helium-rich gases are a poor choice for drysuit inflation in cold water.

On very deep dives (typically below 150 m), breathing helium-rich gas at high pressure can contribute to high-pressure neurological syndrome (HPNS). This condition is still poorly understood and can cause tremors, nausea and impaired coordination. Its severity is also influenced by the rate of descent.

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)
- [StatPearls — High-pressure neurological syndrome](https://www.ncbi.nlm.nih.gov/books/NBK513359/)

## Hydrogen

Hydrogen (H₂) is an extremely light and flammable gas that has been used experimentally for very deep dives. It reduces gas density but can have narcotic effects and creates serious ignition and explosion hazards when mixed with oxygen. Limited experimental evidence suggests that reducing the oxygen fraction reduces the risk of ignition. For this reason, the calculator restricts oxygen to a maximum of 4% in hydrogen mode, although the risk of combustion remains.

ScubaGas estimates hydrogen mixture density using a reference density of 0.0888 g/L at 0°C and 1 bar (ideal gas approximation). Oxygen depth limits use the same partial-pressure model as other mixtures. In hydrogen mode, the narcosis model uses an adjustable experimental relative potency of hydrogen (default 0.20 relative to nitrogen). The overall envelope includes this estimated narcosis limit alongside oxygen partial-pressure and gas density limits. Hydreliox contains oxygen, helium and hydrogen. For other hydrogen mixtures, nitrogen is the remaining percentage.

### References & further reading

- [Mitchell et al. — The first deep rebreather dive using hydrogen (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11065502/)
- [Simon Mitchell — The first deep rebreather dive using hydrogen: a gateway to deep exploration? (video)](https://www.youtube.com/watch?v=skL5EQa8DFY)

## Minimum operating depth

The minimum operating depth is the shallowest depth at which the minimum oxygen partial pressure is reached. Insufficient oxygen (hypoxia) can impair judgment and coordination and lead to sudden unconsciousness, potentially resulting in drowning. The default lower limit is 0.18 bar and can be adjusted in Parameters. The minimum operating depth is especially relevant to hypoxic mixtures and diving at altitude. A result of 0.0 m means the threshold is already reached at the surface.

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

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)

## Maximum operating depth (MOD)

The maximum operating depth (MOD) is the deepest depth at which the oxygen partial-pressure limit is not exceeded. Hyperoxia can cause central nervous system (CNS) oxygen toxicity, with symptoms such as impaired vision, nausea and muscle twitching. Seizures may occur without warning, causing loss of consciousness and potentially drowning. The default working limit is 1.4 bar, with an additional decompression MOD based on 1.6 bar for resting decompression. Both limits and the display threshold are adjustable in Parameters.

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

### References & further reading

- [Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas#For_diving_and_other_hyperbaric_use)

## Max gas density

Select the gas density limit in grams per litre (g/L). The gas-density depth limit is the estimated depth where the selected mixture reaches this density. Higher density increases the effort needed to breathe and can promote carbon dioxide retention.

The ScubaGas default is 5.2 g/L, based on recommendations by Anthony and Mitchell (2016), who also proposed an upper limit of 6.2 g/L. The effects of increased gas density are relevant to both open-circuit and rebreather diving. The preferred maximum of 5.2 g/L is also reflected in open-circuit diving guidance. The setting is adjustable to explore how different density limits affect the calculated depth.

### References & further reading

- [BSAC — Recommended diving gas mixtures for open circuit diving](https://www.bsac.com/advice-and-support/technical-diving/gas-density-tables/bsac-recommended-diving-gas-mixtures-for-open-circuit-diving/)
- [Anthony and Mitchell — Respiratory physiology of rebreather diving (2016)](https://www.omao.noaa.gov/sites/default/files/documents/Rebreathers%20and%20Scientific%20Diving%20Proceedings%202016.pdf#page=77)

## Max END

END stands for **Equivalent Narcotic Depth**. When diving on air, the narcotic effect of breathing gas generally increases with depth. Replacing some of the nitrogen with helium reduces the estimated narcotic effect. END expresses this effect in terms of an equivalent depth on air, making it easier to compare different gas mixtures.

For example, if a mixture at 40 m has an END of 30 m, its estimated narcotic effect is equivalent to that of breathing air at 30 m. The actual depth is still 40 m.

The max END setting defines the greatest equivalent depth on air that the calculator allows in its narcosis model (30 m or 100 ft by default). The calculator determines the actual depth at which the selected mixture reaches this END and displays it as the narcosis limit. Narcosis varies between individuals, so END is an estimate of relative narcotic effect.

By default, the model counts nitrogen as narcotic and helium as non-narcotic. Oxygen can also be counted as equally narcotic as nitrogen in Parameters, where the experimental relative narcotic potency of hydrogen can also be adjusted. Air at sea level using EN13319 is the reference for either model.

### References & further reading

- [Wikipedia — Equivalent narcotic depth](https://en.wikipedia.org/wiki/Equivalent_narcotic_depth)

## Narcosis

The narcosis limit estimates the depth at which the weighted narcotic gas partial pressure equals that of air at the selected equivalent narcotic depth (END). END expresses the estimated narcotic effect of a gas mixture as the depth on air at which the same effect would occur. Narcosis can impair attention, judgment and coordination, with effects varying between individuals. Nitrogen has a relative narcotic potency of 1, helium 0 and oxygen 0 or 1, depending on Parameters. Hydrogen uses an adjustable experimental potency of 0.20 by default, with substantial uncertainty. A mixture without any gas counted as narcotic has no narcosis limit under the selected model.

### Calculation

<!-- if valid -->
<!-- if endValid -->
<!-- if hydrogenMode -->
$$F_{\text{narc}}={{nitrogenFraction}}+{{oxygenWeight}}\times{{oxygenFraction}}+{{hydrogenWeight}}\times{{hydrogenFraction}}={{narcoticFraction}}$$
<!-- else -->
$$F_{\text{narc}}={{nitrogenFraction}}+{{oxygenWeight}}\times{{oxygenFraction}}={{narcoticFraction}}$$
<!-- endif -->

$$p_{\text{narc}}^{\text{max}}={{airNarcoticFraction}}\left(1+{{endMeters}}/10\right)={{narcoticLimit}}\,\mathrm{bar}$$

<!-- if narcosisDepthFinite -->
$$d_{\max}={{depthPerBar}}\left({{narcoticLimit}}/{{narcoticFraction}}-{{surfacePressure}}\right)=\textbf{{{narcosisDepth}}}$$
<!-- else -->
Result: {{narcosisDepth}}
<!-- endif -->
<!-- endif -->
<!-- endif -->

<!-- if hydrogenMode -->
$$F_{\text{narc}}=F_{\mathrm{N_2}}+w_{\mathrm{O_2}}F_{\mathrm{O_2}}+w_{\mathrm{H_2}}F_{\mathrm{H_2}}$$
<!-- else -->
$$F_{\text{narc}}=F_{\mathrm{N_2}}+w_{\mathrm{O_2}}F_{\mathrm{O_2}}$$
<!-- endif -->

$$p_{\text{narc}}^{\text{max}}=F_{\text{air}}\left(1+\mathrm{END}_{\mathrm{m}}/10\right)\,\mathrm{bar}$$

$$d_{\max}=K\left(p_{\text{narc}}^{\text{max}}/F_{\text{narc}}-p_s\right)$$

<!-- if valid -->
<!-- if endValid -->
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

## Gas model

### Ideal gas

An ideal gas consists of particles with negligible volume and no intermolecular forces except during collisions. Its pressure, volume, amount of substance and absolute temperature are related by the ideal gas law:
$$pV=nRT.$$For a gas mixture with molar mass $M$, this gives a mass density of:
$$\rho=pM/(RT).$$This simple approximation is commonly used in diving gas calculations because it gives useful values with minimal input data.

### Real gas

Real gas molecules occupy space and experience attractive and repulsive forces. These effects become more significant as pressure increases or temperature decreases. The compressibility factor $Z$ describes the departure from ideal gas behaviour:
$$Z=\frac{pV}{nRT},\qquad \rho=\frac{pM}{ZRT}.$$An ideal gas has $Z=1$. At a given pressure, temperature and composition, $Z>1$ corresponds to a lower density than the ideal gas prediction, while $Z<1$ corresponds to a higher density.

ScubaGas uses the CoolProp HEOS (Helmholtz Equation of State) backend to evaluate real gas density. The model describes the dimensionless Helmholtz free energy as the sum of an ideal-gas contribution and a residual contribution representing intermolecular interactions. Its derivatives determine thermodynamic properties, including pressure and density. For mixtures, HEOS combines component equations of state with composition-dependent reducing functions and binary interaction parameters, including excess Helmholtz energy terms where available. This accounts for interactions between different gas species and their combined effect on the mixture.

### Practical relevance

Even at very high pressures (very deep dives) the resulting density correction is small: a parameter sweep shows that the density difference stays below 2.5% across the hydrogen-free gas mixture and temperature parameter space (0–30 °C and real gas densities up to 8 g/L). The real gas model is therefore primarily an educational and exploratory feature. It provides a more detailed thermodynamic description, but the improvement in practical diving calculations is marginal. The calculated density alone cannot establish the physiological suitability of a breathing gas or the safety of a dive.

### References & further reading

- [Wikipedia — Ideal gas](https://en.wikipedia.org/wiki/Ideal_gas)
- [Wikipedia — Real gas](https://en.wikipedia.org/wiki/Real_gas)
- [CoolProp — Helmholtz energy equations of state](https://coolprop.org/fluid_properties/PurePseudoPure.html)
- [CoolProp — Mixture models](https://coolprop.org/fluid_properties/Mixtures.html)
- [BSAC — Gas density tables](https://www.bsac.com/advice-and-support/technical-diving/gas-density-tables/bsac-recommended-diving-gas-mixtures-for-open-circuit-diving/)

## Gas density

Gas density is mass per unit volume. As depth and pressure increase, denser breathing gas increases the work of breathing and can promote CO₂ retention (hypercapnia), impairing performance underwater. Helium reduces mixture density. The ideal gas model estimates density assuming constant temperature and proportional scaling with absolute pressure, using reference densities for dry gases at 0°C and 1 bar from BS 8547 and an ideal-gas approximation for hydrogen. Gas density is scaled inversely with absolute temperature using the ideal-gas law. The gas temperature, reference densities and maximum density limit are adjustable in technical mode. The default temperature of 0°C follows the reference convention. The selected temperature is assumed constant at all depths.

### Calculation

<!-- if realGas -->
Real gas mode evaluates density with CoolProp HEOS at the selected temperature and mixture composition.

<!-- if realGasAvailable -->
Equivalent Python CoolProp calls for the current mixture:

```python
{{realGasCommands}}
```

Absolute pressure at the selected density: {{realGasLimitPressure}} bar.

Calculated density limit: {{densityDepth}}.
<!-- else -->
CoolProp calculation unavailable or in progress.
<!-- endif -->
<!-- else -->
<!-- if valid -->
<!-- if densityValid -->
<!-- if densityDepthFinite -->
$$d_{\max}={{depthPerBar}}\left({{densityLimit}}/{{mixtureDensity}}-{{surfacePressure}}\right)=\textbf{{{densityDepth}}}$$
<!-- else -->
Result: {{densityDepth}}
<!-- endif -->
<!-- endif -->
<!-- endif -->

$$d_{\max}=K\left(\rho_{\max}/\rho_1\cdot 1\,\mathrm{bar}-p_s\right)$$

$$\rho_0=\sum_i F_i\rho_i$$

<!-- if valid -->
<!-- if densityValid -->
$$\rho_1=\rho_0\frac{273.15}{273.15+T}={{referenceMixtureDensity}}\frac{273.15}{{{absoluteGasTemperature}}}={{mixtureDensity}}\,\mathrm{g/L}$$

| Symbol | Value | Comment |
| --- | --- | --- |
| $\rho_0$ | $ {{referenceMixtureDensity}} $ g/L | Mixture density at 0°C and 1 bar |
| $T$ | {{gasTemperature}} °C | Gas temperature |
| $\rho_1$ | $ {{mixtureDensity}} $ g/L | Mixture density at 1 bar and selected temperature |
| $\rho_{\max}$ | $ {{densityLimit}} $ g/L | Max gas density |
| $p_s$ | $ {{surfacePressure}} $ bar | Surface pressure |
| $K$ | $ {{depthPerBar}} $ {{unit}}/bar | Depends on water type |

<small>Reference gas densities $\rho_i$ are listed in Parameters. Gas fractions $F_i$ are shown in the gas mixture.</small>

<!-- else -->
Enter a valid maximum gas density to see the calculation.
<!-- endif -->
<!-- else -->
Enter a valid gas mixture and altitude to see the calculation.
<!-- endif -->

<!-- endif -->

### References & further reading

- [BSAC — Open circuit gas density table](https://www.bsac.com/document/bsac-gas-density-table-open-circuit-max-14-bar/oc-gas-density-chart-1.4-bar-po2-v05.pdf)
- [Anthony and Mitchell — Respiratory physiology of rebreather diving (2016)](https://www.omao.noaa.gov/sites/default/files/documents/Rebreathers%20and%20Scientific%20Diving%20Proceedings%202016.pdf#page=77)

## Overall envelope

The overall envelope combines the applicable oxygen partial-pressure, gas density and narcosis limits in technical mode. Recreational mode uses the oxygen limit and recreational depth limit.

The combined graph overlays oxygen partial pressure, equivalent narcotic depth and gas density on a common depth axis. The left axis shows ppO₂ (0–2 bar), and in technical mode the right axis shows gas density (0–8 g/L). The END curve uses a separate fixed scale from 0 to 70 m (approximately 230 ft). Coloured dashed lines mark the corresponding selected limits. The shaded vertical range is the intersection of the applicable constraints, including any additional decompression range.

In hydrogen mode, the envelope also includes an experimental hydrogen narcosis estimate using the relative potency selected in Parameters.

## Dalton’s law

Dalton’s law states that the total pressure of an ideal gas mixture is the sum of the individual gas partial pressures. The calculator assumes ideal-gas behavior, which is a good approximation at typical diving pressures, although real gases may deviate somewhat at very high ambient pressures (very deep dives).

For a fixed gas mixture, partial pressures rise proportionally with ambient pressure as depth increases. This is illustrated in the included figure.

### References & further reading

- [Wikipedia — Dalton’s law](https://en.wikipedia.org/wiki/Dalton%27s_law)
