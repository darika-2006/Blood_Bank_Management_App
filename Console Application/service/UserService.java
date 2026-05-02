package bloodbank.service;

import bloodbank.model.Admin;
import bloodbank.model.Hospital;
import bloodbank.model.User;
import java.util.ArrayList;

public class UserService {
    private static final ArrayList<Admin> admins = new ArrayList<>();
    private static final ArrayList<Hospital> hospitals = new ArrayList<>();

    public static ArrayList<Admin> getAdmins() { return admins; }
    public static ArrayList<Hospital> getHospitals() { return hospitals; }

    public static void addAdmin(Admin admin) {
        if (admin == null) throw new IllegalArgumentException("Admin cannot be null.");
        for (Admin a : admins) {
            if (a.getUsername().equalsIgnoreCase(admin.getUsername()))
                throw new IllegalArgumentException("Admin username '" + admin.getUsername() + "' already exists.");
        }
        admins.add(admin);
    }

    public static void addHospital(Hospital hospital) {
        if (hospital == null) throw new IllegalArgumentException("Hospital cannot be null.");
        for (Hospital h : hospitals) {
            if (h.getUsername().equalsIgnoreCase(hospital.getUsername()))
                throw new IllegalArgumentException("Hospital username '" + hospital.getUsername() + "' already exists.");
        }
        hospitals.add(hospital);
    }

    public static User authenticate(String username, String password) {
        if (username == null || password == null)
            throw new IllegalArgumentException("Username and password cannot be null.");
        for (Admin admin : admins) {
            if (admin.getUsername().equals(username) && admin.getPassword().equals(password))
                return admin;
        }
        for (Hospital hospital : hospitals) {
            if (hospital.getUsername().equals(username) && hospital.getPassword().equals(password))
                return hospital;
        }
        for (bloodbank.model.Donor donor : DonorService.getDonors()) {
            if (donor.getUsername().equals(username) && donor.getPassword().equals(password))
                return donor;
        }
        return null;
    }
}
