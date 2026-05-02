package bloodbank.model;

public class Hospital extends User {
    private String hospitalName;
    private String contactNumber;

    public Hospital(String username, String password, String hospitalName, String contactNumber) {
        super(username, password, "Hospital");
        this.hospitalName = hospitalName;
        this.contactNumber = contactNumber;
    }
    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
}
