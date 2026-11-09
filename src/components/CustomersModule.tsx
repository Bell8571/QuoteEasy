import { useEffect, useState } from 'react'
import { useCustomerStore } from '../stores/useCustomerStore'
import { useQuoteStore } from '../stores/useQuoteStore'

interface CustomersModuleProps {
  composeToken: number
}

const blank = { name: '', email: '', phone: '', address: '', notes: '' }

export default function CustomersModule({ composeToken }: CustomersModuleProps) {
  const customers = useCustomerStore((s) => s.customers)
  const addCustomer = useCustomerStore((s) => s.addCustomer)
  const updateCustomer = useCustomerStore((s) => s.updateCustomer)
  const deleteCustomer = useCustomerStore((s) => s.deleteCustomer)
  const quotes = useQuoteStore((s) => s.quotes)
  const [selectedId, setSelectedId] = useState<string | null>(customers[0]?.id ?? null)
  const [draft, setDraft] = useState(blank)
  const [creating, setCreating] = useState(customers.length === 0)

  useEffect(() => {
    if (composeToken === 0) return
    setCreating(true)
    setSelectedId(null)
    setDraft(blank)
  }, [composeToken])

  const selected = customers.find((customer) => customer.id === selectedId) ?? null

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Customers</h2>
        <p className="text-sm text-slate-400">Shared with quotes on this device. A quote keeps the saved name if you delete the customer.</p>
      </div>
      <div className="grid lg:grid-cols-[280px_1fr] gap-4">
        <div className="card p-2 max-h-[540px] overflow-auto">
          {customers.length === 0 && <p className="p-3 text-sm text-slate-500">No customers yet.</p>}
          {customers.map((customer) => {
            const count = quotes.filter(
              (quote) => quote.customerId === customer.id || (!quote.customerId && quote.clientName === customer.name)
            ).length
            const active = customer.id === selectedId && !creating
            return (
              <button
                key={customer.id}
                type="button"
                onClick={() => {
                  setCreating(false)
                  setSelectedId(customer.id)
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl mb-1 ${active ? 'bg-slate-800' : 'hover:bg-slate-800/60'}`}
              >
                <div className="font-medium text-sm">{customer.name}</div>
                <div className="text-xs text-slate-500">{count} quotes</div>
              </button>
            )
          })}
        </div>
        <form
          className="card p-5 space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            const name = (creating ? draft.name : selected?.name || '').trim()
            if (!creating || !name) return
            const customer = addCustomer({ ...draft, name })
            setSelectedId(customer.id)
            setCreating(false)
            setDraft(blank)
          }}
        >
          <div className="text-sm font-medium">{creating ? 'New customer' : selected?.name || 'Select a customer'}</div>
          <Field
            label="Name"
            value={creating ? draft.name : selected?.name || ''}
            onChange={(name) => (creating ? setDraft({ ...draft, name }) : selected && updateCustomer(selected.id, { name }))}
          />
          <Field
            label="Email"
            value={creating ? draft.email : selected?.email || ''}
            onChange={(email) => (creating ? setDraft({ ...draft, email }) : selected && updateCustomer(selected.id, { email }))}
          />
          <Field
            label="Phone"
            value={creating ? draft.phone : selected?.phone || ''}
            onChange={(phone) => (creating ? setDraft({ ...draft, phone }) : selected && updateCustomer(selected.id, { phone }))}
          />
          <div>
            <label className="label">Address</label>
            <textarea
              className="field min-h-20"
              value={creating ? draft.address : selected?.address || ''}
              onChange={(e) =>
                creating ? setDraft({ ...draft, address: e.target.value }) : selected && updateCustomer(selected.id, { address: e.target.value })
              }
            />
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              className="field min-h-20"
              value={creating ? draft.notes : selected?.notes || ''}
              onChange={(e) =>
                creating ? setDraft({ ...draft, notes: e.target.value }) : selected && updateCustomer(selected.id, { notes: e.target.value })
              }
            />
          </div>
          <div className="flex items-center justify-between">
            {!creating && selected ? (
              <button
                type="button"
                className="text-sm text-rose-300"
                onClick={() => {
                  if (!confirm(`Remove ${selected.name} from Customers? Quotes keep the saved name.`)) return
                  deleteCustomer(selected.id)
                  setSelectedId(null)
                  setCreating(true)
                }}
              >
                Delete customer
              </button>
            ) : (
              <span />
            )}
            {creating ? (
              <button type="submit" className="btn btn-primary">
                Add customer
              </button>
            ) : (
              <span className="text-xs text-slate-500">Saves as you type</span>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input className="field" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
