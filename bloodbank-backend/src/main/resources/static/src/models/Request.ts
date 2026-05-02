export interface Request {
  requestId: string
  hospitalId: string
  bloodGroup: string
  quantity: number
  requestDate: string
  status: 'pending' | 'approved' | 'denied' | 'fulfilled'
  priority?: 'normal' | 'emergency'
  fulfilledDate?: string | null
}
