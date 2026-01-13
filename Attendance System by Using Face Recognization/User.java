package models;

/**
 * User Model Class
 * Represents a user in the Face Recognition Attendance System
 */
public class User {
    private int userId;
    private String fullName;
    private String email;
    private String username;
    private String password;
    private String registrationDate;
    private boolean isActive;
    private String faceData; // Path or reference to face recognition data
    
    // Constructors
    
    /**
     * Empty constructor
     */
    public User() {
    }
    
    /**
     * Constructor with all parameters
     */
    public User(int userId, String fullName, String email, String username, 
                String password, String registrationDate, boolean isActive) {
        this.userId = userId;
        this.fullName = fullName;
        this.email = email;
        this.username = username;
        this.password = password;
        this.registrationDate = registrationDate;
        this.isActive = isActive;
    }
    
    /**
     * Constructor for registration (without userId and registration date)
     */
    public User(String fullName, String email, String username, String password) {
        this.fullName = fullName;
        this.email = email;
        this.username = username;
        this.password = password;
        this.isActive = true;
    }
    
    // Getters and Setters
    
    public int getUserId() {
        return userId;
    }
    
    public void setUserId(int userId) {
        this.userId = userId;
    }
    
    public String getFullName() {
        return fullName;
    }
    
    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getPassword() {
        return password;
    }
    
    public void setPassword(String password) {
        this.password = password;
    }
    
    public String getRegistrationDate() {
        return registrationDate;
    }
    
    public void setRegistrationDate(String registrationDate) {
        this.registrationDate = registrationDate;
    }
    
    public boolean isActive() {
        return isActive;
    }
    
    public void setActive(boolean active) {
        isActive = active;
    }
    
    public String getFaceData() {
        return faceData;
    }
    
    public void setFaceData(String faceData) {
        this.faceData = faceData;
    }
    
    /**
     * toString method for debugging
     */
    @Override
    public String toString() {
        return "User{" +
                "userId=" + userId +
                ", fullName='" + fullName + '\'' +
                ", email='" + email + '\'' +
                ", username='" + username + '\'' +
                ", registrationDate='" + registrationDate + '\'' +
                ", isActive=" + isActive +
                '}';
    }
}
