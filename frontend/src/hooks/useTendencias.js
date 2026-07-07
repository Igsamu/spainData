import { useState, useEffect } from "react";
import {
  getEsperanzaVidaMundo,
  getMortalidadMundo,
  getNatalidadMundo,
  getPibMundo,
  getMortalidadMaternaMundo,
  getObesidadMundo,
  getPobrezaMundo,
  getDesempleoMundo,
  getCO2Mundo,
  getRenovablesMundo,
  getAlfabetizacionMundo,
} from "../services/getApi";
import { parseCSVLine } from "../utils/csv";

function findValueColumn(headers, preferredKeywords) {
  const loweredHeaders = headers.map((h) => h.toLowerCase())
  const keywords = Array.isArray(preferredKeywords) ? preferredKeywords : [preferredKeywords]

  for (const keyword of keywords) {
    const idx = loweredHeaders.findIndex((h) => h.includes(keyword.toLowerCase()))
    if (idx !== -1) return idx
  }

  return -1
}

const ISO3_TO_NUMERIC = {
  AFG: "004",
  ALB: "008",
  DZA: "012",
  AND: "020",
  AGO: "024",
  ARG: "032",
  ARM: "051",
  AUS: "036",
  AUT: "040",
  AZE: "031",
  BHS: "044",
  BHR: "048",
  BGD: "050",
  BLR: "112",
  BEL: "056",
  BLZ: "084",
  BEN: "204",
  BTN: "064",
  BOL: "068",
  BIH: "070",
  BWA: "072",
  BRA: "076",
  BRN: "096",
  BGR: "100",
  BFA: "854",
  BDI: "108",
  CPV: "132",
  KHM: "116",
  CMR: "120",
  CAN: "124",
  CAF: "140",
  TCD: "148",
  CHL: "152",
  CHN: "156",
  COL: "170",
  COM: "174",
  COD: "180",
  COG: "178",
  CRI: "188",
  CIV: "384",
  HRV: "191",
  CUB: "192",
  CYP: "196",
  CZE: "203",
  DNK: "208",
  DJI: "262",
  DOM: "214",
  ECU: "218",
  EGY: "818",
  SLV: "222",
  GNQ: "226",
  ERI: "232",
  EST: "233",
  SWZ: "748",
  ETH: "231",
  FJI: "242",
  FIN: "246",
  FRA: "250",
  GAB: "266",
  GMB: "270",
  GEO: "268",
  DEU: "276",
  GHA: "288",
  GRC: "300",
  GTM: "320",
  GIN: "324",
  GNB: "624",
  GUY: "328",
  HTI: "332",
  HND: "340",
  HUN: "348",
  ISL: "352",
  IND: "356",
  IDN: "360",
  IRN: "364",
  IRQ: "368",
  IRL: "372",
  ISR: "376",
  ITA: "380",
  JAM: "388",
  JPN: "392",
  JOR: "400",
  KAZ: "398",
  KEN: "404",
  PRK: "408",
  KOR: "410",
  KWT: "414",
  KGZ: "417",
  LAO: "418",
  LVA: "428",
  LBN: "422",
  LSO: "426",
  LBR: "430",
  LBY: "434",
  LTU: "440",
  LUX: "442",
  MDG: "450",
  MWI: "454",
  MYS: "458",
  MDV: "462",
  MLI: "466",
  MLT: "470",
  MRT: "478",
  MUS: "480",
  MEX: "484",
  MDA: "498",
  MNG: "496",
  MNE: "499",
  MAR: "504",
  MOZ: "508",
  MMR: "104",
  NAM: "516",
  NPL: "524",
  NLD: "528",
  NZL: "554",
  NIC: "558",
  NER: "562",
  NGA: "566",
  MKD: "807",
  NOR: "578",
  OMN: "512",
  PAK: "586",
  PAN: "591",
  PNG: "598",
  PRY: "600",
  PER: "604",
  PHL: "608",
  POL: "616",
  PRT: "620",
  QAT: "634",
  ROU: "642",
  RUS: "643",
  RWA: "646",
  SAU: "682",
  SEN: "686",
  SLE: "694",
  SGP: "702",
  SVK: "703",
  SVN: "705",
  SOM: "706",
  ZAF: "710",
  ESP: "724",
  LKA: "144",
  SDN: "729",
  SUR: "740",
  SWE: "752",
  CHE: "756",
  SYR: "760",
  TWN: "158",
  TJK: "762",
  TZA: "834",
  THA: "764",
  TLS: "626",
  TGO: "768",
  TTO: "780",
  TUN: "788",
  TUR: "792",
  TKM: "795",
  UGA: "800",
  UKR: "804",
  ARE: "784",
  GBR: "826",
  USA: "840",
  URY: "858",
  UZB: "860",
  VEN: "862",
  VNM: "704",
  YEM: "887",
  ZMB: "894",
  ZWE: "716",
  SRB: "688",
  PSE: "275",
  SSD: "728",
  MAF: "663",
  BES: "535",
};

function parsearCSVMundo(csv, valueKeywords, transform = (v) => v) {
  const lines = csv.split("\n").filter((l) => l.trim() !== "");
  const headers = parseCSVLine(lines[0]);
  const yearIdx = headers.findIndex((h) => h.toLowerCase().includes("year"));
  const entityIdx = headers.findIndex((h) =>
    h.toLowerCase().includes("entity"),
  );
  const codeIdx = headers.findIndex((h) => h.toLowerCase().includes("code"));
  const valueIdx = findValueColumn(headers, valueKeywords)

  if (valueIdx === -1) {
    console.warn("Columna no encontrada:", valueKeywords, headers);
    return [];
  }

  return lines
    .slice(1)
    .map((line) => parseCSVLine(line))
    .filter(
      (cols) =>
        cols[codeIdx] &&
        cols[codeIdx].length === 3 &&
        ISO3_TO_NUMERIC[cols[codeIdx]],
    )
    .map((cols) => ({
      year: parseInt(cols[yearIdx]),
      entity: cols[entityIdx],
      code: cols[codeIdx],
      numericCode: ISO3_TO_NUMERIC[cols[codeIdx]],
      value: transform(parseFloat(cols[valueIdx])),
    }))
    .filter((d) => !isNaN(d.year) && !isNaN(d.value));
}

function parsearNatalidadMundo(csv) {
  const lines = csv.split("\n").filter((l) => l.trim() !== "");
  const headers = parseCSVLine(lines[0]);
  const yearIdx = headers.findIndex((h) => h.toLowerCase().includes("year"));
  const entityIdx = headers.findIndex((h) =>
    h.toLowerCase().includes("entity"),
  );
  const codeIdx = headers.findIndex((h) => h.toLowerCase().includes("code"));
  const birthIdx = headers.findIndex((h) => h.toLowerCase().includes("births"));

  return lines
    .slice(1)
    .map((line) => parseCSVLine(line))
    .filter(
      (cols) =>
        cols[codeIdx] &&
        cols[codeIdx].length === 3 &&
        ISO3_TO_NUMERIC[cols[codeIdx]],
    )
    .map((cols) => ({
      year: parseInt(cols[yearIdx]),
      entity: cols[entityIdx],
      code: cols[codeIdx],
      numericCode: ISO3_TO_NUMERIC[cols[codeIdx]],
      value: Math.round(parseFloat(cols[birthIdx]) * 10) / 10,
    }))
    .filter((d) => !isNaN(d.year) && !isNaN(d.value));
}

export function useTendenciasMundo(metrica, anyo) {
  const [allData, setAllData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setAllData([]);
      try {
        let csv;
        let parsed;

        if (metrica === "esperanza") {
          csv = await getEsperanzaVidaMundo();
          parsed = parsearCSVMundo(
            csv,
            "life expectancy",
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "mortalidad") {
          csv = await getMortalidadMundo();
          parsed = parsearCSVMundo(
            csv,
            "under-five",
            (v) => Math.round(v * 1000 * 10) / 10,
          );
        } else if (metrica === "natalidad") {
          csv = await getNatalidadMundo();
          parsed = parsearNatalidadMundo(csv);
        } else if (metrica === "pib") {
          csv = await getPibMundo();
          parsed = parsearCSVMundo(csv, "gdp per capita", (v) => Math.round(v));
        } else if (metrica === "mortalidadMaterna") {
          csv = await getMortalidadMaternaMundo();
          parsed = parsearCSVMundo(
            csv,
            "maternal",
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "obesidad") {
          csv = await getObesidadMundo();
          parsed = parsearCSVMundo(
            csv,
            ["obesity", "obese", "obesity among adults"],
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "pobreza") {
          csv = await getPobrezaMundo();
          parsed = parsearCSVMundo(
            csv,
            "poverty",
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "desempleo") {
          csv = await getDesempleoMundo();
          parsed = parsearCSVMundo(
            csv,
            "unemployment",
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "co2") {
          csv = await getCO2Mundo();
          parsed = parsearCSVMundo(
            csv,
            "emissions",
            (v) => Math.round(v * 100) / 100,
          );
        } else if (metrica === "renovables") {
          csv = await getRenovablesMundo();
          parsed = parsearCSVMundo(
            csv,
            "renewables",
            (v) => Math.round(v * 10) / 10,
          );
        } else if (metrica === "alfabetizacion") {
          csv = await getAlfabetizacionMundo();
          parsed = parsearCSVMundo(
            csv,
            "literacy",
            (v) => Math.round(v * 10) / 10,
          );
        }

        setAllData(parsed);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [metrica]);

  const datosPorAnyo = allData.filter((d) => d.year === anyo);
  const mediaAnual = Object.entries(
    allData.reduce((acc, d) => {
      if (!acc[d.year]) acc[d.year] = { sum: 0, count: 0 };
      acc[d.year].sum += d.value;
      acc[d.year].count++;
      return acc;
    }, {}),
  )
    .map(([year, { sum, count }]) => ({
      year: parseInt(year),
      value: Math.round((sum / count) * 10) / 10,
    }))
    .filter((d) => d.year >= 1950)
    .sort((a, b) => a.year - b.year);

  const anyosDisponibles = [...new Set(allData.map((d) => d.year))]
    .filter((y) => y >= 1950)
    .sort((a, b) => b - a); // de más reciente a más antiguo

  return { data: datosPorAnyo, mediaAnual, loading, error, anyosDisponibles };
}
