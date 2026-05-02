import { Donation } from '../models/Donation'
import { addItem, getItem } from './storage'

const KEY = 'donations'

export function listDonations(): Donation[] {
  return getItem<Donation>(KEY)
}

export function createDonation(donation: Donation) {
  addItem<Donation>(KEY, donation)
}
