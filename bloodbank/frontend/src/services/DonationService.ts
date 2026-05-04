import { Donation } from '../models/Donation'
import { apiRequest } from './api'

export function listDonations(): Promise<Donation[]> {
  return apiRequest<Donation[]>('/donations')
}

/** Donor consent: creates a pending pledge (counts only after hospital confirms). */
export function pledgeForRequest(requestId: string): Promise<Donation> {
  return apiRequest<Donation>('/donations/pledge', {
    method: 'POST',
    body: JSON.stringify({ requestId }),
  })
}

export function listPendingForHospital(): Promise<Donation[]> {
  return apiRequest<Donation[]>('/donations/pending-for-hospital')
}

export function completeDonationByHospital(donationId: string): Promise<Donation> {
  return apiRequest<Donation>(`/donations/${encodeURIComponent(donationId)}/complete`, {
    method: 'POST',
  })
}

export function rejectDonationByHospital(donationId: string): Promise<Donation> {
  return apiRequest<Donation>(`/donations/${encodeURIComponent(donationId)}/reject`, {
    method: 'POST',
  })
}
