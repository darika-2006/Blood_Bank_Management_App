/** Whole-blood RBC rules: can this donor help a patient who needs {@code patientNeeds}? */
const PATIENT_NEED_TO_ACCEPTABLE_DONORS: Record<string, readonly string[]> = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
}

export function donorCanSatisfyRequest(donorBloodGroup: string, patientNeedsBloodGroup: string): boolean {
  const need = patientNeedsBloodGroup?.trim()
  const donor = donorBloodGroup?.trim()
  if (!need || !donor) return false
  const acceptable = PATIENT_NEED_TO_ACCEPTABLE_DONORS[need]
  return acceptable?.includes(donor) ?? false
}
