## Air

Air is the most common breathing gas in recreational scuba diving. ScubaGas models dry air as 21% oxygen and 79% nitrogen, omitting small amounts of argon and other gases.

As ambient pressure increases, both oxygen and nitrogen partial pressures rise. At greater depths, oxygen exposure, nitrogen narcosis and increasing gas density become important limitations.

The Air preset is equivalent to EAN21 in the calculator.

[DAN — Breathing gases](https://dan.org/alert-diver/article/breathing-gases/)

## Nitrox

Nitrox is a mixture of nitrogen and oxygen. In scuba diving, the term usually refers to enriched air nitrox (EAN), which contains more oxygen than ordinary air.

EAN32 contains 32% oxygen and 68% nitrogen; EAN36 contains 36% oxygen and 64% nitrogen. Reducing the nitrogen fraction can reduce decompression stress or extend no-decompression time for a given depth. Increasing oxygen content reduces the maximum operating depth at the same oxygen partial pressure limit.

Technical mode also includes EAN50 and EAN100 as decompression gas presets. EAN100 represents pure oxygen.

[DAN — Nitrox](https://dan.org/alert-diver/article/nitrox/)

[Wikipedia — Nitrox](https://en.wikipedia.org/wiki/Nitrox)

## Trimix

Trimix contains oxygen, nitrogen and helium. The two numbers in its designation specify the oxygen and helium percentages, with nitrogen making up the rest. For example, trimix 21/35 contains 21% oxygen, 35% helium and 44% nitrogen.

Helium can reduce the narcotic effects and breathing gas density associated with nitrogen at depth. The oxygen fraction determines the oxygen-based minimum and maximum operating depths. Hypoxic trimix may require a separate breathing gas at shallow depths, and helium also changes decompression requirements.

[DAN — Breathing gases](https://dan.org/alert-diver/article/breathing-gases/)

[Wikipedia — Trimix](https://en.wikipedia.org/wiki/Trimix_%28breathing_gas%29)

## Heliox

Heliox contains helium and oxygen. It is used in specialized deep diving, including commercial saturation diving, because helium reduces breathing gas density and eliminates the nitrogen component of narcosis.

In ScubaGas, heliox 21/79 means 21% oxygen and 79% helium. The nitrogen-based narcosis model has no depth limit for heliox. Oxygen exposure, gas density and decompression requirements still apply, and including oxygen in the END model changes the narcosis result.

[DAN — Saturation diving](https://dan.org/alert-diver/article/saturation-diving/)

[Wikipedia — Heliox](https://en.wikipedia.org/wiki/Heliox)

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

[DAN — Establishing a baseline](https://dan.org/alert-diver/article/establishing-a-baseline/)

[Wikipedia — Depth gauge](https://en.wikipedia.org/wiki/Depth_gauge)

[Shearwater Perdix — Water type and depth readings](https://shearwater.com/pages/perdix-support)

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

[Wikipedia — Barometric formula](https://en.wikipedia.org/wiki/Barometric_formula)

[DAN — Diving at altitude](https://dan.org/alert-diver/article/diving-at-altitude/)

## Oxygen

Oxygen (O₂) supports metabolism. Too little oxygen can cause loss of consciousness through hypoxia, while excessive oxygen partial pressure can cause oxygen toxicity. Its partial pressure determines the oxygen-based depth limits shown in the calculator.

$$F = \frac{\text{percentage}}{100}$$
$$\text{percentage} = 100F$$

In Fraction mode, the ppO₂, ppN₂ and ppHe suffixes refer to the partial pressures at a reference pressure of 1 bar. The editable values are dimensionless fractions. At other ambient pressures, the actual partial pressure is calculated using Dalton's law.

Dalton's law of partial pressures:

$$P_{\mathrm{O_2}} = F_{\mathrm{O_2}}P$$

$F_{\mathrm{O_2}}$ = oxygen fraction
$P$ = ambient absolute pressure (bar)
$P_{\mathrm{O_2}}$ = oxygen partial pressure (bar)

The sum of the gas fractions must equal one (hydrogen is zero unless enabled):

$$F_{\mathrm{O_2}} + F_{\mathrm{N_2}} + F_{\mathrm{He}} + F_{\mathrm{H_2}} = 1$$

Nitrogen makes up the remainder of the mixture:

$$F_{\mathrm{N_2}} = 1 - F_{\mathrm{O_2}} - F_{\mathrm{He}} - F_{\mathrm{H_2}}$$

The tank visualization represents each gas as a fraction of the tank height.

[DAN — Nitrox and common enriched-air mixes](https://dan.org/alert-diver/article/nitrox/)

## Nitrogen

Nitrogen (N₂) is an inert component of many breathing mixtures. Its partial pressure increases with ambient pressure. Elevated nitrogen partial pressure can impair judgment and coordination through nitrogen narcosis. Nitrogen also dissolves into tissues during diving and must be released during ascent, contributing to decompression requirements.

Dalton's law:

$$P_{\mathrm{N_2}} = F_{\mathrm{N_2}}P$$

Nitrogen is calculated automatically from oxygen, helium and hydrogen. In recreational mode, helium and hydrogen are zero:

$$F_{\mathrm{N_2}} = 1 - F_{\mathrm{O_2}} - F_{\mathrm{He}} - F_{\mathrm{H_2}}$$

The calculator displays oxygen, nitrogen narcosis and gas density depth limits. Decompression planning is pending.

[DAN — Breathing gases](https://dan.org/alert-diver/article/breathing-gases/)

## Helium

Helium (He) is an inert gas used in trimix and heliox. Its density is much lower than nitrogen's, and it is excluded from the calculator's narcosis models. Replacing nitrogen with helium can reduce nitrogen narcosis and the work of breathing. Helium also affects decompression requirements.

Dalton's law:

$$P_{\mathrm{He}} = F_{\mathrm{He}}P$$

When helium is edited, nitrogen normally adjusts while oxygen remains fixed. In hydrogen mode, helium can also displace hydrogen once nitrogen reaches zero. The nitrogen fraction is calculated as:

$$F_{\mathrm{N_2}} = 1 - F_{\mathrm{O_2}} - F_{\mathrm{He}} - F_{\mathrm{H_2}}$$

Changing helium alone leaves the oxygen-based depth limits unchanged when oxygen stays constant, but it affects the gas-density depth limit. Trimix and heliox presets use oxygen/helium percentages, with nitrogen making up the remainder in trimix.

[DAN — Breathing gases](https://dan.org/alert-diver/article/breathing-gases/)

[Wikipedia — Breathing gas](https://en.wikipedia.org/wiki/Breathing_gas)

## Hydrogen

Hydrogen (H₂) has been used experimentally for extremely deep dives. It reduces gas density but can have narcotic effects and creates serious ignition and explosion hazards when mixed with oxygen. The 0–4% oxygen input range is a calculator constraint and does not establish a safe mixture or safe blending procedure.

ScubaGas estimates hydrogen mixture density using a reference density of 0.0888 g/L at 0°C and 1 bar (ideal gas approximation). Oxygen depth limits use the same partial-pressure model as other mixtures. In hydrogen mode, the narcosis model uses an adjustable experimental relative potency of hydrogen (default 0.20 relative to nitrogen). The overall envelope includes this estimated narcosis limit alongside oxygen partial-pressure and gas density limits. Hydreliox contains oxygen, helium and hydrogen. For other hydrogen mixtures, nitrogen is the remaining percentage. Increasing oxygen consumes nitrogen first, then helium. Increasing helium consumes nitrogen first, then hydrogen. Hydrogen exchanges directly with helium. Decreasing oxygen or helium increases nitrogen. The inputs are constrained so all four fractions total 100%.

[Mitchell et al. — The first deep rebreather dive using hydrogen (2024)](https://pmc.ncbi.nlm.nih.gov/articles/PMC11065502/)

## Minimum operating depth

The minimum operating depth (MinOD) is the shallowest depth at which the estimated oxygen partial pressure reaches the selected lower threshold.

The default educational threshold is $P_{\mathrm{O_2,min}} = 0.18\,\mathrm{bar}$. Technical mode allows this threshold to be changed in Parameters.

The result is particularly relevant to hypoxic gases and altitude diving, where the oxygen partial pressure near the surface may be too low. A result of zero means the selected oxygen threshold is already reached at the surface.

Starting with Dalton's law and the pressure-depth relation:

$$P_{\mathrm{O_2}} = F_{\mathrm{O_2}}P$$
$$P = P_s + \frac{d}{K}$$

Solving for depth at the minimum oxygen partial pressure:

$$d_{\min} = \max\left(0, K\left(\frac{P_{\mathrm{O_2,min}}}{F_{\mathrm{O_2}}} - P_s\right)\right)$$

$F_{\mathrm{O_2}}$ = oxygen fraction
$P_s$ = atmospheric pressure at the water surface (bar)
$K$ = depth per bar (m/bar or ft/bar)

The result is rounded upward to the nearest 0.1 m or ft using the ceiling function:

$$d_{\min,\mathrm{display}} = \frac{\lceil 10d_{\min}\rceil}{10}$$

If the oxygen fraction is zero, no oxygen-based operating depth exists.

This is an educational oxygen calculation. Hypoxic mixtures require specialized training and gas planning.

[DAN, Breathing Gases](https://dan.org/alert-diver/article/breathing-gases/)

## Maximum operating depth (MOD)

The maximum operating depth (MOD) is the deepest depth at which the estimated oxygen partial pressure does not exceed the selected upper threshold.

The default is $P_{\mathrm{O_2,max}} = 1.4\,\mathrm{bar}$, a commonly used working-phase oxygen partial pressure limit. Technical mode additionally shows a decompression MOD for mixtures with more than 40% oxygen by default, using an inclusive upper limit of $1.6\,\mathrm{bar}$ for resting decompression. Both oxygen limits and the display threshold can be changed in Parameters. This is a practical display convention for typical dedicated decompression mixtures; specialized mixtures can be used in other contexts.

Starting with:

$$P_{\mathrm{O_2}} = F_{\mathrm{O_2}}P$$
$$P = P_s + \frac{d}{K}$$

Solving for depth:

$$d_{\max} = K\left(\frac{P_{\mathrm{O_2,max}}}{F_{\mathrm{O_2}}} - P_s\right)$$

$F_{\mathrm{O_2}}$ = oxygen fraction
$P_s$ = atmospheric pressure at the water surface (bar)
$K$ = depth per bar (m/bar or ft/bar)

The result is rounded downward to the nearest 0.1 m or ft using the floor function:

$$d_{\max,\mathrm{display}} = \frac{\lfloor 10d_{\max}\rfloor}{10}$$

The decompression depth uses the same equation with the selected decompression threshold:

$$d_{\mathrm{deco}} = K\left(\frac{P_{\mathrm{O_2,deco}}}{F_{\mathrm{O_2}}}-P_s\right)$$

The decompression depth is rounded down to the nearest 0.1 m or ft, preserving exact tenths:

$$d_{\mathrm{deco,display}} = \frac{\lfloor 10d_{\mathrm{deco}}\rfloor}{10}$$

If the oxygen fraction is zero or an upper threshold is already exceeded at the surface, no depth satisfies the corresponding oxygen limit.

Example: 32% oxygen at sea level using EN13319 and the default working limit:

$$d_{\max} = 10\left(\frac{1.4}{0.32} - 1\right)$$
$$= 33.75\,\mathrm{m}$$
Displayed MOD: $33.7\,\mathrm{m}$

Educational use only. Actual diving limits also depend on oxygen exposure time, nitrogen narcosis, gas density, decompression requirements, training and other factors.

[DAN, Breathing Gases](https://dan.org/alert-diver/article/breathing-gases/)

[DAN — Nitrox](https://dan.org/alert-diver/article/nitrox/)

## Max gas density

Select the gas density limit in grams per litre (g/L). The gas-density depth limit is the estimated depth where the selected mixture reaches this density. Higher density increases the effort needed to breathe and can promote carbon dioxide retention.

The ScubaGas default is 5.2 g/L. Research summarized by DAN recommends 5.2 g/L as a preferred maximum and 6.2 g/L as an absolute maximum. The setting is adjustable to illustrate how different limits affect the calculated depth.

[DAN — Performance under pressure](https://dan.org/alert-diver/article/performance-under-pressure/)

## Max END

END means equivalent narcotic depth. This setting specifies an equivalent depth on air at sea level using EN13319, with a default of 30 m or 100 ft. Nitrogen is the reference gas. Parameters allows oxygen to be counted equally with nitrogen and adjusts the relative potency of hydrogen.

For example, a 30 m END corresponds to a nitrogen partial pressure of 3.16 bar in the nitrogen-only model. The same END under the combined nitrogen and oxygen model corresponds to 4.0 bar of those gases together.

[Wikipedia — Equivalent narcotic depth](https://en.wikipedia.org/wiki/Equivalent_narcotic_depth)

[DAN Europe — Depth, narcosis and training agencies](https://alertdiver.eu/en_US/articles/rapture-of-the-tech-depth-narcosis-and-training-agencies/)

## Narcosis

The narcosis depth limit estimates the deepest depth at which the mixture has the same narcotic gas partial pressure as air at the selected maximum END. Nitrogen has a relative narcotic potency of 1, helium is assigned 0, and oxygen is assigned 0 or 1 depending on Parameters. When hydrogen is present, the selected relative potency of hydrogen is also included.

$$P_{\mathrm{narc,max}} = F_{\mathrm{narc,air}}\left(1+\frac{\mathrm{END}_{\mathrm{m}}}{10}\right)\,\mathrm{bar}$$

$F_{\mathrm{narc,air}} = 0.79$ for nitrogen alone, or $1.0$ when oxygen is included.

The weighted narcotic fraction is calculated as:

$$F_{\mathrm{narc}}=F_{\mathrm{N_2}}+w_{\mathrm{O_2}}F_{\mathrm{O_2}}+w_{\mathrm{H_2}}F_{\mathrm{H_2}}$$

The hydrogen weight defaults to 0.20, based on experimental human data and with substantial uncertainty because hydrogen can have different neuropsychological effects from nitrogen. The selected water model and surface pressure convert that partial pressure limit into an operating depth:

$$d_{\max}=K\left(\frac{P_{\mathrm{narc,max}}}{F_{\mathrm{narc}}}-P_s\right)$$

Mixtures without any gas counted as narcotic have no narcosis-based depth limit under the selected model. Narcosis can affect attention, judgment and coordination. Individual responses vary, and diving agencies differ in how they account for the potential narcotic effect of oxygen.

The footer shows the END at the displayed working oxygen MOD using the selected narcosis model, with equivalent depths below the surface displayed as zero. The status symbol compares the unrounded END against the selected maximum END.

[Wikipedia — Equivalent narcotic depth](https://en.wikipedia.org/wiki/Equivalent_narcotic_depth)

[DAN Europe — Depth, narcosis and training agencies](https://alertdiver.eu/en_US/articles/rapture-of-the-tech-depth-narcosis-and-training-agencies/)

## Hydrogen narcosis

The default relative narcotic potency of hydrogen is 0.20, with nitrogen defined as 1.00. This adjustable model assumes additive, pressure-linear narcotic effects for educational comparison.

COMEX HYDRA IV (1984, report p. 52) estimated the relative potency of hydrogen at 0.21 from arithmetic performance and 0.15 from number similarity tests. HYDRA V (1986, section 6) reported an average of approximately 0.16 across three cognitive tests and cited an earlier estimate of 0.25. These were small experimental human studies; reported symptoms and subjective impairment varied. A 2015 review lists a higher estimate of 0.60 based on lipid solubility.

Hydrogen can also cause perceptual disturbances and hallucinations. Its relative potency is uncertain and depends on exposure conditions. The weighted END estimate is an experimental approximation and has not been validated as a safe operating limit for hydrogen diving.

[COMEX — HYDRA IV (1984)](https://hal.univ-brest.fr/hal-04510148)

[COMEX — HYDRA V (1986)](https://hal.univ-brest.fr/hal-04512454)

[Rostain and Balon — Neurochemical basis of inert gas narcosis (2006)](https://pubmed.ncbi.nlm.nih.gov/16869533/)

[Clark — Inert gas narcosis and underwater activities (2015)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4337274/)

## Gas density

Gas density is mass per unit volume. Because gases compress as pressure increases, density increases with depth. Denser breathing gas increases the work of breathing and can contribute to carbon dioxide retention, which can impair performance underwater. Helium has a much lower reference density than nitrogen or oxygen.

The calculator defaults to dry gas reference values at 0°C and 1 bar from BS 8547, as used in the BSAC gas density tables. In technical mode the reference densities can be changed in Parameters.

Oxygen: 1.4102 g/L
Nitrogen: 1.2346 g/L
Helium: 0.1764 g/L
Hydrogen: 0.0888 g/L (ideal-gas approximation at the same conditions)

The reference mixture density is the weighted sum of the component densities:

$$\rho_1 = \rho_{\mathrm{O_2}}F_{\mathrm{O_2}} + \rho_{\mathrm{N_2}}F_{\mathrm{N_2}} + \rho_{\mathrm{He}}F_{\mathrm{He}} + \rho_{\mathrm{H_2}}F_{\mathrm{H_2}}$$

At ambient pressure P in bar, the constant-temperature estimate is:

$$\rho = \rho_1\frac{P}{1\,\mathrm{bar}}$$

Given the selected density limit, the maximum depth is:

$$d_{\max} = K\left(\frac{\rho_{\max}}{\rho_1}\cdot 1\,\mathrm{bar} - P_s\right)$$

The result rounds down to the nearest 0.1 m or ft. If the limit is below the estimated surface density, no depth satisfies it. The footer shows the estimated density at the displayed working oxygen MOD using the selected working ppO₂ limit. The estimate assumes constant temperature and proportional density scaling with pressure. Actual breathing gas density and work of breathing depend on additional factors.

[BSAC — Open circuit gas density table](https://www.bsac.com/document/bsac-gas-density-table-open-circuit-max-14-bar/oc-gas-density-chart-1.4-bar-po2-v05.pdf)

[DAN — Performance under pressure](https://dan.org/alert-diver/article/performance-under-pressure/)

## Overall envelope

The overall envelope combines the applicable oxygen partial-pressure, gas density and narcosis limits in technical mode. Recreational mode uses the oxygen limit and recreational depth limit.

In hydrogen mode, the envelope also includes an experimental hydrogen narcosis estimate using the relative potency selected in Parameters. The resulting range does not establish a safe diving depth.
