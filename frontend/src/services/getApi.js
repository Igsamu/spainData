import axios from 'axios'

const BASE = (import.meta.env.VITE_API_BASE_URL || '/owid/grapher').replace(/\/$/, '')

async function requestCsv(path, params = {}) {
  const response = await axios.get(`${BASE}${path}`, {
    params,
    timeout: 20000,
  })
  return response.data
}

export const getPoblacionEspana = () => requestCsv('/population.csv', { tab: 'chart', country: 'ESP' })
export const getEsperanzaVida = () => requestCsv('/life-expectancy.csv', { tab: 'chart', country: 'ESP' })
export const getNatalidadMortalidad = () => requestCsv('/birth-rate-vs-death-rate.csv', { tab: 'chart', country: 'ESP' })
export const getMortalidadMaternaEspana = () => requestCsv('/maternal-mortality.csv', { tab: 'chart', country: 'ESP' })
export const getObesidadEspana = () => requestCsv('/share-of-adults-defined-as-obese.csv', { tab: 'chart', country: 'ESP' })
export const getDiabetesEspana = () => requestCsv('/diabetes-prevalence.csv', { tab: 'chart', country: 'ESP' })
export const getPobrezaEspana = () => requestCsv('/share-of-population-in-extreme-poverty.csv', { tab: 'chart', country: 'ESP' })
export const getDesempleoEspana = () => requestCsv('/unemployment-rate.csv', { tab: 'chart', country: 'ESP' })
export const getCO2Espana = () => requestCsv('/co-emissions-per-capita.csv', { tab: 'chart', country: 'ESP' })
export const getRenovablesEspana = () => requestCsv('/share-electricity-renewables.csv', { tab: 'chart', country: 'ESP' })
export const getAlfabetizacionEspana = () => requestCsv('/literacy-rate-adults.csv', { tab: 'chart', country: 'ESP' })
export const getEscolarizacionEspana = () => requestCsv('/mean-years-of-schooling-long-run.csv', { tab: 'chart', country: 'ESP' })

export const getEsperanzaVidaPais = (countryCode) => requestCsv('/life-expectancy.csv', { tab: 'chart', country: countryCode })
export const getPoblacionPais = (countryCode) => requestCsv('/population.csv', { tab: 'chart', country: countryCode })
export const getNatalidadPais = (countryCode) => requestCsv('/birth-rate-vs-death-rate.csv', { tab: 'chart', country: countryCode })
export const getPibPais = (countryCode) => requestCsv('/gdp-per-capita-worldbank.csv', { tab: 'chart', country: countryCode })
export const getMortalidadMaternaPais = (countryCode) => requestCsv('/maternal-mortality.csv', { tab: 'chart', country: countryCode })
export const getObesidadPais = (countryCode) => requestCsv('/share-of-adults-defined-as-obese.csv', { tab: 'chart', country: countryCode })
export const getCO2Pais = (countryCode) => requestCsv('/co-emissions-per-capita.csv', { tab: 'chart', country: countryCode })
export const getRenovablesPais = (countryCode) => requestCsv('/share-electricity-renewables.csv', { tab: 'chart', country: countryCode })
export const getDesempleoPais = (countryCode) => requestCsv('/unemployment-rate.csv', { tab: 'chart', country: countryCode })

export const getEsperanzaVidaMundo = () => requestCsv('/life-expectancy.csv', { tab: 'chart' })
export const getMortalidadMundo = () => requestCsv('/child-mortality.csv', { tab: 'chart' })
export const getNatalidadMundo = () => requestCsv('/birth-rate-vs-death-rate.csv', { tab: 'chart' })
export const getPibMundo = () => requestCsv('/gdp-per-capita-worldbank.csv', { tab: 'chart' })
export const getMortalidadMaternaMundo = () => requestCsv('/maternal-mortality.csv', { tab: 'chart' })
export const getObesidadMundo = () => requestCsv('/share-of-adults-defined-as-obese.csv', { tab: 'chart' })
export const getPobrezaMundo = () => requestCsv('/share-of-population-in-extreme-poverty.csv', { tab: 'chart' })
export const getDesempleoMundo = () => requestCsv('/unemployment-rate.csv', { tab: 'chart' })
export const getCO2Mundo = () => requestCsv('/co-emissions-per-capita.csv', { tab: 'chart' })
export const getRenovablesMundo = () => requestCsv('/share-electricity-renewables.csv', { tab: 'chart' })
export const getAlfabetizacionMundo = () => requestCsv('/literacy-rate-adults.csv', { tab: 'chart' })
export const getDemocraciaMundo = () => requestCsv('/electoral-democracy.csv', { tab: 'chart' })