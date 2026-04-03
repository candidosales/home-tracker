export interface Property {
  id?: number
  created_at?: string
  updated_at?: string

  // Section 1
  builder_name: string
  project_name: string
  address: string
  city: string
  home_type: string
  unit_number?: string
  visit_date?: string
  sales_rep?: string

  // Section 2
  asking_price: number
  parking_cost?: number
  locker_cost?: number
  hst_included?: string
  development_charges?: number
  dev_charges_capped?: number
  closing_fees?: number
  deposit_structure?: string
  down_payment?: number
  down_payment_pct?: number
  assignment_fee?: number

  // Section 3
  mortgage_monthly?: number
  condo_fee?: number
  condo_fee_includes?: string
  property_tax_monthly?: number
  insurance_monthly?: number
  hydro_monthly?: number
  gas_monthly?: number
  water_monthly?: number
  internet_monthly?: number
  parking_monthly?: number
  total_monthly?: number

  // Section 4
  unit_sqft?: number
  bedrooms?: string
  bathrooms?: string
  parking_spots?: string
  outdoor_space?: string
  appliances?: string
  ceiling_height?: string
  floor_level?: string
  orientation?: string
  upgrade_budget?: number

  // Section 5
  occupancy_date?: string
  tarion_status?: string
  pets_allowed?: string
  rental_allowed?: string
  amenities?: string
  walk_score?: number
  transit_access?: string
  highway_access?: string

  // Section 6
  nearest_grocery?: string
  nearest_gym?: string
  other_amenities?: string

  // Section 7
  incentives?: string
  incentive_deadline?: string
  hst_rebate?: string

  // Section 8
  overall_rating?: number
  value_rating?: number
  location_rating?: number
  would_offer?: string
  notes?: string
}

export type PropertySummary = Pick<
  Property,
  'id' | 'builder_name' | 'project_name' | 'city' | 'home_type' |
  'asking_price' | 'condo_fee' | 'property_tax_monthly' | 'total_monthly' |
  'bedrooms' | 'parking_spots' | 'overall_rating' | 'would_offer' |
  'visit_date' | 'occupancy_date'
>

export const defaultProperty: Property = {
  builder_name: '',
  project_name: '',
  address: '',
  city: 'Kitchener',
  home_type: 'Stacked Townhouse (Condo)',
  asking_price: 0,
  parking_cost: 0,
  locker_cost: 0,
  development_charges: 0,
  dev_charges_capped: 0,
  closing_fees: 0,
  down_payment: 0,
  down_payment_pct: 10,
  assignment_fee: 0,
  condo_fee: 0,
  property_tax_monthly: 0,
  insurance_monthly: 0,
  hydro_monthly: 0,
  gas_monthly: 0,
  water_monthly: 0,
  internet_monthly: 0,
  parking_monthly: 0,
  upgrade_budget: 0,
  walk_score: 0,
}
