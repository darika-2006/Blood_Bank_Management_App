package bloodbank.service;

import bloodbank.model.BloodUnit;
import java.util.HashMap;

public class InventoryService {
    private static final HashMap<String, BloodUnit> inventory = new HashMap<>();

    public static HashMap<String, BloodUnit> getInventory() {
        return inventory;
    }

    public static void addBloodUnit(BloodUnit unit) {
        if (unit == null) throw new IllegalArgumentException("BloodUnit cannot be null.");
        if (unit.getBloodGroup() == null || unit.getBloodGroup().isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        if (unit.getUnitsAvailable() < 0)
            throw new IllegalArgumentException("Units available cannot be negative.");
        if (unit.getExpiryDate() == null)
            throw new IllegalArgumentException("Expiry date cannot be null.");
        if (unit.getExpiryDate().isBefore(java.time.LocalDate.now()))
            throw new IllegalArgumentException("Expiry date cannot be in the past.");
        inventory.put(unit.getBloodGroup().toUpperCase(), unit);
    }

    public static BloodUnit getBloodUnit(String bloodGroup) {
        if (bloodGroup == null || bloodGroup.isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        return inventory.get(bloodGroup.toUpperCase());
    }

    public static void removeBloodUnit(String bloodGroup) {
        if (bloodGroup == null || bloodGroup.isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        inventory.remove(bloodGroup.toUpperCase());
    }

    /**
     * Records a donation into the inventory.
     *
     * <p>If a blood-unit record for this blood group already exists the donated
     * units are <em>added</em> to the existing count (provided the quality
     * statuses match; if they differ the incoming quality is kept and a note
     * is printed).  If no record exists a brand-new entry is created.
     *
     * @param bloodGroup   blood group of the donated blood (e.g. "A+")
     * @param units        number of units donated (must be &gt; 0)
     * @param expiryDate   expiry date of the donated blood (must be in the future)
     * @param quality      quality status string (e.g. "Good", "Excellent")
     */
    public static void recordDonation(String bloodGroup, int units,
                                      java.time.LocalDate expiryDate, String quality) {
        if (bloodGroup == null || bloodGroup.isBlank())
            throw new IllegalArgumentException("Blood group cannot be empty.");
        if (units <= 0)
            throw new IllegalArgumentException("Donated units must be greater than 0.");
        if (expiryDate == null)
            throw new IllegalArgumentException("Expiry date cannot be null.");
        if (expiryDate.isBefore(java.time.LocalDate.now()))
            throw new IllegalArgumentException("Expiry date cannot be in the past.");
        if (quality == null || quality.isBlank())
            throw new IllegalArgumentException("Quality status cannot be empty.");

        String key = bloodGroup.toUpperCase();
        BloodUnit existing = inventory.get(key);
        if (existing != null) {
            // Merge: add units; keep the later expiry date; warn if quality differs
            existing.setUnitsAvailable(existing.getUnitsAvailable() + units);
            if (expiryDate.isAfter(existing.getExpiryDate())) {
                existing.setExpiryDate(expiryDate);
            }
            if (!existing.getQualityStatus().equalsIgnoreCase(quality)) {
                System.out.println("[INFO] Quality status updated from '"
                        + existing.getQualityStatus() + "' to '" + quality + "' for " + key + ".");
                existing.setQualityStatus(quality);
            }
        } else {
            inventory.put(key, new BloodUnit(key, units, expiryDate, quality));
        }
    }
}
