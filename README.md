Switzerland's long-running weather stations were 2.8 °C warmer in 2016-2025 than in 1871-1900. In the average of the 20 with records for every year since 1864, the ten warmest years all came after 2010. MeteoSwiss, the national weather service, [gives the same 2.8 °C](https://www.meteoswiss.admin.ch/climate/climate-change.html) for the country as a whole. This dataset has yearly figures for 29 stations, from Lugano at 273 m to the Jungfraujoch at 3,571 m.

## What stands out

- **All 20 of the longest records have warmed by at least 2.3 °C.** Between 1871-1900 and 2016-2025, Sion in the Rhône valley warmed most (3.2 °C) and Samedan, near St. Moritz, least (2.3 °C).
- **Switzerland has warmed about twice as much as the world.** MeteoSwiss puts today's climate at [about 3 °C above 1871-1900 in Switzerland, and 1.4 °C worldwide](https://www.meteoswiss.admin.ch/climate/climate-change.html).
- **Summer days have about doubled in the towns.** Zurich had 31 days a year reaching 25 °C in the 1960s (1961-1970) and 57 in 2016-2025. Geneva went from 45 to 81.
- **Frost is becoming rare in Lugano and Locarno.** The two low-lying towns south of the Alps went from 49 and 46 frosty days a year in the 1960s to 12 and 13.
- **Rain and snow have changed far less.** At the 24 stations with full records for both, yearly totals in 1996-2025 averaged 2% more than in 1901-1930, with 18 stations up and 6 down.

## Data

**`data/stations-yearly.csv`**: one row per station and year, up to the last complete year. Geneva starts in 1753 and Basel in 1755; most stations start in 1864.

| Columns | What they hold | Earliest year |
|---|---|---|
| `mean_temperature_c` | mean temperature of the year, °C | 1753 |
| `mean_daily_minimum_temperature_c`, `mean_daily_maximum_temperature_c` | averages of the daily lows and highs, °C | 1864 |
| `lowest_temperature_c`, `highest_temperature_c` | the year's extremes, °C | 1959 |
| `frost_days`, `ice_days` | days that fell below 0 °C; days that stayed below 0 °C | 1959 |
| `summer_days`, `hot_days`, `very_hot_days` | days that reached 25, 30 and 35 °C | 1959 |
| `tropical_nights` | days that never fell below 20 °C | 1959 |
| `precipitation_mm` | rain and melted snow, mm | 1864 |
| `wet_days`, `longest_wet_spell_days`, `longest_dry_spell_days` | days with at least 1 mm; longest runs of days with and without it | 1959 |
| `sunshine_hours` | hours of sunshine | 1884 |
| `global_radiation_w_per_m2` | sunlight reaching the ground, W/m² | 1981 |
| `station_pressure_hpa` | air pressure at the station's own height, hPa | 1959 |
| `vapour_pressure_hpa` | moisture in the air, hPa | 1959 |
| `wind_speed_m_per_s` | mean wind speed, m/s | 1981 |
| `heating_degree_days`, `cooling_degree_days` | how much heating or cooling the year called for: degrees below 20 °C on days averaging 12 °C or less; degrees above 18.3 °C | 1959 |

**`data/average-temperature.csv`**: the average of the 20 stations with a mean temperature for every year since 1864, its difference from 1871-1900, and the average difference over the ten years ending in each year, all in °C.

**`data/days-then-and-now.csv`**: summer, hot, frost and ice days a year in 1961-1970 and in the latest ten years, for the 19 stations with every year of both.

**`data/stations.csv`**: each station's name, canton, height in metres, position, and the first year of its temperature, precipitation and sunshine records.

## Caveats

- **These are adjusted series.** Stations moved and instruments changed. MeteoSwiss corrects the older readings so that they can be compared with today's (it calls the result homogeneous), and can revise past years. Daily lows, means and highs are corrected separately, so they can disagree slightly.
- **The 20-station average is ours.** It is a plain average, so high mountain stations count as much as cities. MeteoSwiss works out its national figure in its own way, so single years can rank differently: it counts [nine warmest years](https://www.meteoswiss.admin.ch/climate/climate-change.html) after 2010, not ten. At most of the 20 stations taken one by one, a year before 2011, often 1994 or 2003, is also among the ten warmest.
- **Records start in different years and some have holes.** Eight stations have no counts of summer or hot days. Château-d'Oex has no mean temperature for 14 years within its record, and no precipitation for 10. The longest holes are in the daily lows and highs at the Great St Bernard and Segl-Maria. San Bernardino lacks 14 years of precipitation. Air pressure is missing for 10 years at Lucerne, 6 at Grimsel, 6 at St. Gallen and 5 at Engelberg. Precipitation at the Great St Bernard ends in 2022, and hot days and tropical nights at Segl-Maria end in 2013.
- **Daily corrections are less certain than monthly ones.** The day counts and extremes rest on them.
- The source also gives each year's difference from the 1991-2020 average, and a second heating index. Both are left out. Sunshine is turned from minutes into hours.

## Source and licence

Source: MeteoSwiss. [Climate stations: homogeneous data series](https://opendatadocs.meteoswiss.ch/c-climate-data/c1-climate-stations_homogeneous), Federal Office of Meteorology and Climatology MeteoSwiss, first retrieved on 26 December 2026.

MeteoSwiss publishes its open data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its [terms of use](https://opendatadocs.meteoswiss.ch/general/terms-of-use) say the data "may only be reproduced and redistributed if the source is acknowledged", as "Source: MeteoSwiss", and that you must not make it look as if MeteoSwiss supports you or your use. We selected and renamed columns, converted sunshine to hours and worked out the averages; MeteoSwiss has not checked them, and gives no guarantee that its data is correct or complete.

## Upkeep

Updated monthly by a scheduled job. A finished year is added once all 20 long-running stations have their figure for it, normally in January; in other months the job picks up MeteoSwiss's corrections to earlier years.
