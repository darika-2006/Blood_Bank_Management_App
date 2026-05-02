package bloodbank.model;

import java.time.LocalDate;

public class Donor extends User {
    private int donorId;
    private String name;
    private int age;
    private String bloodGroup;
    private String contactNumber;
    private LocalDate lastDonationDate;

    public Donor() {
        super();
    }
    public Donor(int donorId, String username, String password, String name, int age, String bloodGroup, String contactNumber, LocalDate lastDonationDate) {
        super(username, password, "Donor");
        this.donorId = donorId;
        this.name = name;
        this.age = age;
        this.bloodGroup = bloodGroup;
        this.contactNumber = contactNumber;
        this.lastDonationDate = lastDonationDate;
    }
    public int getDonorId() { return donorId; }
    public void setDonorId(int donorId) { this.donorId = donorId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public LocalDate getLastDonationDate() { return lastDonationDate; }
    public void setLastDonationDate(LocalDate lastDonationDate) { this.lastDonationDate = lastDonationDate; }
}
