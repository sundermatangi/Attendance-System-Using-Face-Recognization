package controllers;

import models.User;
import utils.ValidationUtils;
import java.util.ArrayList;
import java.util.List;

/**
 * UserController Class
 * Handles user registration and login operations
 */
public class UserController {
    
    // In-memory database for demonstration (replace with actual database)
    private static List<User> users = new ArrayList<>();
    private static int userIdCounter = 1;
    
    /**
     * Register a new user
     * @param fullName user's full name
     * @param email user's email
     * @param username user's username (letters only)
     * @param password user's password (digits only)
     * @return UserResponse object with success/error status
     */
    public UserResponse registerUser(String fullName, String email, 
                                     String username, String password) {
        
        // Validate inputs
        if (!ValidationUtils.isValidFullName(fullName)) {
            return new UserResponse(false, "Invalid full name. Must be 3-50 characters.");
        }
        
        if (!ValidationUtils.isValidEmail(email)) {
            return new UserResponse(false, "Invalid email format.");
        }
        
        if (!ValidationUtils.isValidUsername(username)) {
            return new UserResponse(false, 
                "Invalid username. Must contain only letters (3-20 characters).");
        }
        
        if (!ValidationUtils.isValidPassword(password)) {
            return new UserResponse(false, 
                "Invalid password. Must contain only digits (4-10 characters).");
        }
        
        // Check if username already exists
        if (userExists(username)) {
            return new UserResponse(false, "Username already exists. Please choose another.");
        }
        
        // Check if email already exists
        if (emailExists(email)) {
            return new UserResponse(false, "Email already registered. Please use another.");
        }
        
        // Create new user
        User newUser = new User(fullName, email, username, password);
        newUser.setUserId(userIdCounter++);
        newUser.setRegistrationDate(java.time.LocalDateTime.now().toString());
        
        users.add(newUser);
        
        return new UserResponse(true, "User registered successfully.", newUser);
    }
    
    /**
     * Login user
     * @param username user's username
     * @param password user's password
     * @return UserResponse object with success/error status
     */
    public UserResponse loginUser(String username, String password) {
        
        // Validate inputs
        if (!ValidationUtils.isValidUsername(username)) {
            return new UserResponse(false, "Invalid username format.");
        }
        
        if (!ValidationUtils.isValidPassword(password)) {
            return new UserResponse(false, "Invalid password format.");
        }
        
        // Find user by username
        User user = findUserByUsername(username);
        
        if (user == null) {
            return new UserResponse(false, "Username not found.");
        }
        
        // Check password
        if (!user.getPassword().equals(password)) {
            return new UserResponse(false, "Incorrect password.");
        }
        
        // Check if user is active
        if (!user.isActive()) {
            return new UserResponse(false, "User account is inactive.");
        }
        
        return new UserResponse(true, "Login successful.", user);
    }
    
    /**
     * Find user by username
     * @param username the username to search for
     * @return User object if found, null otherwise
     */
    public User findUserByUsername(String username) {
        for (User user : users) {
            if (user.getUsername().equalsIgnoreCase(username)) {
                return user;
            }
        }
        return null;
    }
    
    /**
     * Find user by user ID
     * @param userId the user ID to search for
     * @return User object if found, null otherwise
     */
    public User findUserById(int userId) {
        for (User user : users) {
            if (user.getUserId() == userId) {
                return user;
            }
        }
        return null;
    }
    
    /**
     * Check if username already exists
     * @param username the username to check
     * @return true if exists, false otherwise
     */
    private boolean userExists(String username) {
        return findUserByUsername(username) != null;
    }
    
    /**
     * Check if email already exists
     * @param email the email to check
     * @return true if exists, false otherwise
     */
    private boolean emailExists(String email) {
        for (User user : users) {
            if (user.getEmail().equalsIgnoreCase(email)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * Get all users
     * @return List of all users
     */
    public List<User> getAllUsers() {
        return new ArrayList<>(users);
    }
    
    /**
     * Update user information
     * @param userId the user ID to update
     * @param fullName new full name
     * @param email new email
     * @return UserResponse object with success/error status
     */
    public UserResponse updateUser(int userId, String fullName, String email) {
        User user = findUserById(userId);
        
        if (user == null) {
            return new UserResponse(false, "User not found.");
        }
        
        if (!ValidationUtils.isValidFullName(fullName)) {
            return new UserResponse(false, "Invalid full name.");
        }
        
        if (!ValidationUtils.isValidEmail(email)) {
            return new UserResponse(false, "Invalid email.");
        }
        
        user.setFullName(fullName);
        user.setEmail(email);
        
        return new UserResponse(true, "User updated successfully.", user);
    }
    
    /**
     * Delete user account
     * @param userId the user ID to delete
     * @return UserResponse object with success/error status
     */
    public UserResponse deleteUser(int userId) {
        User user = findUserById(userId);
        
        if (user == null) {
            return new UserResponse(false, "User not found.");
        }
        
        users.remove(user);
        
        return new UserResponse(true, "User account deleted successfully.");
    }
    
    /**
     * Inner class for API responses
     */
    public static class UserResponse {
        public boolean success;
        public String message;
        public User user;
        
        public UserResponse(boolean success, String message) {
            this.success = success;
            this.message = message;
            this.user = null;
        }
        
        public UserResponse(boolean success, String message, User user) {
            this.success = success;
            this.message = message;
            this.user = user;
        }
        
        @Override
        public String toString() {
            return "UserResponse{" +
                    "success=" + success +
                    ", message='" + message + '\'' +
                    ", user=" + user +
                    '}';
        }
    }
}
