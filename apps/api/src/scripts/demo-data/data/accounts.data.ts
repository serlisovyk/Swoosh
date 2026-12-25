import type { PersonSeed } from '../demo-data.types'

export const ADMIN: PersonSeed = {
  email: 'demo-admin@example.com',
  firstName: 'Dana',
  lastName: 'Admin',
  phone: '10000000001',
}

export const CUSTOMER: PersonSeed = {
  email: 'demo-customer@example.com',
  firstName: 'Casey',
  lastName: 'Morgan',
  phone: '10000000002',
}

export const REVIEWERS: PersonSeed[] = [
  {
    email: 'olivia.reed@example.com',
    firstName: 'Olivia',
    lastName: 'Reed',
    phone: '10000000011',
  },
  {
    email: 'marcus.hale@example.com',
    firstName: 'Marcus',
    lastName: 'Hale',
    phone: '10000000012',
  },
  {
    email: 'priya.nair@example.com',
    firstName: 'Priya',
    lastName: 'Nair',
    phone: '10000000013',
  },
  {
    email: 'tomas.berg@example.com',
    firstName: 'Tomas',
    lastName: 'Berg',
    phone: '10000000014',
  },
  {
    email: 'lena.fischer@example.com',
    firstName: 'Lena',
    lastName: 'Fischer',
    phone: '10000000015',
  },
  {
    email: 'kofi.mensah@example.com',
    firstName: 'Kofi',
    lastName: 'Mensah',
    phone: '10000000016',
  },
  {
    email: 'sofia.ruiz@example.com',
    firstName: 'Sofia',
    lastName: 'Ruiz',
    phone: '10000000017',
  },
]

export const CUSTOMER_COMPLETED_PRODUCTS = ['Harbor Low', 'Linden Walk']

export const CUSTOMER_OPEN_PRODUCTS = ['Northwind Runner']

export const PROMO_CODE = { code: 'DEMO10', percent: 10, isActive: true }
