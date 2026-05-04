package com.bloodbank.util;

import java.util.Map;
import java.util.Set;

/**
 * Whole-blood red cell compatibility: donor group can satisfy a patient who needs {@code neededBlood}.
 */
public final class BloodCompatibility {

    private static final Map<String, Set<String>> PATIENT_NEED_TO_ACCEPTABLE_DONORS = Map.of(
            "O-", Set.of("O-"),
            "O+", Set.of("O-", "O+"),
            "A-", Set.of("O-", "A-"),
            "A+", Set.of("O-", "O+", "A-", "A+"),
            "B-", Set.of("O-", "B-"),
            "B+", Set.of("O-", "O+", "B-", "B+"),
            "AB-", Set.of("O-", "A-", "B-", "AB-"),
            "AB+", Set.of("O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+")
    );

    private BloodCompatibility() {}

    public static boolean donorCanSatisfyRequest(String donorBloodGroup, String patientNeedsBloodGroup) {
        if (donorBloodGroup == null || patientNeedsBloodGroup == null) {
            return false;
        }
        Set<String> acceptable = PATIENT_NEED_TO_ACCEPTABLE_DONORS.get(patientNeedsBloodGroup.trim());
        return acceptable != null && acceptable.contains(donorBloodGroup.trim());
    }
}
