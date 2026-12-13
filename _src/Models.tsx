import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { area, ascending, csvFormatRows, descending, line, max, min, rollup, scaleLinear } from 'd3'
import { ArrowDownWideNarrow, ArrowUpNarrowWide, ChartLine, ChevronDown, Download, Grid2X2, RotateCcw } from 'lucide-react'

const fmt = new Intl.NumberFormat('en-US').format
type ModelProps = {
  figure: 'districts' | 'backlog'
  onReset: () => void
  csv: (string | number)[][]
  method: string
  finding: string
  children: ReactNode
}

function Model({ figure, onReset, csv, method, finding, children }: ModelProps) {
  const election = figure === 'districts'
  const title = election ? 'Hypothetical election' : 'Hypothetical backlog'
  const Icon = election ? Grid2X2 : ChartLine
  // These short exports contain only model-generated values and fixed headers.
  const file = csvFormatRows(csv.map(row => row.map(String))) + '\n'
  return <div className="rm" role="group" aria-label={title} data-figure={figure}>
    <div className="rm-tools">
      <span className="rm-title"><Icon size={17} aria-hidden="true" />{title}</span>
      <button type="button" onClick={onReset}><RotateCcw size={14} aria-hidden="true" />Reset</button>
    </div>
    <div className="rm-body">
      {children}
      <div className="rm-finding" role="status" aria-atomic="true">{finding}</div>
    </div>
    <div className="rm-tools rm-bottom">
      <details>
        <summary><ChevronDown size={15} aria-hidden="true" />How it works</summary>
        <div>{method}</div>
      </details>
      <a download={figure + '-hypothetical.csv'} href={'data:text/csv;charset=utf-8,' + encodeURIComponent(file)}
        aria-label={'Download CSV for ' + title.toLowerCase()}>
        <Download size={15} aria-hidden="true" />Download CSV
      </a>
    </div>
  </div>
}

export const plans = {
  Rows:    '11111' + '22222' + '33333' + '44444' + '55555',
  Columns: '12345' + '12345' + '12345' + '12345' + '12345',
  Blocks:  '11222' + '11122' + '33333' + '44455' + '44555',
}
export type Plan = keyof typeof plans
const names = Object.keys(plans) as Plan[]
export const electorate = [...['AAABB', 'AABAB', 'ABBAA', 'ABABA', 'ABBBB'].join('')]

export function tally(votes: string[], plan: Plan) {
  const counts = rollup(votes.map((party, i) => ({ party, id: plans[plan][i] })),
    group => group.filter(voter => voter.party === 'A').length, voter => voter.id)
  return { counts, won: [...counts.values()].filter(n => n >= 3).length }
}

function Split({ title, a, total }: {title: string, a: number, total: number}) {
  const unit = total === 100 ? '%' : ''
  return <div>
    <div className="rm-label">
      <b data-party="A">A {a}{unit}</b>
      <span>{title}</span>
      <b data-party="B">B {total - a}{unit}</b>
    </div>
    <div className="rm-bar" aria-hidden="true"><span style={{ width: a / total * 100 + '%' }} /></div>
  </div>
}

export function Districts() {
  const [votes, setVotes] = useState(electorate)
  const [plan, setPlan] = useState<Plan>('Rows')
  const [active, setActive] = useState(0)
  const board = useRef<HTMLDivElement>(null)
  const ids = plans[plan]
  const support = votes.filter(vote => vote === 'A').length
  const results = names.map(name => tally(votes, name))
  const { counts, won } = results[names.indexOf(plan)]
  const [rows, columns, blocks] = results.map(({ won }) => won + (won === 1 ? ' seat' : ' seats'))
  const reset = () => { setPlan('Rows'); setVotes(electorate); setActive(0) }

  function move(event: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = i % 5 === 0 ? i : i - 1; break
      case 'ArrowRight': next = i % 5 === 4 ? i : i + 1; break
      case 'ArrowUp': next = i < 5 ? i : i - 5; break
      case 'ArrowDown': next = i >= 20 ? i : i + 5; break
      case 'Home': next = 0; break
      case 'End': next = 24; break
      default: return
    }
    event.preventDefault()
    setActive(next)
    board.current?.querySelectorAll('button')[next].focus()
  }

  return <Model figure="districts" onReset={reset}
    finding={`With ${support} of 25 votes, Party A wins ${rows} under rows, ${columns} under columns and ${blocks} under blocks.`}
    method="Each square represents one voter. Each numbered district elects one representative, so three of its five votes decide the seat. The plans change which neighbors vote together. The CSV lists every voter’s current choice and district under all three plans."
    csv={[
      ['row', 'column', 'party', ...names.map(name => 'district_' + name.toLowerCase())],
      ...votes.map((party, i) => [Math.floor(i / 5) + 1, i % 5 + 1, party, ...names.map(name => plans[name][i])])
    ]}>
    <div className="rm-choice" role="group" aria-label="District plan">
      {names.map(name => <button type="button" key={name} data-plan={name}
        aria-pressed={name === plan} onClick={() => setPlan(name)}>{name}</button>)}
    </div>
    <div className="rm-hint">Switch plans to redraw the districts. Select any voter to change their party.</div>
    <div className="rm-map">
      <div className="rm-board" ref={board} role="group"
        aria-label="25 voters. Move with the arrow keys and press Space to change a vote.">
        {votes.map((party, i) => {
          const id = ids[i]
          const row = Math.floor(i / 5), col = i % 5
          const borders = [ids[i-5] !== id, col === 4 || ids[i+1] !== id, ids[i+5] !== id, !col || ids[i-1] !== id]
          return <button key={i} type="button" data-party={party} data-district={id}
            style={{ borderColor: borders.map(edge => edge ? 'var(--ink)' : 'transparent').join(' ') }}
            tabIndex={active === i ? 0 : -1}
            aria-label={`${id}${party}, row ${row + 1}, column ${col + 1}. District ${id}, party ${party}. Switch party`}
            onKeyDown={event => move(event, i)}
            onClick={() => {
              setActive(i)
              setVotes(votes.map((value, k) => k === i ? (value === 'A' ? 'B' : 'A') : value))
            }}>
            {ids.indexOf(id) === i && <small aria-hidden="true">{id}</small>}
            {party}
          </button>
        })}
      </div>
      <div className="rm-results">
        <Split title="Vote share" a={support * 4} total={100} />
        <Split title="Seats" a={won} total={5} />
        <div>
          <div className="rm-label"><span>District</span><span>Winner</span></div>
          {[...counts].map(([id, n]) => {
            const winner = n >= 3 ? 'A' : 'B'
            return <div key={id} className="rm-count">
              <span>{id}</span>
              <span className="rm-dots" aria-hidden="true">
                {[0, 1, 2, 3, 4].map(k => <i key={k} data-party={k < n ? 'A' : 'B'} />)}
              </span>
              <b data-party={winner}>{winner} {Math.max(n, 5 - n)}–{Math.min(n, 5 - n)}</b>
            </div>
          })}
        </div>
      </div>
    </div>
  </Model>
}

const weeks = 12
const initial = { start: 1200, arrivals: 900, capacity: 800 }
const controls = [
  ['start', 'Starting backlog', 5000, 100],
  ['arrivals', 'New each week', 2000, 50],
  ['capacity', 'Weekly capacity', 2500, 50],
] as const
type Week = { week: number, arrivals: number, capacity: number, processed: number, pending: number }

function project({ start, arrivals, capacity }: typeof initial): Week[] {
  const rows = [{ week: 0, arrivals: 0, capacity: 0, processed: 0, pending: start }]
  for (let week = 1; week <= weeks; week++) {
    const queue = rows[week - 1].pending + arrivals
    const processed = Math.min(queue, capacity)
    rows.push({ week, arrivals, capacity, processed, pending: queue - processed })
  }
  return rows
}

function describe({ start, arrivals, capacity }: typeof initial, end: number) {
  const net = arrivals - capacity
  const target = fmt(Math.ceil(start / weeks) + arrivals)
  if (net > 0) return `The queue grows by ${fmt(net)} each week, reaching ${fmt(end)} after 12 weeks. Clearing it by then takes capacity for ${target} applications a week.`
  if (start === 0) return 'The office can process all applications in the week they arrive. No backlog develops.'
  if (net === 0) return `The office keeps up with new applications, but ${fmt(start)} remain pending. Clearing the queue in 12 weeks takes capacity for ${target} each week.`
  const clear = Math.ceil(start / -net)
  if (end === 0) return `The backlog clears in week ${clear}. After that, the office can process all new applications as they arrive.`
  return `The queue shrinks by ${fmt(-net)} each week. With ${fmt(end)} pending after 12 weeks, it would take until week ${clear} to clear the backlog.`
}

function Projection({ rows, week, select }: {rows: Week[], week: number, select: (n: number) => void}) {
  const id = useId()
  const [width, setWidth] = useState(580)
  const plot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = plot.current
    if (!el) return
    const resize = () => setWidth(Math.max(160, Math.round(el.getBoundingClientRect().width)))
    resize()
    if (!window.ResizeObserver) return
    const watcher = new ResizeObserver(resize)
    watcher.observe(el)
    return () => watcher.disconnect()
  }, [])
  const pending = rows[week].pending
  const height = width < 400 ? 174 : 196
  const left = 49, right = width - 13, top = 12, bottom = height - 28
  const x = scaleLinear([0, weeks], [left, right])
  const peak = Math.max(100, max(rows, row => row.pending) ?? 0)
  const y = scaleLinear([0, peak], [bottom, top]).nice(4)
  const path = line<Week>().x(d => x(d.week)).y(d => y(d.pending))
  const fill = area<Week>().x(d => x(d.week)).y0(bottom).y1(d => y(d.pending))

  return <>
    <div className="rm-readout">
      <span>Pending applications</span>
      <span>Week {week} <b>{fmt(pending)}</b></span>
    </div>
    <div className="rm-plot" ref={plot}>
      <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity=".27" />
            <stop offset="100%" stopColor="currentColor" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {y.ticks(4).map(t => <g key={t}>
          <path stroke="var(--line)" d={`M${left} ${y(t)} H${right}`} />
          <text x={left - 8} y={y(t) + 4} textAnchor="end">{fmt(t)}</text>
        </g>)}
        {[0, 3, 6, 9, 12].map(t => <text key={t} x={x(t)} y={height - 6}
          textAnchor="middle">{t === 0 ? 'Wk 0' : t}</text>)}
        <path d={fill(rows) ?? ''} fill={`url(#${id})`} />
        <path d={path(rows) ?? ''} stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
        {rows.map(d => <circle key={d.week} fill="currentColor" cx={x(d.week)} cy={y(d.pending)} r="2.8" />)}
        <path d={`M${x(week)} ${top}V${bottom}`} stroke="var(--alt)" strokeDasharray="3 4" />
        <circle cx={x(week)} cy={y(pending)} r="11" fill="var(--alt)" fillOpacity=".22" />
        <circle cx={x(week)} cy={y(pending)} r="5" fill="var(--alt)" stroke="var(--ink)" strokeWidth="1.5" />
      </svg>
      <input type="range" min={0} max={weeks} step={1} value={week}
        style={{ left: left - 8, width: `calc(100% - ${width - right + left - 16}px)` }}
        aria-label="Inspect a week in the projection"
        aria-valuetext={`Week ${week}, ${fmt(pending)} pending applications`}
        onChange={event => select(event.currentTarget.valueAsNumber)} />
    </div>
    <div className="rm-hint">Select a week on the chart to inspect the queue.</div>
  </>
}

export function Backlog() {
  const [values, setValues] = useState(initial)
  const [week, setWeek] = useState(weeks)
  const rows = project(values)
  return <Model figure="backlog" onReset={() => { setValues(initial); setWeek(weeks) }}
    finding={describe(values, rows[weeks].pending)}
    method="Week 0 shows the starting queue. Each week, the office adds new applications and processes as many as capacity allows. Pending cases carry over. Unused capacity expires. The CSV includes the starting queue and all 12 weeks at the current settings."
    csv={[
      ['week', 'new_applications', 'capacity', 'processed', 'pending'],
      ...rows.map(d => [d.week, d.arrivals, d.capacity, d.processed, d.pending])
    ]}>
    <Projection rows={rows} week={week} select={setWeek} />
    <div className="rm-settings">
      {controls.map(([key, label, limit, step]) => <label key={key}>
        <span>{label}</span><b aria-hidden="true">{fmt(values[key])}</b>
        <input aria-label={label} data-setting={key} type="range" min={0} max={limit} step={step}
          style={{ backgroundSize: values[key] / limit * 100 + '% 4px, 100% 4px' }}
          value={values[key]} onChange={event => setValues({ ...values, [key]: event.currentTarget.valueAsNumber })} />
      </label>)}
    </div>
  </Model>
}

type TableProps = { columns: string[], rows: string[][] }
type Bar = { label: string, value: string, n: number, index: number }

// Keep mixed units, malformed numbers and partial columns out of the plot.
// The unmodified table is always available, even when nothing can be plotted.
function measure(rows: string[][], title: string, column: number) {
  if (!column || !title.trim() || !rows.length) return []
  let percent = false, unitless = false
  const data: Bar[] = []
  for (const [index, row] of rows.entries()) {
    const label = row[0]?.trim()
    const value = row[column]?.trim()
    const match = value?.replace(/^−/, '-').match(/^([+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)$/)
    if (!label || !match) return []
    const n = Number(match[1].replace(/,/g, ''))
    if (!Number.isFinite(n)) return []
    if (match[2]) percent = true
    else if (n !== 0) unitless = true
    if (percent && unitless) return []
    data.push({ label, value, n, index })
  }
  const lo = Math.min(0, min(data, row => row.n) ?? 0)
  let hi = Math.max(0, max(data, row => row.n) ?? 0)
  if (!Number.isFinite(hi - lo)) return []
  percent ||= title.includes('%')
  if (percent && !lo && hi <= 100) hi = 100
  const x = scaleLinear([lo, hi === lo ? 1 : hi], [0, 100])
  return [{ title, column, percent, data, x }]
}

type Order = 'Table order' | 'High to low' | 'Low to high'

function OriginalTable({ columns, rows }: TableProps) {
  return <div className="rm-scroll" tabIndex={0} role="region" aria-label="Original data">
    <table>
      <thead><tr>{columns.map((name, i) => <th key={i} scope="col">{name}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>
        {row.map((value, k) => k === 0 ? <th key={k} scope="row">{value}</th> : <td key={k}>{value}</td>)}
      </tr>)}</tbody>
    </table>
  </div>
}

export function TableChart({ columns, rows }: TableProps) {
  const [asTable, setAsTable] = useState(false)
  const [column, setColumn] = useState(1)
  const [order, setOrder] = useState<Order>('Table order')
  const measures = columns[0]?.trim() ? columns.flatMap((name, i) => measure(rows, name, i)) : []
  const selected = measures.find(m => m.column === column) ?? measures[0]
  const original = <OriginalTable columns={columns} rows={rows} />
  if (!selected) return <div className="rm">{original}</div>

  const { title, x, data, percent } = selected
  const heading = title + ' by ' + columns[0]
  const orders: Order[] = ['Table order']
  if (data.some(({ n }, i) => i && n > data[i - 1].n)) orders.push('High to low')
  if (data.some(({ n }, i) => i && n < data[i - 1].n)) orders.push('Low to high')
  const current = orders.includes(order) ? order : orders[0]
  const next = orders[(orders.indexOf(current) + 1) % orders.length]
  const compare = current === 'High to low' ? descending : ascending
  const bars = current === 'Table order' ? data : [...data].sort((a, b) => compare(a.n, b.n))
  const SortIcon = next === 'High to low' ? ArrowDownWideNarrow : next === 'Low to high' ? ArrowUpNarrowWide : RotateCcw
  const sortAction = next === 'Table order' ? 'Restore table order' : 'Sort from ' + next.toLowerCase()
  return <div className="rm rm-chart" role="group" aria-label={heading}>
    <div className="rm-tools">
      <div className="rm-choice" role="group" aria-label="Data view">
        <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>Chart</button>
        <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>Table</button>
      </div>
      {!asTable && orders.length > 1 && <button type="button"
        aria-label={current === 'Table order' ? sortAction : current + '. ' + sortAction}
        title={sortAction}
        onClick={() => setOrder(next)}>
        <SortIcon size={15} aria-hidden="true" />{current === 'Table order' ? 'Sort' : current}
      </button>}
    </div>
    {asTable ? original : <div className="rm-body">
      <div className="rm-chart-title">
        {measures.length === 1 ? title : <select value={selected.column} aria-label="Measure"
          onChange={event => { setColumn(Number(event.currentTarget.value)); setOrder('Table order') }}>
          {measures.map(m => <option key={m.column} value={m.column}>{m.title}</option>)}
        </select>}
        <span>by {columns[0]}</span>
      </div>
      <div className="rm-status" role="status">{heading}. {current}.</div>
      <div role="list" aria-label={heading}>
        {bars.map(({ index, label, value, n }) => <div key={index} className="rm-row" role="listitem">
          <span>{label}</span>
          <b>{value}{percent && !value.endsWith('%') ? '%' : ''}</b>
          <div className="rm-track" aria-hidden="true">
            <span style={{ left: x(Math.min(n, 0)) + '%', width: Math.abs(x(n) - x(0)) + '%',
              background: n < 0 ? 'var(--alt)' : 'var(--accent)' }} />
            <i style={{ left: x(0) + '%' }} />
          </div>
        </div>)}
      </div>
    </div>}
  </div>
}
