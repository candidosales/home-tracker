import { useForm } from '@tanstack/react-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import type { Property } from '../types'
import { defaultProperty } from '../types'
import { Field, Input, Select, Textarea, StarRating, Section } from './Fields'

interface Props {
  initial?: Property
  onSuccess: () => void
  onCancel: () => void
}

export function PropertyForm({ initial, onSuccess, onCancel }: Props) {
  const qc = useQueryClient()
  const isEdit = !!initial?.id

  const mutation = useMutation({
    mutationFn: (data: Property) =>
      isEdit ? api.update(initial!.id!, data) : api.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['properties'] })
      onSuccess()
    },
  })

  const form = useForm<Property>({
    defaultValues: initial ?? defaultProperty,
    onSubmit: async ({ value }) => {
      // Auto-calculate total monthly
      const total =
        (value.mortgage_monthly ?? 0) +
        (value.condo_fee ?? 0) +
        (value.property_tax_monthly ?? 0) +
        (value.insurance_monthly ?? 0) +
        (value.hydro_monthly ?? 0) +
        (value.gas_monthly ?? 0) +
        (value.water_monthly ?? 0) +
        (value.internet_monthly ?? 0) +
        (value.parking_monthly ?? 0)

      await mutation.mutateAsync({ ...value, total_monthly: total })
    },
  })

  return (
    <div className="min-h-screen bg-[#0c0f1a] py-8 px-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-400 font-bold uppercase tracking-widest mb-1">
              {isEdit ? 'Edit Property' : 'New Property'}
            </p>
            <h1 className="text-3xl font-black text-slate-100" style={{ fontFamily: 'var(--font-display)' }}>
              {isEdit ? `Editing: ${initial?.project_name}` : 'Log a Home Visit'}
            </h1>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm text-slate-400 border border-slate-700 hover:bg-slate-800 transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>

      <form
        className="max-w-4xl mx-auto flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        {/* Section 1: Identification */}
        <Section number="1" title="Property Identification" icon="🏢">
          <form.Field name="builder_name">
            {(f) => (
              <Field label="Builder Name" required>
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. Fusion Homes"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="project_name">
            {(f) => (
              <Field label="Project / Community Name" required>
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. NOMI Urban Towns"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="address">
            {(f) => (
              <Field label="Address / Intersection" required>
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. 628 New Dundee Rd, Kitchener"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="city">
            {(f) => (
              <Field label="City" required>
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['Kitchener', 'Waterloo', 'Cambridge', 'Guelph', 'Other']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="home_type">
            {(f) => (
              <Field label="Home Type" required>
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={[
                    'Stacked Townhouse (Condo)',
                    'Freehold Townhouse',
                    'Semi-Detached',
                    'Detached',
                    'Condo Apartment',
                  ]}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="unit_number">
            {(f) => (
              <Field label="Unit / Lot Number">
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. Unit 12B"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="visit_date">
            {(f) => (
              <Field label="Visit Date">
                <Input
                  type="date"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="sales_rep">
            {(f) => (
              <Field label="Sales Rep Name & Contact">
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. Jane Doe – 519-555-1234"
                />
              </Field>
            )}
          </form.Field>
        </Section>

        {/* Section 2: Purchase Price */}
        <Section number="2" title="Purchase Price & Upfront Costs" icon="💰">
          <form.Field name="asking_price">
            {(f) => (
              <Field label="Asking Price ($)" required>
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="549900"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="parking_cost">
            {(f) => (
              <Field label="Parking Cost ($)" hint="Enter 0 if included in price">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="locker_cost">
            {(f) => (
              <Field label="Locker / Storage Cost ($)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="hst_included">
            {(f) => (
              <Field label="HST/GST Included?" hint="New builds: HST can add 13%">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={[
                    'Yes – included',
                    'No – HST is on top',
                    'Partial – HST rebate applies',
                    'Not sure',
                  ]}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="development_charges">
            {(f) => (
              <Field label="Development Charges ($)" hint="Can be $0–$50,000+">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="dev_charges_capped">
            {(f) => (
              <Field label="Dev Charges Capped?">
                <Select
                  value={f.state.value ? 'Yes – capped' : ''}
                  onChange={e => f.handleChange(e.target.value === 'Yes – capped' ? 1 : 0)}
                  options={['Yes – capped', 'No – buyer pays full', 'Not sure']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="down_payment">
            {(f) => (
              <Field label="Down Payment ($)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="55000"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="down_payment_pct">
            {(f) => (
              <Field label="Down Payment (%)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="10"
                  min="5" max="100"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="closing_fees">
            {(f) => (
              <Field label="Closing / Legal Fees ($)" hint="Typically $2,000–$5,000">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="3000"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="assignment_fee">
            {(f) => (
              <Field label="Assignment Fee ($)" hint="Cost to transfer purchase agreement">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          <div className="sm:col-span-2">
            <form.Field name="deposit_structure">
              {(f) => (
                <Field label="Deposit Structure" hint="e.g. $10K on signing, $10K in 30 days, balance to 10% in 90 days">
                  <Textarea
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange((e.target as HTMLTextAreaElement).value)}
                    placeholder="Describe the deposit schedule…"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Section 3: Monthly Costs */}
        <Section number="3" title="Monthly Costs" icon="📅">
          <form.Field name="mortgage_monthly">
            {(f) => (
              <Field label="Mortgage Payment ($/mo)" required>
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="2200"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="condo_fee">
            {(f) => (
              <Field label="Condo / Maintenance Fee ($/mo)" hint="Enter 0 if freehold">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="169"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="property_tax_monthly">
            {(f) => (
              <Field label="Property Tax ($/mo)" required hint="Annual tax ÷ 12">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="350"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="insurance_monthly">
            {(f) => (
              <Field label="Home Insurance ($/mo)" hint="Typically $80–$150/mo">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="100"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="hydro_monthly">
            {(f) => (
              <Field label="Hydro / Electricity ($/mo)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="80"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="gas_monthly">
            {(f) => (
              <Field label="Gas / Heating ($/mo)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="60"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="water_monthly">
            {(f) => (
              <Field label="Water ($/mo)" hint="If not included in condo fee">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="internet_monthly">
            {(f) => (
              <Field label="Internet ($/mo)" hint="Typically $50–$100/mo">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="75"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="parking_monthly">
            {(f) => (
              <Field label="Parking Fee ($/mo)" hint="If separate from condo fee">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </Field>
            )}
          </form.Field>

          {/* Auto-calculated total */}
          <form.Subscribe selector={s => s.values}>
            {(vals) => {
              const total =
                (vals.mortgage_monthly ?? 0) +
                (vals.condo_fee ?? 0) +
                (vals.property_tax_monthly ?? 0) +
                (vals.insurance_monthly ?? 0) +
                (vals.hydro_monthly ?? 0) +
                (vals.gas_monthly ?? 0) +
                (vals.water_monthly ?? 0) +
                (vals.internet_monthly ?? 0) +
                (vals.parking_monthly ?? 0)
              return (
                <div className="sm:col-span-2 rounded-xl bg-amber-400/10 border border-amber-400/30 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                      Estimated Total Monthly Cost
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Auto-calculated from fields above</p>
                  </div>
                  <p className="text-2xl font-black text-amber-400" style={{ fontFamily: 'var(--font-display)' }}>
                    ${total.toLocaleString()}<span className="text-sm font-normal text-amber-400/60">/mo</span>
                  </p>
                </div>
              )
            }}
          </form.Subscribe>

          <div className="sm:col-span-2">
            <form.Field name="condo_fee_includes">
              {(f) => (
                <Field label="What's Included in Condo Fee?" hint="e.g. Water, snow removal, landscaping, building insurance">
                  <Textarea
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange((e.target as HTMLTextAreaElement).value)}
                    placeholder="List what the condo fee covers…"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Section 4: Unit Details */}
        <Section number="4" title="The Unit" icon="🛏️">
          <form.Field name="unit_sqft">
            {(f) => (
              <Field label="Unit Size (sq ft)">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="995"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="bedrooms">
            {(f) => (
              <Field label="Bedrooms" required>
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['1', '2', '2 + den', '3', '3 + den']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="bathrooms">
            {(f) => (
              <Field label="Bathrooms">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['1', '1.5', '2', '2.5', '3']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="parking_spots">
            {(f) => (
              <Field label="Parking Spots" required>
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['0', '1', '2', '3+']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="outdoor_space">
            {(f) => (
              <Field label="Outdoor Space">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['None', 'Balcony', 'Terrace', 'Backyard / Patio', 'Rooftop access']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="ceiling_height">
            {(f) => (
              <Field label="Ceiling Height">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['8 ft', '9 ft', '10 ft', 'Not sure']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="floor_level">
            {(f) => (
              <Field label="Floor / Level">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['Ground floor', '2nd floor', '3rd floor', '4th floor+', 'Multi-level townhouse']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="orientation">
            {(f) => (
              <Field label="Unit Orientation">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['North-facing', 'South-facing', 'East-facing', 'West-facing', 'Corner unit', 'Not sure']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="upgrade_budget">
            {(f) => (
              <Field label="Upgrade / Décor Budget ($)" hint="Estimated cost for desired upgrades above standard">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseFloat(e.target.value) || 0)}
                  placeholder="5000"
                />
              </Field>
            )}
          </form.Field>

          <div className="sm:col-span-2">
            <form.Field name="appliances">
              {(f) => (
                <Field label="Included Appliances" hint="Check what's included in the standard package">
                  <Input
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange(e.target.value)}
                    placeholder="e.g. Fridge, Stove, Dishwasher, Washer, Dryer"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Section 5: Building & Community */}
        <Section number="5" title="Building & Community" icon="🏘️">
          <form.Field name="occupancy_date">
            {(f) => (
              <Field label="Estimated Occupancy / Move-in" required>
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. January 2026, Q3 2026"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="tarion_status">
            {(f) => (
              <Field label="HCRA / Tarion Status" hint="Check at obd.hcraontario.ca">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['✅ Verified – in good standing', '⚠️ Not checked yet', '❌ Issues found']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="pets_allowed">
            {(f) => (
              <Field label="Pets Allowed?">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['Yes – no restrictions', 'Yes – with restrictions', 'No pets allowed', 'Not sure']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="rental_allowed">
            {(f) => (
              <Field label="Renting Unit Allowed?">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['Yes – allowed', 'No – owner-occupied only', 'Restrictions apply', 'Not sure']}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="walk_score">
            {(f) => (
              <Field label="Walk Score (0–100)" hint="Check at walkscore.com">
                <Input
                  type="number"
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(parseInt(e.target.value) || 0)}
                  placeholder="45"
                  min="0" max="100"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="transit_access">
            {(f) => (
              <Field label="Nearest Public Transit">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={[
                    'ION LRT stop within 10 min',
                    'GRT Bus stop nearby',
                    'GO Transit accessible',
                    'Car-dependent',
                    'Not sure',
                  ]}
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="highway_access">
            {(f) => (
              <Field label="Highway 401 Access">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={['Under 5 min', '5–10 min', '10–20 min', '20+ min']}
                />
              </Field>
            )}
          </form.Field>

          <div className="sm:col-span-2">
            <form.Field name="amenities">
              {(f) => (
                <Field label="Building Amenities" hint="List shared amenities included">
                  <Input
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange(e.target.value)}
                    placeholder="e.g. Gym, Visitor Parking, Rooftop, EV Charging"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Section 6: Nearby Amenities */}
        <Section number="6" title="Nearby Amenities" icon="🛒">
          <form.Field name="nearest_grocery">
            {(f) => (
              <Field label="Nearest Grocery Store" hint="Name and distance/drive time">
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. FreshCo Homer Watson – 2 min drive"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="nearest_gym">
            {(f) => (
              <Field label="Nearest Gym / Fitness" hint="Or 'In building' if included">
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. F45 Doon – 2 min drive"
                />
              </Field>
            )}
          </form.Field>

          <div className="sm:col-span-2">
            <form.Field name="other_amenities">
              {(f) => (
                <Field label="Other Nearby Amenities">
                  <Textarea
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange((e.target as HTMLTextAreaElement).value)}
                    placeholder="e.g. Pharmacy, restaurants, coffee shop, park, library…"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Section 7: Incentives */}
        <Section number="7" title="Incentives & Promotions" icon="🎁">
          <div className="sm:col-span-2">
            <form.Field name="incentives">
              {(f) => (
                <Field label="Current Incentives Offered">
                  <Textarea
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange((e.target as HTMLTextAreaElement).value)}
                    placeholder="e.g. Free appliance package, $5K décor credit, $0 development charges, free assignment…"
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <form.Field name="incentive_deadline">
            {(f) => (
              <Field label="Incentive Deadline / Expiry">
                <Input
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  placeholder="e.g. April 30, 2026"
                />
              </Field>
            )}
          </form.Field>

          <form.Field name="hst_rebate">
            {(f) => (
              <Field label="HST Rebate for First-Time Buyers?">
                <Select
                  value={f.state.value ?? ''}
                  onChange={e => f.handleChange(e.target.value)}
                  options={[
                    'Yes – builder assigns rebate',
                    'No',
                    'Partial rebate',
                    'Not sure – confirm with lawyer',
                  ]}
                />
              </Field>
            )}
          </form.Field>
        </Section>

        {/* Section 8: Impression */}
        <Section number="8" title="Your Overall Impression" icon="⭐">
          <div className="sm:col-span-2">
            <form.Field name="overall_rating">
              {(f) => (
                <Field label="Overall Rating" required>
                  <StarRating
                    value={f.state.value ?? 0}
                    onChange={v => f.handleChange(v)}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <div className="sm:col-span-2">
            <form.Field name="value_rating">
              {(f) => (
                <Field label="Value for Money">
                  <StarRating
                    value={f.state.value ?? 0}
                    onChange={v => f.handleChange(v)}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <div className="sm:col-span-2">
            <form.Field name="location_rating">
              {(f) => (
                <Field label="Location & Surroundings">
                  <StarRating
                    value={f.state.value ?? 0}
                    onChange={v => f.handleChange(v)}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <div className="sm:col-span-2">
            <form.Field name="would_offer">
              {(f) => (
                <Field label="Would You Make an Offer?" required>
                  <Select
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange(e.target.value)}
                    options={[
                      '✅ Yes – very interested',
                      '🤔 Maybe – need to compare',
                      '❌ No – does not meet criteria',
                    ]}
                  />
                </Field>
              )}
            </form.Field>
          </div>

          <div className="sm:col-span-2">
            <form.Field name="notes">
              {(f) => (
                <Field label="Notes / Follow-up Questions" hint="Red flags, open questions, things to verify">
                  <Textarea
                    value={f.state.value ?? ''}
                    onChange={e => f.handleChange((e.target as HTMLTextAreaElement).value)}
                    placeholder="Any concerns, next steps, or questions for the builder…"
                    className="min-h-[120px]"
                  />
                </Field>
              )}
            </form.Field>
          </div>
        </Section>

        {/* Submit */}
        <div className="flex gap-3 justify-end py-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 rounded-xl text-sm font-semibold text-slate-400 border border-slate-700 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <form.Subscribe selector={s => s.isSubmitting}>
            {(isSubmitting) => (
              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  px-8 py-3 rounded-xl text-sm font-bold
                  bg-amber-400 text-slate-900
                  hover:bg-amber-300 active:scale-95
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-150
                "
              >
                {isSubmitting ? 'Saving…' : isEdit ? 'Update Property' : 'Save Property'}
              </button>
            )}
          </form.Subscribe>
        </div>

        {mutation.isError && (
          <div className="rounded-xl bg-red-900/30 border border-red-500/40 p-4 text-sm text-red-300">
            ⚠️ {mutation.error?.message ?? 'Something went wrong. Please try again.'}
          </div>
        )}
      </form>
    </div>
  )
}
