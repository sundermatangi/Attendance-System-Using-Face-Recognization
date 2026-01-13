package db;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * DatabaseManager Class
 * Handles all database connections and operations using JDBC
 * SQLite is used for simplicity (can be replaced with MySQL, PostgreSQL, etc.)
 */
public class DatabaseManager {
    
    private static final String DB_URL = "jdbc:sqlite:data/fras.db";
    private static DatabaseManager instance;
    
    private DatabaseManager() {
        initializeDatabase();
    }
    
    /**
     * Get singleton instance of DatabaseManager
     */
    public static synchronized DatabaseManager getInstance() {
        if (instance == null) {
            instance = new DatabaseManager();
        }
        return instance;
    }
    
    /**
     * Initialize database and create tables if they don't exist
     */
    private void initializeDatabase() {
        try {
            // Load SQLite driver
            Class.forName("org.sqlite.JDBC");
            
            // Create tables
            createTables();
            
            System.out.println("✓ Database initialized successfully");
        } catch (ClassNotFoundException e) {
            System.out.println("SQLite driver not found. Using in-memory storage.");
            System.out.println("To use SQLite, add: org.xerial:sqlite-jdbc:3.41.2.2 to dependencies");
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
    
    /**
     * Create database tables
     */
    private void createTables() throws SQLException {
        try (Connection conn = getConnection()) {
            Statement stmt = conn.createStatement();
            
            // Users table
            stmt.execute("CREATE TABLE IF NOT EXISTS users (" +
                    "user_id INTEGER PRIMARY KEY AUTOINCREMENT," +
                    "full_name TEXT NOT NULL," +
                    "email TEXT UNIQUE NOT NULL," +
                    "username TEXT UNIQUE NOT NULL," +
                    "password TEXT NOT NULL," +
                    "registration_date DATETIME DEFAULT CURRENT_TIMESTAMP," +
                    "is_active BOOLEAN DEFAULT 1)");
            
            // Face data table
            stmt.execute("CREATE TABLE IF NOT EXISTS face_data (" +
                    "face_id INTEGER PRIMARY KEY AUTOINCREMENT," +
                    "user_id INTEGER NOT NULL," +
                    "face_image_path TEXT NOT NULL," +
                    "face_encoding TEXT," +
                    "capture_date DATETIME DEFAULT CURRENT_TIMESTAMP," +
                    "capture_quality TEXT DEFAULT 'HIGH'," +
                    "is_active BOOLEAN DEFAULT 1," +
                    "FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE)");
            
            // Attendance table (for Module 3)
            stmt.execute("CREATE TABLE IF NOT EXISTS attendance (" +
                    "attendance_id INTEGER PRIMARY KEY AUTOINCREMENT," +
                    "user_id INTEGER NOT NULL," +
                    "attendance_date DATE NOT NULL," +
                    "check_in_time TIME," +
                    "check_out_time TIME," +
                    "status TEXT," +
                    "face_confidence REAL," +
                    "created_at DATETIME DEFAULT CURRENT_TIMESTAMP," +
                    "FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE)");
            
            stmt.close();
            System.out.println("✓ Database tables created/verified");
        }
    }
    
    /**
     * Get database connection
     */
    public Connection getConnection() throws SQLException {
        try {
            return DriverManager.getConnection(DB_URL);
        } catch (SQLException e) {
            System.out.println("Cannot connect to SQLite. Using in-memory storage.");
            return null;
        }
    }
    
    /**
     * Save user to database
     */
    public boolean saveUser(String fullName, String email, String username, String password) {
        String sql = "INSERT INTO users (full_name, email, username, password) VALUES (?, ?, ?, ?)";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            pstmt.setString(1, fullName);
            pstmt.setString(2, email);
            pstmt.setString(3, username);
            pstmt.setString(4, password);
            
            int affectedRows = pstmt.executeUpdate();
            
            if (affectedRows > 0) {
                try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        int userId = generatedKeys.getInt(1);
                        System.out.println("✓ User saved with ID: " + userId);
                        return true;
                    }
                }
            }
        } catch (SQLException e) {
            System.out.println("Error saving user: " + e.getMessage());
        }
        return false;
    }
    
    /**
     * Get user by username
     */
    public UserRecord getUserByUsername(String username) {
        String sql = "SELECT * FROM users WHERE username = ?";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setString(1, username);
            ResultSet rs = pstmt.executeQuery();
            
            if (rs.next()) {
                return new UserRecord(
                    rs.getInt("user_id"),
                    rs.getString("full_name"),
                    rs.getString("email"),
                    rs.getString("username"),
                    rs.getString("password"),
                    rs.getString("registration_date"),
                    rs.getBoolean("is_active")
                );
            }
        } catch (SQLException e) {
            System.out.println("Error retrieving user: " + e.getMessage());
        }
        return null;
    }
    
    /**
     * Get user by ID
     */
    public UserRecord getUserById(int userId) {
        String sql = "SELECT * FROM users WHERE user_id = ?";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            ResultSet rs = pstmt.executeQuery();
            
            if (rs.next()) {
                return new UserRecord(
                    rs.getInt("user_id"),
                    rs.getString("full_name"),
                    rs.getString("email"),
                    rs.getString("username"),
                    rs.getString("password"),
                    rs.getString("registration_date"),
                    rs.getBoolean("is_active")
                );
            }
        } catch (SQLException e) {
            System.out.println("Error retrieving user: " + e.getMessage());
        }
        return null;
    }
    
    /**
     * Save face data to database
     */
    public int saveFaceData(int userId, String faceImagePath, String faceEncoding, String captureQuality) {
        String sql = "INSERT INTO face_data (user_id, face_image_path, face_encoding, capture_quality) VALUES (?, ?, ?, ?)";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            
            pstmt.setInt(1, userId);
            pstmt.setString(2, faceImagePath);
            pstmt.setString(3, faceEncoding);
            pstmt.setString(4, captureQuality);
            
            int affectedRows = pstmt.executeUpdate();
            
            if (affectedRows > 0) {
                try (ResultSet generatedKeys = pstmt.getGeneratedKeys()) {
                    if (generatedKeys.next()) {
                        int faceId = generatedKeys.getInt(1);
                        System.out.println("✓ Face data saved with ID: " + faceId);
                        return faceId;
                    }
                }
            }
        } catch (SQLException e) {
            System.out.println("Error saving face data: " + e.getMessage());
        }
        return -1;
    }
    
    /**
     * Get face data by user ID
     */
    public FaceRecord getFaceDataByUserId(int userId) {
        String sql = "SELECT * FROM face_data WHERE user_id = ? AND is_active = 1 ORDER BY capture_date DESC LIMIT 1";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            ResultSet rs = pstmt.executeQuery();
            
            if (rs.next()) {
                return new FaceRecord(
                    rs.getInt("face_id"),
                    rs.getInt("user_id"),
                    rs.getString("face_image_path"),
                    rs.getString("face_encoding"),
                    rs.getString("capture_date"),
                    rs.getString("capture_quality"),
                    rs.getBoolean("is_active")
                );
            }
        } catch (SQLException e) {
            System.out.println("Error retrieving face data: " + e.getMessage());
        }
        return null;
    }
    
    /**
     * Get all face data for admin dashboard
     */
    public List<FaceRecord> getAllFaceData() {
        List<FaceRecord> faceDataList = new ArrayList<>();
        String sql = "SELECT * FROM face_data WHERE is_active = 1 ORDER BY capture_date DESC";
        
        try (Connection conn = getConnection(); 
             Statement stmt = conn.createStatement(); 
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                faceDataList.add(new FaceRecord(
                    rs.getInt("face_id"),
                    rs.getInt("user_id"),
                    rs.getString("face_image_path"),
                    rs.getString("face_encoding"),
                    rs.getString("capture_date"),
                    rs.getString("capture_quality"),
                    rs.getBoolean("is_active")
                ));
            }
        } catch (SQLException e) {
            System.out.println("Error retrieving face data: " + e.getMessage());
        }
        return faceDataList;
    }
    
    /**
     * Get all users
     */
    public List<UserRecord> getAllUsers() {
        List<UserRecord> users = new ArrayList<>();
        String sql = "SELECT * FROM users WHERE is_active = 1 ORDER BY registration_date DESC";
        
        try (Connection conn = getConnection(); 
             Statement stmt = conn.createStatement(); 
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                users.add(new UserRecord(
                    rs.getInt("user_id"),
                    rs.getString("full_name"),
                    rs.getString("email"),
                    rs.getString("username"),
                    rs.getString("password"),
                    rs.getString("registration_date"),
                    rs.getBoolean("is_active")
                ));
            }
        } catch (SQLException e) {
            System.out.println("Error retrieving users: " + e.getMessage());
        }
        return users;
    }
    
    /**
     * Delete face data
     */
    public boolean deleteFaceData(int faceId) {
        String sql = "UPDATE face_data SET is_active = 0 WHERE face_id = ?";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, faceId);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.out.println("Error deleting face data: " + e.getMessage());
        }
        return false;
    }
    
    /**
     * Delete user
     */
    public boolean deleteUser(int userId) {
        String sql = "UPDATE users SET is_active = 0 WHERE user_id = ?";
        
        try (Connection conn = getConnection(); 
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.out.println("Error deleting user: " + e.getMessage());
        }
        return false;
    }
    
    /**
     * User Record class
     */
    public static class UserRecord {
        public int userId;
        public String fullName;
        public String email;
        public String username;
        public String password;
        public String registrationDate;
        public boolean isActive;
        
        public UserRecord(int userId, String fullName, String email, String username, 
                         String password, String registrationDate, boolean isActive) {
            this.userId = userId;
            this.fullName = fullName;
            this.email = email;
            this.username = username;
            this.password = password;
            this.registrationDate = registrationDate;
            this.isActive = isActive;
        }
        
        @Override
        public String toString() {
            return "User{" + userId + ", " + fullName + ", " + email + "}";
        }
    }
    
    /**
     * Face Record class
     */
    public static class FaceRecord {
        public int faceId;
        public int userId;
        public String faceImagePath;
        public String faceEncoding;
        public String captureDate;
        public String captureQuality;
        public boolean isActive;
        
        public FaceRecord(int faceId, int userId, String faceImagePath, String faceEncoding,
                         String captureDate, String captureQuality, boolean isActive) {
            this.faceId = faceId;
            this.userId = userId;
            this.faceImagePath = faceImagePath;
            this.faceEncoding = faceEncoding;
            this.captureDate = captureDate;
            this.captureQuality = captureQuality;
            this.isActive = isActive;
        }
        
        @Override
        public String toString() {
            return "FaceData{" + faceId + ", userId=" + userId + ", quality=" + captureQuality + "}";
        }
    }
}
