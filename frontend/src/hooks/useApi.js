import { useState, useEffect } from 'react'
import {
  getPoblacionEspana,
  getEsperanzaVida,
  getNatalidadMortalidad,
  getMortalidadMaternaEspana,
  getObesidadEspana,
  getDiabetesEspana,
  getPobrezaEspana,
  getDesempleoEspana,
  getCO2Espana,
  getRenovablesEspana,
  getAlfabetizacionEspana,
  getEscolarizacionEspana,
} from '../services/getApi'
import { parseCSVLine } from '../utils/csv'

function findValueColumn(headers, preferredKeywords) {
  const loweredHeaders = headers.map(h => h.toLowerCase())

  for (const keyword of preferredKeywords) {
    const idx = loweredHeaders.findIndex(h => h.includes(keyword))
    if (idx !== -1) return idx
  }

  return -1
}

function parsearCSVEspana(csv, valueKeywords, transform = v => v) {
  const lines = csv.split('\n').filter(l => l.trim() !== '')
  const headers = parseCSVLine(lines[0])
  const yearIdx = headers.findIndex(h => h.toLowerCase().includes('year'))
  const entityIdx = headers.findIndex(h => h.toLowerCase().includes('entity'))
  const valueIdx = findValueColumn(headers, Array.isArray(valueKeywords) ? valueKeywords : [valueKeywords])

  if (valueIdx === -1) {
    console.warn('Columna no encontrada:', valueKeywords, headers)
    return []
  }

  return lines
    .slice(1)
    .map(line => parseCSVLine(line))
    .filter(cols => cols[entityIdx] && cols[entityIdx].trim() === 'Spain')
    .map(cols => ({
      year: parseInt(cols[yearIdx]),
      value: transform(parseFloat(cols[valueIdx]))
    }))
    .filter(d => d.year >= 1950 && !isNaN(d.value))
    .sort((a, b) => a.year - b.year)
}

function crearHook(fetchFn, valueKeyword, transform = v => v) {
  return function () {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
      fetchFn()
        .then(csv => setData(parsearCSVEspana(csv, valueKeyword, transform)))
        .catch(err => setError(err))
        .finally(() => setLoading(false))
    }, [])

    return { data, loading, error }
  }
}

export const usePoblacionEspana = crearHook(
  getPoblacionEspana, ['population', 'population (historical)'], v => Math.round(v / 1000000 * 100) / 100
)

export const useEsperanzaVida = crearHook(
  getEsperanzaVida, ['life expectancy', 'life expectancy at birth'], v => Math.round(v * 10) / 10
)

export const useMortalidadMaterna = crearHook(
  getMortalidadMaternaEspana, ['maternal', 'maternal mortality'], v => Math.round(v * 10) / 10
)

export const useObesidad = crearHook(
  getObesidadEspana, ['obesity', 'obese', 'obesity among adults'], v => Math.round(v * 10) / 10
)

export const useDiabetes = crearHook(
  getDiabetesEspana, ['diabetes', 'diabetes prevalence', 'prevalence of diabetes'], v => Math.round(v * 10) / 10
)

export const usePobreza = crearHook(
  getPobrezaEspana, ['poverty', 'extreme poverty'], v => Math.round(v * 10) / 10
)

export const useDesempleo = crearHook(
  getDesempleoEspana, ['unemployment', 'unemployment rate'], v => Math.round(v * 10) / 10
)

export const useCO2 = crearHook(
  getCO2Espana, ['emissions', 'co2 emissions'], v => Math.round(v * 100) / 100
)

export const useRenovables = crearHook(
  getRenovablesEspana, ['renewables', 'renewable electricity'], v => Math.round(v * 10) / 10
)

export const useAlfabetizacion = crearHook(
  getAlfabetizacionEspana, ['literacy', 'literacy rate'], v => Math.round(v * 10) / 10
)

export const useEscolarizacion = crearHook(
  getEscolarizacionEspana, ['schooling', 'years of schooling'], v => Math.round(v * 10) / 10
)

export function useNatalidadMortalidad() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getNatalidadMortalidad()
      .then(csv => {
        const lines = csv.split('\n').filter(l => l.trim() !== '')
        const headers = parseCSVLine(lines[0])
        const yearIdx = headers.findIndex(h => h.toLowerCase().includes('year'))
        const entityIdx = headers.findIndex(h => h.toLowerCase().includes('entity'))
        const birthIdx = headers.findIndex(h => h.toLowerCase().includes('births'))
        const deathIdx = headers.findIndex(h => h.toLowerCase().includes('deaths'))

        const parsed = lines
          .slice(1)
          .map(line => parseCSVLine(line))
          .filter(cols => cols[entityIdx] && cols[entityIdx].trim() === 'Spain')
          .map(cols => ({
            year: parseInt(cols[yearIdx]),
            natalidad: Math.round(parseFloat(cols[birthIdx]) * 10) / 10,
            mortalidad: Math.round(parseFloat(cols[deathIdx]) * 10) / 10,
          }))
          .filter(d => d.year >= 1950 && !isNaN(d.natalidad) && !isNaN(d.mortalidad))
          .sort((a, b) => a.year - b.year)

        setData(parsed)
      })
      .catch(err => setError(err))
      .finally(() => setLoading(false))
  }, [])

  return { data, loading, error }
}