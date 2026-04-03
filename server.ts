import express from 'express'
import cors from 'cors'
import path from 'path'
import { DatabaseSync } from 'node:sqlite'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

const db = new DatabaseSync(path.join(process.cwd(), 'homes.db'))

db.exec(`
  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    builder_name TEXT NOT NULL, project_name TEXT NOT NULL,
    address TEXT NOT NULL, city TEXT NOT NULL, home_type TEXT NOT NULL,
    unit_number TEXT, visit_date TEXT, sales_rep TEXT,
    asking_price REAL NOT NULL, parking_cost REAL DEFAULT 0,
    locker_cost REAL DEFAULT 0, hst_included TEXT,
    development_charges REAL DEFAULT 0, dev_charges_capped INTEGER DEFAULT 0,
    closing_fees REAL DEFAULT 0, deposit_structure TEXT,
    down_payment REAL, down_payment_pct REAL, assignment_fee REAL DEFAULT 0,
    mortgage_monthly REAL, condo_fee REAL DEFAULT 0, condo_fee_includes TEXT,
    property_tax_monthly REAL, insurance_monthly REAL DEFAULT 0,
    hydro_monthly REAL DEFAULT 0, gas_monthly REAL DEFAULT 0,
    water_monthly REAL DEFAULT 0, internet_monthly REAL DEFAULT 0,
    parking_monthly REAL DEFAULT 0, total_monthly REAL,
    unit_sqft REAL, bedrooms TEXT, bathrooms TEXT, parking_spots TEXT,
    outdoor_space TEXT, appliances TEXT, ceiling_height TEXT,
    floor_level TEXT, orientation TEXT, upgrade_budget REAL DEFAULT 0,
    occupancy_date TEXT, tarion_status TEXT, pets_allowed TEXT,
    rental_allowed TEXT, amenities TEXT, walk_score INTEGER,
    transit_access TEXT, highway_access TEXT,
    nearest_grocery TEXT, nearest_gym TEXT, other_amenities TEXT,
    incentives TEXT, incentive_deadline TEXT, hst_rebate TEXT,
    overall_rating INTEGER, value_rating INTEGER, location_rating INTEGER,
    would_offer TEXT, notes TEXT
  )
`)

function toPlain(row: unknown): unknown {
  if (!row) return row
  return JSON.parse(JSON.stringify(row))
}

const FIELDS = [
  'builder_name','project_name','address','city','home_type','unit_number','visit_date','sales_rep',
  'asking_price','parking_cost','locker_cost','hst_included','development_charges','dev_charges_capped',
  'closing_fees','deposit_structure','down_payment','down_payment_pct','assignment_fee',
  'mortgage_monthly','condo_fee','condo_fee_includes','property_tax_monthly','insurance_monthly',
  'hydro_monthly','gas_monthly','water_monthly','internet_monthly','parking_monthly','total_monthly',
  'unit_sqft','bedrooms','bathrooms','parking_spots','outdoor_space','appliances','ceiling_height',
  'floor_level','orientation','upgrade_budget','occupancy_date','tarion_status','pets_allowed',
  'rental_allowed','amenities','walk_score','transit_access','highway_access',
  'nearest_grocery','nearest_gym','other_amenities','incentives','incentive_deadline','hst_rebate',
  'overall_rating','value_rating','location_rating','would_offer','notes'
]

function vals(d: Record<string, unknown>) {
  return FIELDS.map(f => d[f] ?? null)
}

app.get('/api/properties', (_req, res) => {
  const rows = db.prepare(`
    SELECT id, builder_name, project_name, city, home_type,
      asking_price, condo_fee, property_tax_monthly, total_monthly,
      bedrooms, parking_spots, overall_rating, would_offer, visit_date, occupancy_date
    FROM properties ORDER BY created_at DESC
  `).all()
  res.json(rows.map(toPlain))
})

app.get('/api/properties/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM properties WHERE id = ?').get(req.params.id)
  if (!row) { res.status(404).json({ error: 'Not found' }); return }
  res.json(toPlain(row))
})

app.post('/api/properties', (req, res) => {
  const placeholders = FIELDS.map(() => '?').join(', ')
  const cols = FIELDS.join(', ')
  const result = db.prepare(`INSERT INTO properties (${cols}) VALUES (${placeholders})`).run(...vals(req.body))
  res.status(201).json(toPlain(db.prepare('SELECT * FROM properties WHERE id = ?').get(result.lastInsertRowid)))
})

app.put('/api/properties/:id', (req, res) => {
  const sets = FIELDS.map(f => `${f}=?`).join(', ')
  db.prepare(`UPDATE properties SET ${sets}, updated_at=datetime('now') WHERE id=?`).run(...vals(req.body), req.params.id)
  res.json(toPlain(db.prepare('SELECT * FROM properties WHERE id = ?').get(req.params.id)))
})

app.delete('/api/properties/:id', (req, res) => {
  db.prepare('DELETE FROM properties WHERE id = ?').run(req.params.id)
  res.json({ success: true })
})

app.listen(PORT, () => console.log(`✅ API server at http://localhost:${PORT}`))
