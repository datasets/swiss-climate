// Yearly climate series of the 29 stations of the Swiss National Basic Climatological Network (Swiss NBCN).
// Source: https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn/ (documentation: https://opendatadocs.meteoswiss.ch/c-climate-data/c1-climate-stations_homogeneous)
// First retrieved: 2026-12-26
// Terms: "Meteorological and climatological data provided by MeteoSwiss may only be reproduced and redistributed if the source is acknowledged
//   (Quelle: MeteoSchweiz; Source: MétéoSuisse; Fonte: MeteoSvizzera; Source: MeteoSwiss)." "The 'Open Data' of MeteoSwiss are published
//   accordingly under the Creative Commons Licence CC BY 4.0." https://opendatadocs.meteoswiss.ch/general/terms-of-use (read 2026-12-26)
//
// node scripts/build.mjs            fetch into archive/, then build data/
// node scripts/build.mjs --offline  build data/ from archive/ as it is
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const BASE = "https://data.geo.admin.ch/ch.meteoschweiz.ogd-nbcn";
const fail = (m) => { throw new Error(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every station, with the plain English place name used on the page.
const PLACES = {
  ALT: "Altdorf", ANT: "Andermatt", BAS: "Basel", BER: "Bern", CDF: "La Chaux-de-Fonds", CHD: "Château-d'Oex", CHM: "Chaumont",
  DAV: "Davos", ELM: "Elm", ENG: "Engelberg", GRC: "Grächen", GRH: "Grimsel", GSB: "Great St Bernard", GVE: "Geneva", JUN: "Jungfraujoch",
  LUG: "Lugano", LUZ: "Lucerne", MER: "Meiringen", NEU: "Neuchâtel", OTL: "Locarno", PAY: "Payerne", RAG: "Bad Ragaz", SAE: "Säntis",
  SAM: "Samedan", SBE: "San Bernardino", SIA: "Segl-Maria", SIO: "Sion", SMA: "Zurich", STG: "St. Gallen",
};
// The stations with a mean temperature for every year since 1864: the ones the average is made of.
const LONG = ["ALT", "ANT", "BAS", "BER", "CHM", "DAV", "ENG", "GRC", "GSB", "GVE", "LUG", "NEU", "RAG", "SAE", "SAM", "SBE", "SIA", "SIO", "SMA", "STG"];

// Source code -> our column, the unit the source must state, and the range a value may fall in.
const COLUMNS = [
  ["ths200y0", "mean_temperature_c", "°C", -15, 20],
  ["ths2dyyn", "mean_daily_minimum_temperature_c", "°C", -18, 16],
  ["ths2dyyx", "mean_daily_maximum_temperature_c", "°C", -12, 25],
  ["thl200yn", "lowest_temperature_c", "°C", -45, 5],
  ["thl200yx", "highest_temperature_c", "°C", 0, 45],
  ["ths00ny0", "frost_days", "No", 0, 366],
  ["ths00xy0", "ice_days", "No", 0, 366],
  ["ths25xy0", "summer_days", "No", 0, 200],
  ["ths30xy0", "hot_days", "No", 0, 150],
  ["ths35xy0", "very_hot_days", "No", 0, 60],
  ["ths20ny0", "tropical_nights", "No", 0, 150],
  ["rhs150y0", "precipitation_mm", "mm", 150, 6000],
  ["rhs001y0", "wet_days", "No", 20, 330],
  ["rhs001yx", "longest_wet_spell_days", "No", 1, 80],
  ["rhsdryyx", "longest_dry_spell_days", "No", 1, 200],
  ["shs000y0", "sunshine_hours", "min", 500, 3500],
  ["ghs000y0", "global_radiation_w_per_m2", "W/m²", 70, 300],
  ["phsstay0", "station_pressure_hpa", "hPa", 600, 1010],
  ["pva2hsy0", "vapour_pressure_hpa", "hPa", 0.5, 20],
  ["fhs010y0", "wind_speed_m_per_s", "m/s", 0.3, 15],
  ["xhs000y0", "heating_degree_days", "°C", 500, 13000],
  ["xhs00oy0", "cooling_degree_days", "°C", 0, 1500],
];
// In the source and left out on purpose: comparisons with the 1991-2020 average, which anyone can work out,
// and a second version of the heating index.
const LEFT_OUT = ["th9120yv", "th91dnyv", "th91dxyv", "pv9120yv", "ph9120yv", "fh9120yv", "rh9120yv", "gh9120yv", "sh9120yv", "xhs012y0"];

const stationFile = (code) => `ogd-nbcn_${code.toLowerCase()}_y.csv`;
const SOURCES = [
  ["ogd-nbcn_meta_stations.csv", `${BASE}/ogd-nbcn_meta_stations.csv`],
  ["ogd-nbcn_meta_parameters.csv", `${BASE}/ogd-nbcn_meta_parameters.csv`],
  ...Object.keys(PLACES).map((c) => [stationFile(c), `${BASE}/${c.toLowerCase()}/${stationFile(c)}`]),
];

async function get(url) {
  for (let i = 0; ; i++) {
    let why;
    try {
      const res = await fetch(url, { headers: { "user-agent": "DataHub (datahub.io)" }, signal: AbortSignal.timeout(30000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      why = `HTTP ${res.status}`;
      if (res.status < 500 && res.status !== 429) fail(`${url}: ${why}`);
    } catch (e) { if (/HTTP 4/.test(e.message)) throw e; why ??= e.message; }
    if (i >= 4) fail(`${url}: ${why}`);
    await sleep(2000 * 2 ** i + Math.random() * 1000);
  }
}

if (!process.argv.includes("--offline")) {
  const got = [];
  for (const [name, url] of SOURCES) { got.push([name, await get(url)]); await sleep(300); }
  mkdirSync("archive", { recursive: true });
  for (const [name, buf] of got) writeFileSync(`archive/${name}`, buf);
}

/** The source's CSV: semicolons, Windows-1252, quotes only around whole fields. */
function read(name, required) {
  const text = new TextDecoder("windows-1252").decode(readFileSync(`archive/${name}`));
  const [head, ...lines] = text.split(/\r?\n/).filter(Boolean).map((line) => {
    const cells = [...line.matchAll(/(?:^|;)(?:"((?:[^"]|"")*)"|([^;"]*))(?=;|$)/g)].map((m) => (m[1]?.replaceAll('""', '"') ?? m[2]).trim());
    return cells;
  });
  for (const c of required) if (!head?.includes(c)) fail(`${name}: no column ${c}`);
  return lines.map((cells, i) => {
    if (cells.length !== head.length) fail(`${name}, row ${i + 2}: ${cells.length} cells, expected ${head.length}`);
    return Object.fromEntries(head.map((h, j) => [h, cells[j]]));
  });
}
const number = (raw, where, min, max) => {
  if (!/^-?\d+(\.\d+)?$/.test(raw)) fail(`${where}: "${raw}" is not a number`);
  const n = Number(raw);
  if (n < min || n > max) fail(`${where}: ${n} is outside the plausible range ${min} to ${max}`);
  return n;
};
const round = (x, d) => Number((Math.abs(x) < 1e-9 ? 0 : x).toFixed(d));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const csvCell = (v) => (v === null || v === undefined ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v));
const write = (path, head, rows) => writeFileSync(path, [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n");

// Units: stop if the source changes one.
const units = new Map(read("ogd-nbcn_meta_parameters.csv", ["parameter_shortname", "parameter_unit"]).map((p) => [p.parameter_shortname, p.parameter_unit]));
for (const [code, , unit] of COLUMNS) if (units.get(code) !== unit) fail(`${code}: the source's unit is "${units.get(code)}", expected "${unit}"`);

// Stations: exactly the ones we know.
const meta = read("ogd-nbcn_meta_stations.csv", ["station_abbr", "station_name", "station_canton", "station_height_masl", "station_coordinates_wgs84_lat", "station_coordinates_wgs84_lon"])
  .sort((a, b) => (a.station_abbr < b.station_abbr ? -1 : 1));
if (meta.map((s) => s.station_abbr).join() !== Object.keys(PLACES).sort().join()) fail(`the station list changed: ${meta.map((s) => s.station_abbr).join()}`);

const all = [];
for (const s of meta) {
  const code = s.station_abbr, name = stationFile(code);
  const rows = read(name, ["station_abbr", "reference_timestamp", ...COLUMNS.map((c) => c[0])]);
  const known = new Set(["station_abbr", "reference_timestamp", ...COLUMNS.map((c) => c[0]), ...LEFT_OUT]);
  for (const h of Object.keys(rows[0])) if (!known.has(h)) fail(`${name}: a column we don't know, ${h}`);
  let before = 0;
  for (const r of rows) {
    const m = /^01\.01\.(\d{4}) 00:00$/.exec(r.reference_timestamp) ?? fail(`${name}: odd date ${r.reference_timestamp}`);
    const year = Number(m[1]);
    if (r.station_abbr !== code) fail(`${name}: holds station ${r.station_abbr}`);
    if (year <= before) fail(`${name}: ${year} comes after ${before}`);
    before = year;
    const v = {};
    for (const [src, col, , min, max] of COLUMNS) {
      if (r[src] === "") { v[col] = null; continue; }
      // Sunshine comes in minutes.
      v[col] = src === "shs000y0" ? round(number(r[src], `${code} ${year} ${src}`, min * 60, max * 60) / 60, 1) : number(r[src], `${code} ${year} ${src}`, min, max);
    }
    all.push({ code, place: PLACES[code], year, ...v });
  }
}
const at = new Map(all.map((r) => [`${r.code} ${r.year}`, r]));
const temp = (code, year) => at.get(`${code} ${year}`)?.mean_temperature_c ?? null;

// The source starts a row for the running year, with a few part-year counts. Publish a year once all the long stations have their yearly mean.
let last = Math.max(...all.map((r) => r.year));
while (last > 1864 && !LONG.every((c) => temp(c, last) !== null)) last--;
const now = new Date();
if (last < now.getUTCFullYear() - (now.getUTCMonth() >= 3 ? 1 : 2)) fail(`the last complete year is ${last}: a long-running station has stopped, or the source is late`);

const names = COLUMNS.map((c) => c[1]);
const yearly = all.filter((r) => r.year <= last && names.some((n) => r[n] !== null));
mkdirSync("data", { recursive: true });
write("data/stations-yearly.csv", ["station_code", "place", "year", ...names], yearly.map((r) => [r.code, r.place, r.year, ...names.map((n) => r[n])]));

const firstYear = (code, col) => yearly.find((r) => r.code === code && r[col] !== null)?.year ?? null;
write("data/stations.csv",
  ["station_code", "place", "station_name", "canton", "elevation_m", "latitude", "longitude", "temperature_since", "precipitation_since", "sunshine_since", "in_average"],
  meta.map((s) => [s.station_abbr, PLACES[s.station_abbr], s.station_name, s.station_canton,
    number(s.station_height_masl, s.station_abbr, 190, 4700), number(s.station_coordinates_wgs84_lat, s.station_abbr, 45.8, 47.9), number(s.station_coordinates_wgs84_lon, s.station_abbr, 5.9, 10.6),
    firstYear(s.station_abbr, "mean_temperature_c"), firstYear(s.station_abbr, "precipitation_mm"), firstYear(s.station_abbr, "sunshine_hours"), LONG.includes(s.station_abbr)]));

// The average of the 20 long stations, against 1871-1900.
const avg = new Map();
for (let y = 1864; y <= last; y++) avg.set(y, mean(LONG.map((c) => temp(c, y) ?? fail(`${c}: no mean temperature for ${y}`))));
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const base = mean(span(1871, 1900).map((y) => avg.get(y)));
write("data/average-temperature.csv", ["year", "mean_temperature_c", "difference_from_1871_1900_c", "ten_year_average_difference_c"],
  span(1864, last).map((y) => {
    const d = avg.get(y) - base;
    if (d < -3 || d > 7) fail(`${y}: the average is ${d} °C from 1871-1900, which is not plausible`);
    return [y, round(avg.get(y), 2), round(d, 2), y >= 1873 ? round(mean(span(y - 9, y).map((x) => avg.get(x))) - base, 2) : null];
  }));

// Then and now: average days a year in 1961-1970 and in the last ten years, for stations with every year of both.
const COUNTS = ["summer_days", "hot_days", "frost_days", "ice_days"];
const change = [];
for (const s of meta) {
  const over = (col, a, b) => { const xs = span(a, b).map((y) => at.get(`${s.station_abbr} ${y}`)?.[col] ?? null); return xs.includes(null) ? null : round(mean(xs), 1); };
  const cells = COUNTS.flatMap((c) => [over(c, 1961, 1970), over(c, last - 9, last)]);
  if (!cells.includes(null)) change.push([s.station_abbr, PLACES[s.station_abbr], Number(s.station_height_masl), `${last - 9}-${last}`, ...cells]);
}
write("data/days-then-and-now.csv", ["station_code", "place", "elevation_m", "latest_period", ...COUNTS.flatMap((c) => [`${c}_1961_1970`, `${c}_latest`])], change);
console.log(`to ${last}: ${yearly.length} station-years, ${meta.length} stations, ${change.length} in then-and-now`);
