package bloodbank.service;

import bloodbank.model.Donor;
import java.util.ArrayList;
import java.util.Comparator;

public class DonorService {
    private static final ArrayList<Donor> donors = new ArrayList<>();

    public static ArrayList<Donor> getDonors() {
        return donors;
    }

    public static void addDonor(Donor donor) {
        if (donor == null) throw new IllegalArgumentException("Donor cannot be null.");
        for (Donor d : donors) {
            if (d.getDonorId() == donor.getDonorId())
                throw new IllegalArgumentException("Donor ID " + donor.getDonorId() + " already exists.");
            if (d.getUsername().equalsIgnoreCase(donor.getUsername()))
                throw new IllegalArgumentException("Username '" + donor.getUsername() + "' is already taken.");
        }
        donors.add(donor);
    }

    public static Donor findById(int id) {
        for (Donor d : donors) {
            if (d.getDonorId() == id) return d;
        }
        return null;
    }

    public static ArrayList<Donor> searchByBloodGroup(String bloodGroup) {
        if (bloodGroup == null || bloodGroup.isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        ArrayList<Donor> result = new ArrayList<>();
        for (Donor d : donors) {
            if (d.getBloodGroup().equalsIgnoreCase(bloodGroup)) result.add(d);
        }
        return result;
    }

    public static boolean deleteDonor(int id) {
        Donor d = findById(id);
        if (d == null) return false;
        donors.remove(d);
        return true;
    }

    public static void sortDonorsByName() {
        donors.sort(Comparator.comparing(Donor::getName));
    }

    /**
     * Checks whether a donor is eligible to donate blood.
     *
     * Rules:
     *  - Age must be between 18 and 65 (inclusive).
     *  - At least 56 days (8 weeks) must have passed since the last donation.
     *    If lastDonationDate is null the donor is treated as never having donated.
     *
     * @return null if eligible, otherwise a human-readable reason string.
     */
    public static String eligibilityReason(Donor donor) {
        if (donor.getAge() < 18 || donor.getAge() > 65) {
            return "Age must be between 18 and 65. Your age: " + donor.getAge();
        }
        if (donor.getLastDonationDate() != null) {
            long daysSince = java.time.temporal.ChronoUnit.DAYS.between(
                    donor.getLastDonationDate(), java.time.LocalDate.now());
            if (daysSince < 56) {
                long daysLeft = 56 - daysSince;
                return "You must wait " + daysLeft + " more day(s) before donating again "
                        + "(last donation: " + donor.getLastDonationDate() + ").";
            }
        }
        return null; // eligible
    }

    /** Convenience boolean wrapper for eligibilityReason(). */
    public static boolean isEligibleToDonate(Donor donor) {
        return eligibilityReason(donor) == null;
    }
}
