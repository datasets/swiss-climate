// The numbers quoted on the page, worked out from data/. Run: node scripts/facts.mjs
import { readFileSync } from "node:fs";
const load = (f) => { const [h, ...r] = readFileSync(`data/${f}`, "utf8").trim().split("\n").map((l) => l.split(",")); return r.map((c) => Object.fromEntries(h.map((k, i) => [k, c[i] === "" ? null : Number.isNaN(Number(c[i])) ? c[i] : Number(c[i])]))); };
const avg = load("average-temperature.csv"), S = load("stations-yearly.csv"), st = load("stations.csv"), chg = load("days-then-and-now.csv");
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
const last = avg.at(-1).year;
const vals = (code, col, a, b) => S.filter((r) => r.station_code === code && r.year >= a && r.year <= b && r[col] !== null).map((r) => r[col]);
const over = (code, col, a, b) => { const v = vals(code, col, a, b); return v.length === b - a + 1 ? mean(v) : null; };
const D = "difference_from_1871_1900_c";
console.log("last ten years:", avg.at(-1).ten_year_average_difference_c, " to", last);
console.log("warmest:", [...avg].sort((a, b) => b[D] - a[D]).slice(0, 11).map((r) => `${r.year} ${r[D]}`).join(", "));
console.log("years below the 1871-1900 average, last five:", avg.filter((r) => r[D] < 0).slice(-5).map((r) => `${r.year} ${r[D]}`).join(", "));
console.log("ten-year average, highest:", [...avg].sort((a, b) => b.ten_year_average_difference_c - a.ten_year_average_difference_c)[0].year, "| 1980:", avg.find((r) => r.year === 1980).ten_year_average_difference_c, "| 1985:", avg.find((r) => r.year === 1985).ten_year_average_difference_c);
console.log("warming by long station:", st.filter((s) => s.in_average === "true").map((s) => [s.place, over(s.station_code, "mean_temperature_c", last - 9, last) - over(s.station_code, "mean_temperature_c", 1871, 1900)]).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${p} ${v.toFixed(3)}`).join(", "));
for (const c of ["summer_days", "hot_days", "frost_days", "ice_days"]) console.log(c, "below 1,000 m:", chg.filter((r) => r.elevation_m <= 1000).sort((a, b) => b[`${c}_latest`] - a[`${c}_latest`]).map((r) => `${r.place} ${r[`${c}_1961_1970`]} to ${r[`${c}_latest`]} (x${(r[`${c}_latest`] / r[`${c}_1961_1970`]).toFixed(2)})`).join(", "));
console.log("tropical nights, Lugano: 1961-70", over("LUG", "tropical_nights", 1961, 1970), "| last ten", over("LUG", "tropical_nights", last - 9, last), "| top:", S.filter((r) => r.tropical_nights !== null).sort((a, b) => b.tropical_nights - a.tropical_nights).slice(0, 4).map((r) => `${r.place} ${r.year} ${r.tropical_nights}`).join(", "));
const rain = st.map((s) => [s.place, over(s.station_code, "precipitation_mm", 1901, 1930), over(s.station_code, "precipitation_mm", last - 29, last)]).filter((r) => r[1] && r[2]);
console.log("precipitation, 1901-30 to last 30 years:", rain.map((r) => `${r[0]} ${((r[2] / r[1] - 1) * 100).toFixed(1)}%`).join(", "), "| mean", ((mean(rain.map((r) => r[2])) / mean(rain.map((r) => r[1])) - 1) * 100).toFixed(1), "% over", rain.length);
console.log("precipitation, last ten years:", st.map((s) => [s.place, over(s.station_code, "precipitation_mm", last - 9, last)]).filter((r) => r[1]).sort((a, b) => a[1] - b[1]).map((r) => `${r[0]} ${r[1].toFixed(0)}`).join(", "));
for (const c of Object.keys(S[0]).slice(3)) { const by = st.map((s) => { const y = S.filter((r) => r.station_code === s.station_code && r[c] !== null).map((r) => r.year); return y.length ? [s.place, y[0], y.at(-1), y.at(-1) - y[0] + 1 - y.length] : [s.place]; }); const v = S.filter((r) => r[c] !== null).sort((a, b) => a[c] - b[c]); console.log(`${c}: ${by.filter((b) => b[1]).length} stations, from ${Math.min(...by.filter((b) => b[1]).map((b) => b[1]))}, min ${v[0][c]} ${v[0].place} ${v[0].year}, max ${v.at(-1)[c]} ${v.at(-1).place} ${v.at(-1).year}; none: ${by.filter((b) => !b[1]).map((b) => b[0]).join("/")}; gaps: ${by.filter((b) => b[3]).map((b) => `${b[0]} ${b[3]}`).join(", ")}; ended: ${by.filter((b) => b[2] && b[2] < last).map((b) => `${b[0]} ${b[2]}`).join(", ")}`); }
const early = st.filter((s) => s.in_average === "true").map((s) => [s.place, S.filter((r) => r.station_code === s.station_code && r.year >= 1864).sort((a, b) => b.mean_temperature_c - a.mean_temperature_c).slice(0, 10).map((r) => r.year).filter((y) => y < 2011)]).filter((x) => x[1].length);
console.log("long stations with a year before 2011 in their own top ten:", early.length, early.map((x) => x.join(" ")).join("; "));
console.log("precipitation up/down:", rain.filter((r) => r[2] > r[1]).length, rain.filter((r) => r[2] < r[1]).length);
