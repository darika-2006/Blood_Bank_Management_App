export interface Donor {
  donorId: string
  name: string
  age: number
  gender: string
  bloodGroup: string
  contactNumber?: string
  email?: string
  address?: string
  lastDonationDate?: string | null
  totalDonations?: number
}
