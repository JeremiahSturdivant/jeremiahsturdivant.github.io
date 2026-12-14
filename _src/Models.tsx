import {useState} from 'react'
import {ascending, descending, max, min, scaleLinear} from 'd3'
import {ArrowDownWideNarrow, ArrowUpNarrowWide, RotateCcw} from 'lucide-react'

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
