import { useState } from 'react'
import {
  getEsperanzaVidaPais,
  getPoblacionPais,
  getNatalidadPais,
  getPibPais,
  getMortalidadMaternaPais,
  getObesidadPais,
  getCO2Pais,
  getRenovablesPais,
  getDesempleoPais,
} from '../services/getApi'
import { parseCSVLine } from '../utils/csv'

function findValueColumn(headers, preferredKeywords) {
  const loweredHeaders = headers.map((h) => h.toLowerCase())
  const keywords = Array.isArray(preferredKeywords) ? preferredKeywords : [preferredKeywords]

  for (const keyword of keywords) {
    const idx = loweredHeaders.findIndex((h) => h.includes(keyword.toLowerCase()))
    if (idx !== -1) return idx
  }

  return -1
}

function parsearCSV(csv, countryName, valueKeywords, transform = v => v) {
  const lines = csv.split('\n').filter(l => l.trim() !== '')
  const headers = parseCSVLine(lines[0])
  const yearIdx = headers.findIndex(h => h.toLowerCase().includes('year'))
  const entityIdx = headers.findIndex(h => h.toLowerCase().includes('entity'))
  const valueIdx = findValueColumn(headers, valueKeywords)

  if (valueIdx === -1) {
    console.warn('Columna no encontrada:', valueKeywords, headers)
    return []
  }

  return lines
    .slice(1)
    .map(line => parseCSVLine(line))
    .filter(cols => cols[entityIdx] && cols[entityIdx].trim() === countryName)
    .map(cols => ({
      year: parseInt(cols[yearIdx]),
      value: transform(parseFloat(cols[valueIdx]))
    }))
    .filter(d => d.year >= 1950 && !isNaN(d.value))
    .sort((a, b) => a.year - b.year)
}

function parsearNatalidad(csv, countryName) {
  const lines = csv.split('\n').filter(l => l.trim() !== '')
  const headers = parseCSVLine(lines[0])
  const yearIdx = headers.findIndex(h => h.toLowerCase().includes('year'))
  const entityIdx = headers.findIndex(h => h.toLowerCase().includes('entity'))
  const birthIdx = headers.findIndex(h => h.toLowerCase().includes('births'))

  return lines
    .slice(1)
    .map(line => parseCSVLine(line))
    .filter(cols => cols[entityIdx] && cols[entityIdx].trim() === countryName)
    .map(cols => ({
      year: parseInt(cols[yearIdx]),
      value: Math.round(parseFloat(cols[birthIdx]) * 10) / 10
    }))
    .filter(d => d.year >= 1950 && !isNaN(d.value))
    .sort((a, b) => a.year - b.year)
}

async function fetchTodasMetricas(pais) {
  const [esperanza, poblacion, natalidad, pib, mortalidadMaterna, obesidad, co2, renovables, desempleo] =
    await Promise.all([
      getEsperanzaVidaPais(pais.code),
      getPoblacionPais(pais.code),
      getNatalidadPais(pais.code),
      getPibPais(pais.code),
      getMortalidadMaternaPais(pais.code),
      getObesidadPais(pais.code),
      getCO2Pais(pais.code),
      getRenovablesPais(pais.code),
      getDesempleoPais(pais.code),
    ])

  return {
    ...pais,
    esperanza: parsearCSV(esperanza, pais.name, 'life expectancy', v => Math.round(v * 10) / 10),
    poblacion: parsearCSV(poblacion, pais.name, 'population', v => Math.round(v / 1000000 * 100) / 100),
    natalidad: parsearNatalidad(natalidad, pais.name),
    pib: parsearCSV(pib, pais.name, 'gdp per capita', v => Math.round(v)),
    mortalidadMaterna: parsearCSV(mortalidadMaterna, pais.name, 'maternal', v => Math.round(v * 10) / 10),
    obesidad: parsearCSV(obesidad, pais.name, ['obesity', 'obese', 'obesity among adults'], v => Math.round(v * 10) / 10),
    co2: parsearCSV(co2, pais.name, ['emissions', 'co2 emissions'], v => Math.round(v * 100) / 100),
    renovables: parsearCSV(renovables, pais.name, ['renewables', 'renewable electricity'], v => Math.round(v * 10) / 10),
    desempleo: parsearCSV(desempleo, pais.name, ['unemployment', 'unemployment rate'], v => Math.round(v * 10) / 10),
  }
}

export function useComparador() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const addPais = async (pais) => {
    if (datasets.find(d => d.code === pais.code)) return
    setLoading(true)
    try {
      const data = await fetchTodasMetricas(pais)
      setDatasets(prev => [...prev, data])
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }

  const removePais = (code) => {
    setDatasets(prev => prev.filter(d => d.code !== code))
  }

  return { datasets, loading, error, addPais, removePais }
}