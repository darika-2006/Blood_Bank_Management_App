package bloodbank;

import bloodbank.model.*;
import bloodbank.service.*;
import bloodbank.util.FileHandler;
import java.util.Scanner;

public class Main {

    // ── Helpers ──────────────────────────────────────────────────────────────

    /** Read a non-blank line; re-prompts if empty. */
    private static String readRequired(Scanner sc, String prompt) {
        while (true) {
            System.out.print(prompt);
            String value = sc.nextLine().trim();
            if (!value.isEmpty()) return value;
            System.out.println("Input cannot be empty. Please try again.");
        }
    }

    /** Read a positive integer; re-prompts on bad input. */
    private static int readInt(Scanner sc, String prompt) {
        while (true) {
            try {
                System.out.print(prompt);
                int value = Integer.parseInt(sc.nextLine().trim());
                if (value <= 0) { System.out.println("Please enter a positive number."); continue; }
                return value;
            } catch (NumberFormatException e) {
                System.out.println("Invalid input. Please enter a valid number.");
            }
        }
    }

    /** Read a 10-digit phone number; re-prompts on bad format. */
    private static String readPhone(Scanner sc, String prompt) {
        while (true) {
            System.out.print(prompt);
            String value = sc.nextLine().trim();
            if (value.matches("\\d{10}")) return value;
            System.out.println("Invalid phone number. Please enter exactly 10 digits (no spaces or dashes).");
        }
    }

    /** Read a LocalDate (YYYY-MM-DD); re-prompts on bad format. */
    private static java.time.LocalDate readDate(Scanner sc, String prompt) {
        while (true) {
            try {
                System.out.print(prompt);
                return java.time.LocalDate.parse(sc.nextLine().trim());
            } catch (java.time.format.DateTimeParseException e) {
                System.out.println("Invalid date format. Please use YYYY-MM-DD (e.g. 2025-06-15).");
            }
        }
    }

    // ── Sign-up handlers ─────────────────────────────────────────────────────

    private static void signUpAdmin(Scanner sc) {
        try {
            String username = readRequired(sc, "Enter username: ");
            String password = readRequired(sc, "Enter password: ");
            Admin admin = new Admin(username, password);
            UserService.addAdmin(admin);
            FileHandler.saveAdmin(admin);
            System.out.println("Admin registered successfully!\n");
        } catch (IllegalArgumentException e) {
            System.out.println("Registration failed: " + e.getMessage() + "\n");
        } catch (Exception e) {
            System.out.println("Unexpected error during admin registration: " + e.getMessage() + "\n");
        }
    }

    private static void signUpDonor(Scanner sc) {
        try {
            int donorId     = readInt(sc,      "Enter donor ID (number): ");
            String username = readRequired(sc,  "Enter username: ");
            String password = readRequired(sc,  "Enter password: ");
            String name     = readRequired(sc,  "Enter full name: ");
            int age         = readInt(sc,        "Enter age: ");
            String bg       = readRequired(sc,  "Enter blood group (e.g. A+, O-): ");
            String phone    = readPhone(sc,      "Enter contact number (10 digits): ");
            java.time.LocalDate date = readDate(sc, "Enter last donation date (YYYY-MM-DD): ");
            Donor donor = new Donor(donorId, username, password, name, age, bg, phone, date);
            DonorService.addDonor(donor);
            FileHandler.saveDonor(donor);
            System.out.println("Donor registered successfully!\n");
        } catch (IllegalArgumentException e) {
            System.out.println("Registration failed: " + e.getMessage() + "\n");
        } catch (Exception e) {
            System.out.println("Unexpected error during donor registration: " + e.getMessage() + "\n");
        }
    }

    private static void signUpHospital(Scanner sc) {
        try {
            String username      = readRequired(sc, "Enter username: ");
            String password      = readRequired(sc, "Enter password: ");
            String hospitalName  = readRequired(sc, "Enter hospital name: ");
            String phone         = readPhone(sc,    "Enter contact number (10 digits): ");
            Hospital hospital = new Hospital(username, password, hospitalName, phone);
            UserService.addHospital(hospital);
            FileHandler.saveHospital(hospital);
            System.out.println("Hospital registered successfully!\n");
        } catch (IllegalArgumentException e) {
            System.out.println("Registration failed: " + e.getMessage() + "\n");
        } catch (Exception e) {
            System.out.println("Unexpected error during hospital registration: " + e.getMessage() + "\n");
        }
    }

    // ── Role menus ───────────────────────────────────────────────────────────

    private static void adminMenu(Scanner sc, boolean[] loggedIn) {
        System.out.println("\n--- Admin Menu ---");
        System.out.println("1. View Donors");
        System.out.println("2. View Inventory");
        System.out.println("3. View Requests");
        System.out.println("4. Add Blood to Inventory");
        System.out.println("5. Logout");
        System.out.print("Enter choice: ");
        String ch = sc.nextLine().trim();
        switch (ch) {
            case "1" -> {
                System.out.println("--- Donor List ---");
                if (DonorService.getDonors().isEmpty()) {
                    System.out.println("No donors registered yet.");
                } else {
                    for (Donor d : DonorService.getDonors()) {
                        System.out.printf("ID: %d | Name: %s | Blood: %s | Age: %d | Contact: %s | Last Donation: %s%n",
                            d.getDonorId(), d.getName(), d.getBloodGroup(), d.getAge(), d.getContactNumber(), d.getLastDonationDate());
                    }
                }
            }
            case "2" -> {
                System.out.println("--- Inventory ---");
                if (InventoryService.getInventory().isEmpty()) {
                    System.out.println("Inventory is empty.");
                } else {
                    for (BloodUnit bu : InventoryService.getInventory().values()) {
                        System.out.printf("Blood: %s | Units: %d | Expiry: %s | Quality: %s%n",
                            bu.getBloodGroup(), bu.getUnitsAvailable(), bu.getExpiryDate(), bu.getQualityStatus());
                        if (bu.getUnitsAvailable() <= 2)
                            new bloodbank.service.NotificationService().lowStockAlert(bu.getBloodGroup());
                        if (bu.getExpiryDate().isBefore(java.time.LocalDate.now().plusDays(7)))
                            new bloodbank.service.NotificationService().expiryWarning(bu.getBloodGroup());
                    }
                }
            }
            case "3" -> {
                System.out.println("--- Request History ---");
                if (RequestService.getRequestHistory().isEmpty()) {
                    System.out.println("No requests yet.");
                } else {
                    for (String req : RequestService.getRequestHistory()) System.out.println(req);
                }
            }
            case "4" -> {
                try {
                    String bg       = readRequired(sc, "Enter blood group: ");
                    int units       = readInt(sc,      "Enter units available: ");
                    java.time.LocalDate expiry = readDate(sc, "Enter expiry date (YYYY-MM-DD): ");
                    String quality  = readRequired(sc, "Enter quality status (e.g. Good): ");
                    InventoryService.addBloodUnit(new BloodUnit(bg, units, expiry, quality));
                    System.out.println("Blood unit added to inventory.\n");
                } catch (Exception e) {
                    System.out.println("Error adding blood unit: " + e.getMessage() + "\n");
                }
            }
            case "5" -> loggedIn[0] = false;
            default  -> System.out.println("Invalid choice. Try again.\n");
        }
    }

    private static void donorMenu(Scanner sc, User user, boolean[] loggedIn) {
        System.out.println("\n--- Donor Menu ---");
        System.out.println("1. View Profile");
        System.out.println("2. Donate Blood");
        System.out.println("3. Logout");
        System.out.print("Enter choice: ");
        String ch = sc.nextLine().trim();
        switch (ch) {
            case "1" -> {
                try {
                    Donor d = (Donor) user;
                    System.out.println("--- Your Profile ---");
                    System.out.printf("ID: %d | Name: %s | Blood: %s | Age: %d | Contact: %s | Last Donation: %s%n",
                        d.getDonorId(), d.getName(), d.getBloodGroup(), d.getAge(), d.getContactNumber(), d.getLastDonationDate());
                    new bloodbank.service.NotificationService().donationReminder(d.getName());
                } catch (ClassCastException e) {
                    System.out.println("Error: unable to load donor profile.");
                }
            }
            case "2" -> {
                try {
                    Donor d = (Donor) user;

                    // ── Eligibility check ──────────────────────────────────
                    String reason = DonorService.eligibilityReason(d);
                    if (reason != null) {
                        System.out.println("[NOT ELIGIBLE] " + reason + "\n");
                        break;
                    }

                    // ── Collect donation details ───────────────────────────
                    System.out.println("--- Donate Blood ---");
                    System.out.println("Your blood group: " + d.getBloodGroup());
                    int units = readInt(sc, "Enter number of units to donate: ");
                    java.time.LocalDate expiry = readDate(sc, "Enter expiry date of donated blood (YYYY-MM-DD): ");
                    String quality = readRequired(sc, "Enter quality status (e.g. Good, Excellent): ");

                    // ── Record in inventory ────────────────────────────────
                    InventoryService.recordDonation(d.getBloodGroup(), units, expiry, quality);

                    // ── Update donor's last donation date ──────────────────
                    d.setLastDonationDate(java.time.LocalDate.now());

                    // ── Persist everything ─────────────────────────────────
                    FileHandler.saveDonation(d, d.getBloodGroup(), units);

                    System.out.println("Thank you, " + d.getName() + "! Your donation of "
                            + units + " unit(s) of " + d.getBloodGroup()
                            + " blood has been recorded.\n");
                } catch (ClassCastException e) {
                    System.out.println("Error: user is not a donor account.\n");
                } catch (IllegalArgumentException e) {
                    System.out.println("Donation failed: " + e.getMessage() + "\n");
                } catch (Exception e) {
                    System.out.println("Unexpected error during donation: " + e.getMessage() + "\n");
                }
            }
            case "3" -> loggedIn[0] = false;
            default  -> System.out.println("Invalid choice. Try again.\n");
        }
    }

    private static void hospitalMenu(Scanner sc, User user, boolean[] loggedIn) {
        System.out.println("\n--- Hospital Menu ---");
        System.out.println("1. Request Blood");
        System.out.println("2. View Request History");
        System.out.println("3. Logout");
        System.out.print("Enter choice: ");
        String ch = sc.nextLine().trim();
        switch (ch) {
            case "1" -> {
                try {
                    String bg = readRequired(sc, "Enter blood group needed: ");
                    int units = readInt(sc,       "Enter units needed: ");
                    RequestService.requestBlood((Hospital) user, bg, units);
                    System.out.println("Request approved. Inventory updated.\n");
                } catch (bloodbank.util.BloodNotAvailableException e) {
                    System.out.println("[ERROR] " + e.getMessage() + "\n");
                } catch (ClassCastException e) {
                    System.out.println("Error: user is not a hospital account.\n");
                } catch (Exception e) {
                    System.out.println("Unexpected error during blood request: " + e.getMessage() + "\n");
                }
            }
            case "2" -> {
                System.out.println("--- Request History ---");
                if (RequestService.getRequestHistory().isEmpty()) {
                    System.out.println("No requests yet.");
                } else {
                    for (String req : RequestService.getRequestHistory()) System.out.println(req);
                }
            }
            case "3" -> loggedIn[0] = false;
            default  -> System.out.println("Invalid choice. Try again.\n");
        }
    }

    // ── Main ─────────────────────────────────────────────────────────────────

    public static void main(String[] args) {
        try (Scanner scanner = new Scanner(System.in)) {
            // ── Create data/ folder + files, then load saved data ──
            FileHandler.init();
            FileHandler.loadAll();
            System.out.println("[System] Data directory ready. Previous records loaded.\n");
            while (true) {
                System.out.println("\n===== BLOOD BANK SYSTEM =====");
                System.out.println("1. Sign Up");
                System.out.println("2. Login");
                System.out.println("3. Exit");
                System.out.print("Enter choice: ");
                String choice = scanner.nextLine().trim();
                switch (choice) {
                    case "1" -> {
                        System.out.println("\nSelect role to sign up:");
                        System.out.println("1. Admin");
                        System.out.println("2. Donor");
                        System.out.println("3. Hospital");
                        System.out.print("Enter choice: ");
                        String roleChoice = scanner.nextLine().trim();
                        switch (roleChoice) {
                            case "1" -> signUpAdmin(scanner);
                            case "2" -> signUpDonor(scanner);
                            case "3" -> signUpHospital(scanner);
                            default  -> System.out.println("Invalid role choice.\n");
                        }
                    }
                    case "2" -> {
                        try {
                            String username = readRequired(scanner, "Username: ");
                            String password = readRequired(scanner, "Password: ");
                            User user = UserService.authenticate(username, password);
                            if (user == null) {
                                System.out.println("Invalid credentials. Try again.\n");
                            } else {
                                System.out.println("Welcome, " + user.getRole() + "!");
                                boolean[] loggedIn = {true};
                                while (loggedIn[0]) {
                                    switch (user.getRole()) {
                                        case "Admin"    -> adminMenu(scanner, loggedIn);
                                        case "Donor"    -> donorMenu(scanner, user, loggedIn);
                                        case "Hospital" -> hospitalMenu(scanner, user, loggedIn);
                                        default -> {
                                            System.out.println("Unknown role. Logging out.");
                                            loggedIn[0] = false;
                                        }
                                    }
                                }
                                System.out.println("Logged out.\n");
                            }
                        } catch (Exception e) {
                            System.out.println("Unexpected login error: " + e.getMessage() + "\n");
                        }
                    }
                    case "3" -> {
                        System.out.println("Exiting. Goodbye!");
                        return;
                    }
                    default -> System.out.println("Invalid choice. Try again.\n");
                }
            }
        } catch (Exception e) {
            System.out.println("Fatal error: " + e.getMessage());
        }
    }
}


