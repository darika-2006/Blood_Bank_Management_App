export interface BloodUnit {
  unitId: string
  bloodGroup: string
  quantity: number
  expiryDate?: string | null
  donorId?: string | null
  hospitalId?: string | null
  status: 'available' | 'used' | 'expired'
}
