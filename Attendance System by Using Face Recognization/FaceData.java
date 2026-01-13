package models;

/**
 * FaceData Model Class
 * Stores facial recognition data for each user
 */
public class FaceData {
    private int faceDataId;
    private int userId;
    private String faceImagePath;
    private String faceEncoding; // Vector representation of face (for recognition)
    private String captureDate;
    private String captureQuality; // HIGH, MEDIUM, LOW
    private boolean isActive;
    
    // Constructors
    
    public FaceData() {
    }
    
    public FaceData(int userId, String faceImagePath, String faceEncoding) {
        this.userId = userId;
        this.faceImagePath = faceImagePath;
        this.faceEncoding = faceEncoding;
        this.isActive = true;
        this.captureQuality = "HIGH";
    }
    
    public FaceData(int userId, String faceImagePath, String faceEncoding, 
                    String captureDate, String captureQuality) {
        this.userId = userId;
        this.faceImagePath = faceImagePath;
        this.faceEncoding = faceEncoding;
        this.captureDate = captureDate;
        this.captureQuality = captureQuality;
        this.isActive = true;
    }
    
    // Getters and Setters
    
    public int getFaceDataId() {
        return faceDataId;
    }
    
    public void setFaceDataId(int faceDataId) {
        this.faceDataId = faceDataId;
    }
    
    public int getUserId() {
        return userId;
    }
    
    public void setUserId(int userId) {
        this.userId = userId;
    }
    
    public String getFaceImagePath() {
        return faceImagePath;
    }
    
    public void setFaceImagePath(String faceImagePath) {
        this.faceImagePath = faceImagePath;
    }
    
    public String getFaceEncoding() {
        return faceEncoding;
    }
    
    public void setFaceEncoding(String faceEncoding) {
        this.faceEncoding = faceEncoding;
    }
    
    public String getCaptureDate() {
        return captureDate;
    }
    
    public void setCaptureDate(String captureDate) {
        this.captureDate = captureDate;
    }
    
    public String getCaptureQuality() {
        return captureQuality;
    }
    
    public void setCaptureQuality(String captureQuality) {
        this.captureQuality = captureQuality;
    }
    
    public boolean isActive() {
        return isActive;
    }
    
    public void setActive(boolean active) {
        isActive = active;
    }
    
    @Override
    public String toString() {
        return "FaceData{" +
                "faceDataId=" + faceDataId +
                ", userId=" + userId +
                ", faceImagePath='" + faceImagePath + '\'' +
                ", captureDate='" + captureDate + '\'' +
                ", captureQuality='" + captureQuality + '\'' +
                ", isActive=" + isActive +
                '}';
    }
}
