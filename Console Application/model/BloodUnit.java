package bloodbank.model;

import java.time.LocalDate;

public class BloodUnit {
    private String bloodGroup;
    private int unitsAvailable;
    private LocalDate expiryDate;
    private String qualityStatus;

    public BloodUnit(String bloodGroup, int unitsAvailable, LocalDate expiryDate, String qualityStatus) {
        this.bloodGroup = bloodGroup;
        this.unitsAvailable = unitsAvailable;
        this.expiryDate = expiryDate;
        this.qualityStatus = qualityStatus;
    }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public int getUnitsAvailable() { return unitsAvailable; }
    public void setUnitsAvailable(int unitsAvailable) { this.unitsAvailable = unitsAvailable; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
    public String getQualityStatus() { return qualityStatus; }
    public void setQualityStatus(String qualityStatus) { this.qualityStatus = qualityStatus; }
}
