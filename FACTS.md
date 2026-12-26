# Independent check

2026-12-26, by a fresh agent that did not build the dataset.

- **Data:** all 101,310 station cells compared with the archived source files, no mismatches; five station files downloaded again and identical. The averages and the then-and-now table recomputed, all right.
- **Text:** every number in the title, description, chart text and README recomputed, all right.
- **First result, FAIL, two must-fix:** the ten-warmest-years claim did not say it was about the average of 20 stations (MeteoSwiss counts nine for the country); "frost is becoming rare south of the Alps" was untrue of San Bernardino.
- **Changed:** both sentences; also the caveats on gaps and single stations, the count of stations with more and less precipitation, and MeteoSwiss's no-guarantee line.
- **Second result, PASS**, no must-fix. Two small wording suggestions taken as given.

`node scripts/facts.mjs` prints the numbers quoted on the page. "2016-2025" and the chart labels are typed in: change them when a new year arrives.
