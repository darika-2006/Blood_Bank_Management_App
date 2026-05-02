package bloodbank.service;

public class NotificationService {
    public void lowStockAlert(String bloodGroup) {
        System.out.println("[ALERT] Low stock for blood group: " + bloodGroup);
    }
    public void expiryWarning(String bloodGroup) {
        System.out.println("[WARNING] Blood group " + bloodGroup + " is nearing expiry.");
    }
    public void donationReminder(String donorName) {
        System.out.println("[REMINDER] Donor " + donorName + ", it's time for your next donation.");
    }
}
