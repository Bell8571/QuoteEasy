import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Customer } from '../types'
import { newId } from '../lib/format'

export type CustomerInput = Omit<Customer, 'id' | 'createdAt'>

interface CustomerState {
  customers: Customer[]
  addCustomer: (input: CustomerInput) => Customer
  updateCustomer: (id: string, partial: Partial<CustomerInput>) => void
  deleteCustomer: (id: string) => void
  replaceAll: (customers: Customer[]) => void
}

const empty = (): CustomerInput => ({
  name: '',
  email: '',
  phone: '',
  address: '',
  notes: '',
})

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customers: [],
      addCustomer: (input) => {
        const customer: Customer = {
          ...empty(),
          ...input,
          id: newId(),
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ customers: [customer, ...state.customers] }))
        return customer
      },
      updateCustomer: (id, partial) => {
        set((state) => ({
          customers: state.customers.map((customer) =>
            customer.id === id ? { ...customer, ...partial } : customer
          ),
        }))
      },
      deleteCustomer: (id) => {
        set((state) => ({ customers: state.customers.filter((customer) => customer.id !== id) }))
      },
      replaceAll: (customers) => set({ customers }),
    }),
    { name: 'quoteeasy-customers' }
  )
)
