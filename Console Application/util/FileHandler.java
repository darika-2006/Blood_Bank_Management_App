package bloodbank.util;

import java.io.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Handles reading and writing to separate category-based .txt files.
 *
 * Files created:
 *   data/donors.txt         – donor registrations
 *   data/admins.txt         – admin registrations
 *   data/hospitals.txt      – hospital registrations
 *   data/inventory.txt      – blood inventory records
 *   data/requests.txt       – blood request records
 *   data/activity_log.txt   – timestamped activity log for every action
 */
public class FileHandler {

    // ── File paths ────────────────────────────────────────────────────────────
    public static final String DIR          = "data";
    public static final String DONORS_FILE      = DIR + "/donors.txt";
    public static final String ADMINS_FILE      = DIR + "/admins.txt";
    public static final String HOSPITALS_FILE   = DIR + "/hospitals.txt";
    public static final String INVENTORY_FILE   = DIR + "/inventory.txt";
    public static final String REQUESTS_FILE    = DIR + "/requests.txt";
    public static final String ACTIVITY_FILE    = DIR + "/activity_log.txt";

    private static final DateTimeFormatter TIMESTAMP_FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    // ── Initialise data directory ─────────────────────────────────────────────
    public static void init() {
        try {
            // Always create data/ relative to where the JVM was launched from
            File dataDir = new File(DIR).getAbsoluteFile();
            if (!dataDir.exists()) {
                dataDir.mkdirs();
            }
            // Create each file if it does not exist yet
            for (String f : new String[]{DONORS_FILE, ADMINS_FILE, HOSPITALS_FILE,
                                         INVENTORY_FILE, REQUESTS_FILE, ACTIVITY_FILE}) {
                File file = new File(f).getAbsoluteFile();
                if (!file.exists()) {
                    file.getParentFile().mkdirs(); // ensure parent exists
                    file.createNewFile();
                }
            }
        } catch (IOException e) {
            System.out.println("[FileHandler] Could not initialise data directory: " + e.getMessage());
        }
    }

    // ── Generic append ────────────────────────────────────────────────────────
    public static void append(String filePath, String line) {
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath, true))) {
            bw.write(line);
            bw.newLine();
        } catch (IOException e) {
            System.out.println("[FileHandler] Error writing to " + filePath + ": " + e.getMessage());
        }
    }

    // ── Generic read all lines ────────────────────────────────────────────────
    public static List<String> readAll(String filePath) {
        List<String> lines = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new FileReader(filePath))) {
            String line;
            while ((line = br.readLine()) != null) {
                if (!line.trim().isEmpty()) lines.add(line);
            }
        } catch (IOException e) {
            System.out.println("[FileHandler] Error reading " + filePath + ": " + e.getMessage());
        }
        return lines;
    }

    // ── Overwrite (rewrite entire file) ──────────────────────────────────────
    public static void overwrite(String filePath, List<String> lines) {
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(filePath, false))) {
            for (String line : lines) {
                bw.write(line);
                bw.newLine();
            }
        } catch (IOException e) {
            System.out.println("[FileHandler] Error overwriting " + filePath + ": " + e.getMessage());
        }
    }

    // ── Category-specific writers ─────────────────────────────────────────────

    /** Save a donor record. Format: ID|username|password|name|age|bloodGroup|contact|lastDonation */
    public static void saveDonor(bloodbank.model.Donor d) {
        String line = d.getDonorId() + "|" + d.getUsername() + "|" + d.getPassword() + "|"
                + d.getName() + "|" + d.getAge() + "|" + d.getBloodGroup() + "|"
                + d.getContactNumber() + "|" + d.getLastDonationDate();
        append(DONORS_FILE, line);
        log("DONOR REGISTERED: ID=" + d.getDonorId() + " Name=" + d.getName()
                + " BloodGroup=" + d.getBloodGroup());
    }

    /** Save an admin record. Format: username|password */
    public static void saveAdmin(bloodbank.model.Admin a) {
        String line = a.getUsername() + "|" + a.getPassword();
        append(ADMINS_FILE, line);
        log("ADMIN REGISTERED: username=" + a.getUsername());
    }

    /** Save a hospital record. Format: username|password|hospitalName|contact */
    public static void saveHospital(bloodbank.model.Hospital h) {
        String line = h.getUsername() + "|" + h.getPassword() + "|"
                + h.getHospitalName() + "|" + h.getContactNumber();
        append(HOSPITALS_FILE, line);
        log("HOSPITAL REGISTERED: username=" + h.getUsername()
                + " HospitalName=" + h.getHospitalName());
    }

    /** Save / overwrite full inventory. Format: bloodGroup|units|expiry|quality */
    public static void saveInventory(java.util.HashMap<String, bloodbank.model.BloodUnit> inventory) {
        List<String> lines = new ArrayList<>();
        for (bloodbank.model.BloodUnit bu : inventory.values()) {
            lines.add(bu.getBloodGroup() + "|" + bu.getUnitsAvailable() + "|"
                    + bu.getExpiryDate() + "|" + bu.getQualityStatus());
        }
        overwrite(INVENTORY_FILE, lines);
        log("INVENTORY UPDATED: " + inventory.size() + " blood group(s) saved.");
    }

    /** Append a blood request record. */
    public static void saveRequest(String record) {
        append(REQUESTS_FILE, record);
        log("BLOOD REQUEST: " + record);
    }

    /**
     * Log a donation event and persist the updated inventory + donor record.
     *
     * @param donor      the donor who donated
     * @param bloodGroup blood group donated
     * @param units      units donated
     */
    public static void saveDonation(bloodbank.model.Donor donor, String bloodGroup, int units) {
        // Persist the full inventory (units were already updated in-memory)
        saveInventory(bloodbank.service.InventoryService.getInventory());

        // Rewrite donors.txt so the donor's lastDonationDate is current
        List<String> lines = new ArrayList<>();
        for (bloodbank.model.Donor d : bloodbank.service.DonorService.getDonors()) {
            lines.add(d.getDonorId() + "|" + d.getUsername() + "|" + d.getPassword() + "|"
                    + d.getName() + "|" + d.getAge() + "|" + d.getBloodGroup() + "|"
                    + d.getContactNumber() + "|" + d.getLastDonationDate());
        }
        overwrite(DONORS_FILE, lines);

        log("DONATION RECORDED: DonorID=" + donor.getDonorId()
                + " Name=" + donor.getName()
                + " BloodGroup=" + bloodGroup
                + " Units=" + units
                + " Date=" + donor.getLastDonationDate());
    }

    /** Write a timestamped entry to the activity log. */
    public static void log(String message) {
        String entry = "[" + LocalDateTime.now().format(TIMESTAMP_FMT) + "] " + message;
        append(ACTIVITY_FILE, entry);
    }

    // ── Display helpers ───────────────────────────────────────────────────────

    public static void printFile(String filePath, String title) {
        List<String> lines = readAll(filePath);
        System.out.println("--- " + title + " ---");
        if (lines.isEmpty()) {
            System.out.println("  (no records found)");
        } else {
            for (String l : lines) System.out.println("  " + l);
        }
        System.out.println();
    }

    // ── Load on startup ───────────────────────────────────────────────────────

    /**
     * Reads all saved data files and populates in-memory collections.
     * Called once at application startup so data persists across runs.
     */
    public static void loadAll() {
        loadAdmins();
        loadHospitals();
        loadDonors();
        loadInventory();
        loadRequests();
    }

    private static void loadAdmins() {
        for (String line : readAll(ADMINS_FILE)) {
            try {
                String[] p = line.split("\\|");
                bloodbank.service.UserService.addAdmin(new bloodbank.model.Admin(p[0], p[1]));
            } catch (Exception e) {
                // skip malformed line
            }
        }
    }

    private static void loadHospitals() {
        for (String line : readAll(HOSPITALS_FILE)) {
            try {
                String[] p = line.split("\\|");
                bloodbank.service.UserService.addHospital(
                    new bloodbank.model.Hospital(p[0], p[1], p[2], p[3]));
            } catch (Exception e) {
                // skip malformed line
            }
        }
    }

    private static void loadDonors() {
        for (String line : readAll(DONORS_FILE)) {
            try {
                String[] p = line.split("\\|");
                bloodbank.service.DonorService.addDonor(new bloodbank.model.Donor(
                    Integer.parseInt(p[0]), p[1], p[2], p[3],
                    Integer.parseInt(p[4]), p[5], p[6],
                    java.time.LocalDate.parse(p[7])));
            } catch (java.time.format.DateTimeParseException
                     | ArrayIndexOutOfBoundsException | IllegalArgumentException e) {
                // skip malformed or duplicate line
            }
        }
    }

    private static void loadInventory() {
        for (String line : readAll(INVENTORY_FILE)) {
            try {
                String[] p = line.split("\\|");
                bloodbank.service.InventoryService.addBloodUnit(new bloodbank.model.BloodUnit(
                    p[0], Integer.parseInt(p[1]),
                    java.time.LocalDate.parse(p[2]), p[3]));
            } catch (java.time.format.DateTimeParseException
                     | ArrayIndexOutOfBoundsException | IllegalArgumentException e) {
                
            }
        }
    }

    private static void loadRequests() {
        for (String line : readAll(REQUESTS_FILE)) {
            bloodbank.service.RequestService.getRequestHistory().add(line);
        }
    }
}
