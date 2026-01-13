package admin;

import db.DatabaseManager;
import db.DatabaseManager.UserRecord;
import db.DatabaseManager.FaceRecord;
import java.util.ArrayList;
import java.util.List;

/**
 * AdminDashboard Class
 * Manages face detection data and user information for administrative purposes
 */
public class AdminDashboard {
    
    private DatabaseManager dbManager;
    
    public AdminDashboard() {
        this.dbManager = DatabaseManager.getInstance();
    }
    
    /**
     * Get all registered users
     */
    public List<UserRecord> getAllRegisteredUsers() {
        return dbManager.getAllUsers();
    }
    
    /**
     * Get all captured face data
     */
    public List<FaceRecord> getAllCapturedFaces() {
        return dbManager.getAllFaceData();
    }
    
    /**
     * Get user by ID
     */
    public UserRecord getUserById(int userId) {
        return dbManager.getUserById(userId);
    }
    
    /**
     * Get face data for specific user
     */
    public FaceRecord getUserFaceData(int userId) {
        return dbManager.getFaceDataByUserId(userId);
    }
    
    /**
     * Get face statistics
     */
    public FaceStatistics getFaceStatistics() {
        List<UserRecord> allUsers = getAllRegisteredUsers();
        List<FaceRecord> allFaces = getAllCapturedFaces();
        
        int totalUsers = allUsers.size();
        int facesRegistered = allFaces.size();
        int usersWithFace = 0;
        
        for (UserRecord user : allUsers) {
            if (dbManager.getFaceDataByUserId(user.userId) != null) {
                usersWithFace++;
            }
        }
        
        double registrationPercentage = totalUsers > 0 ? 
            (double) facesRegistered / totalUsers * 100 : 0;
        
        return new FaceStatistics(totalUsers, facesRegistered, usersWithFace, registrationPercentage);
    }
    
    /**
     * View user details with face data
     */
    public UserDetails getUserDetails(int userId) {
        UserRecord user = getUserById(userId);
        if (user == null) {
            return null;
        }
        
        FaceRecord faceData = getUserFaceData(userId);
        
        return new UserDetails(user, faceData);
    }
    
    /**
     * Delete face data (soft delete)
     */
    public boolean removeFaceData(int faceId) {
        return dbManager.deleteFaceData(faceId);
    }
    
    /**
     * Delete user account (soft delete)
     */
    public boolean removeUser(int userId) {
        return dbManager.deleteUser(userId);
    }
    
    /**
     * Generate report of faces by quality
     */
    public QualityReport getQualityReport() {
        List<FaceRecord> allFaces = getAllCapturedFaces();
        
        int highQuality = 0;
        int mediumQuality = 0;
        int lowQuality = 0;
        
        for (FaceRecord face : allFaces) {
            switch (face.captureQuality.toUpperCase()) {
                case "HIGH":
                    highQuality++;
                    break;
                case "MEDIUM":
                    mediumQuality++;
                    break;
                case "LOW":
                    lowQuality++;
                    break;
            }
        }
        
        return new QualityReport(highQuality, mediumQuality, lowQuality);
    }
    
    /**
     * View all faces with user information
     */
    public List<FaceWithUserInfo> getAllFacesWithUserInfo() {
        List<FaceWithUserInfo> results = new ArrayList<>();
        List<FaceRecord> allFaces = getAllCapturedFaces();
        
        for (FaceRecord face : allFaces) {
            UserRecord user = getUserById(face.userId);
            if (user != null) {
                results.add(new FaceWithUserInfo(user, face));
            }
        }
        
        return results;
    }
    
    /**
     * Face Statistics class
     */
    public static class FaceStatistics {
        public int totalUsers;
        public int totalFacesRegistered;
        public int usersWithFace;
        public double registrationPercentage;
        
        public FaceStatistics(int totalUsers, int totalFacesRegistered, 
                             int usersWithFace, double registrationPercentage) {
            this.totalUsers = totalUsers;
            this.totalFacesRegistered = totalFacesRegistered;
            this.usersWithFace = usersWithFace;
            this.registrationPercentage = registrationPercentage;
        }
        
        @Override
        public String toString() {
            return "Statistics{\n" +
                    "  Total Users: " + totalUsers + "\n" +
                    "  Faces Registered: " + totalFacesRegistered + "\n" +
                    "  Users with Face: " + usersWithFace + "\n" +
                    "  Registration %: " + String.format("%.2f", registrationPercentage) + "%\n" +
                    "}";
        }
    }
    
    /**
     * User Details class (combines user and face data)
     */
    public static class UserDetails {
        public UserRecord user;
        public FaceRecord faceData;
        
        public UserDetails(UserRecord user, FaceRecord faceData) {
            this.user = user;
            this.faceData = faceData;
        }
        
        @Override
        public String toString() {
            StringBuilder sb = new StringBuilder();
            sb.append("=== USER DETAILS ===\n");
            sb.append("User ID: ").append(user.userId).append("\n");
            sb.append("Name: ").append(user.fullName).append("\n");
            sb.append("Email: ").append(user.email).append("\n");
            sb.append("Username: ").append(user.username).append("\n");
            sb.append("Registered: ").append(user.registrationDate).append("\n");
            
            if (faceData != null) {
                sb.append("\n=== FACE DATA ===\n");
                sb.append("Face ID: ").append(faceData.faceId).append("\n");
                sb.append("Captured: ").append(faceData.captureDate).append("\n");
                sb.append("Quality: ").append(faceData.captureQuality).append("\n");
                sb.append("Path: ").append(faceData.faceImagePath).append("\n");
            } else {
                sb.append("\n=== FACE DATA ===\n");
                sb.append("No face data registered\n");
            }
            
            return sb.toString();
        }
    }
    
    /**
     * Quality Report class
     */
    public static class QualityReport {
        public int highQuality;
        public int mediumQuality;
        public int lowQuality;
        
        public QualityReport(int highQuality, int mediumQuality, int lowQuality) {
            this.highQuality = highQuality;
            this.mediumQuality = mediumQuality;
            this.lowQuality = lowQuality;
        }
        
        @Override
        public String toString() {
            int total = highQuality + mediumQuality + lowQuality;
            return "Quality Report{\n" +
                    "  High Quality: " + highQuality + " (" + 
                    (total > 0 ? String.format("%.1f", (double)highQuality/total*100) : 0) + "%)\n" +
                    "  Medium Quality: " + mediumQuality + " (" + 
                    (total > 0 ? String.format("%.1f", (double)mediumQuality/total*100) : 0) + "%)\n" +
                    "  Low Quality: " + lowQuality + " (" + 
                    (total > 0 ? String.format("%.1f", (double)lowQuality/total*100) : 0) + "%)\n" +
                    "}";
        }
    }
    
    /**
     * Face with User Info class
     */
    public static class FaceWithUserInfo {
        public UserRecord user;
        public FaceRecord face;
        
        public FaceWithUserInfo(UserRecord user, FaceRecord face) {
            this.user = user;
            this.face = face;
        }
        
        @Override
        public String toString() {
            return String.format("[%s] %s (ID: %d) - Face Quality: %s - Captured: %s",
                    face.faceId, user.fullName, user.userId, face.captureQuality, face.captureDate);
        }
    }
}
