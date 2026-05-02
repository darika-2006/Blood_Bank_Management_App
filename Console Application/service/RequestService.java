package bloodbank.service;

import bloodbank.model.BloodUnit;
import bloodbank.model.Hospital;
import bloodbank.util.BloodNotAvailableException;
import java.util.ArrayList;

public class RequestService {
    private static final ArrayList<String> requestHistory = new ArrayList<>();

    public static void requestBlood(Hospital hospital, String bloodGroup, int units) throws BloodNotAvailableException {
        if (hospital == null)
            throw new IllegalArgumentException("Hospital cannot be null.");
        if (bloodGroup == null || bloodGroup.isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        if (units <= 0)
            throw new IllegalArgumentException("Units requested must be greater than zero.");

        BloodUnit unit = bloodbank.service.InventoryService.getBloodUnit(bloodGroup);
        if (unit == null)
            throw new BloodNotAvailableException("Blood group '" + bloodGroup + "' is not in inventory.");
        if (unit.getUnitsAvailable() < units)
            throw new BloodNotAvailableException("Insufficient units. Requested: " + units + ", Available: " + unit.getUnitsAvailable());
        if (unit.getExpiryDate().isBefore(java.time.LocalDate.now()))
            throw new BloodNotAvailableException("Blood group '" + bloodGroup + "' has expired and cannot be issued.");

        unit.setUnitsAvailable(unit.getUnitsAvailable() - units);
        String record = java.time.LocalDate.now() + " | " + hospital.getHospitalName()
            + " requested " + units + " unit(s) of " + bloodGroup
            + " | Remaining: " + unit.getUnitsAvailable();
        requestHistory.add(record);

        // ── Persist changes to disk ───────────────────────────────────────────
        bloodbank.util.FileHandler.saveRequest(record);
        bloodbank.util.FileHandler.saveInventory(
                bloodbank.service.InventoryService.getInventory());
    }

    public static ArrayList<String> getRequestHistory() {
        return requestHistory;
    }
}
