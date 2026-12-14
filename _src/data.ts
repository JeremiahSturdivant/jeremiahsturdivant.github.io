import {csvParse} from 'd3'
import texasCsv from '../assets/data/texas-child-poverty.csv'
import surgeryCsv from '../assets/data/cosmetic-surgery.csv'

// Chart inputs and reader downloads share one source. Rates are stored in percent.
const records = csvParse(texasCsv, row => ({
  year: +row.year, region: row.location, rate: +row.child_poverty_percent
}))
export const years = [...new Set(records.map(d => d.year))]
export const regions = [...new Set(records.map(d => d.region))]
export const counties = regions.filter(name => name !== 'Texas')
export const rates = new Map(regions.map(region =>
  [region, records.filter(row => row.region === region)]))
export const rate = (region:string, year:number) =>
  rates.get(region)!.find(row => row.year === year)!.rate

// Keep the published changes and totals. Rounding makes sums of subgroups unreliable.
export const surgery = csvParse(surgeryCsv, row => ({
  age: row.age, procedure: row.procedure, before: +row.count_2024, after: +row.count_2025,
  change: +row.reported_change_percent
}))
export const ages = [...new Set(surgery.map(d => d.age))]
export const procedures = [...new Set(surgery.map(d => d.procedure))].reverse()
