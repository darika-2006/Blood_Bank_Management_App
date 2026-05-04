export type DonationStatus = 'PENDING_APPROVAL' | 'COMPLETED' | 'REJECTED'

export interface Donation {
  donationId: string
  donorId: string
  donorName: string
  donorEmail?: string
  bloodGroup: string
  hospitalId: string
  requestId?: string
  quantity: number
  donationDate: string
  status?: DonationStatus | string
  consentAt?: string
  completedAt?: string
}
