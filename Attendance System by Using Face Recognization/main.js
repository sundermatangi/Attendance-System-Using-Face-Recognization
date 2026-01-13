// ============================================
// FACE RECOGNITION ATTENDANCE SYSTEM - JS
// ============================================

/**
 * Toggle between login and register forms
 */
function toggleForms(event) {
    event.preventDefault();
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    loginForm.classList.toggle('hidden');
    registerForm.classList.toggle('hidden');
    
    // Clear form fields and error messages when switching
    clearFormErrors();
}

/**
 * Clear all form error messages
 */
function clearFormErrors() {
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(msg => msg.textContent = '');
}

/**
 * Validate username - should contain only letters
 */
function validateUsername(username) {
    const usernameRegex = /^[a-zA-Z]+$/;
    return usernameRegex.test(username);
}

/**
 * Validate password - should contain only digits
 */
function validatePassword(password) {
    const passwordRegex = /^[0-9]+$/;
    return passwordRegex.test(password);
}

/**
 * Validate email format
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Handle login form submission
 */
function handleLogin(event) {
    event.preventDefault();
    
    // Get form values
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    // Clear previous errors
    document.getElementById('loginUsernameError').textContent = '';
    document.getElementById('loginPasswordError').textContent = '';
    
    let isValid = true;
    
    // Validate username
    if (username === '') {
        document.getElementById('loginUsernameError').textContent = 'Username is required';
        isValid = false;
    } else if (!validateUsername(username)) {
        document.getElementById('loginUsernameError').textContent = 'Username should contain only letters (A-Z, a-z)';
        isValid = false;
    } else if (username.length < 3) {
        document.getElementById('loginUsernameError').textContent = 'Username must be at least 3 characters long';
        isValid = false;
    }
    
    // Validate password
    if (password === '') {
        document.getElementById('loginPasswordError').textContent = 'Password is required';
        isValid = false;
    } else if (!validatePassword(password)) {
        document.getElementById('loginPasswordError').textContent = 'Password should contain only digits (0-9)';
        isValid = false;
    } else if (password.length < 4) {
        document.getElementById('loginPasswordError').textContent = 'Password must be at least 4 digits long';
        isValid = false;
    }
    
    if (isValid) {
        // Submit login form
        submitLogin(username, password);
    }
}

/**
 * Handle registration form submission
 */
function handleRegister(event) {
    event.preventDefault();
    
    // Get form values
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value.trim();
    const agreeTerms = document.getElementById('registerFormElement').agreeTerms.checked;
    
    // Clear previous errors
    document.getElementById('fullNameError').textContent = '';
    document.getElementById('emailError').textContent = '';
    document.getElementById('registerUsernameError').textContent = '';
    document.getElementById('registerPasswordError').textContent = '';
    document.getElementById('confirmPasswordError').textContent = '';
    
    let isValid = true;
    
    // Validate full name
    if (fullName === '') {
        document.getElementById('fullNameError').textContent = 'Full name is required';
        isValid = false;
    } else if (fullName.length < 3) {
        document.getElementById('fullNameError').textContent = 'Full name must be at least 3 characters long';
        isValid = false;
    }
    
    // Validate email
    if (email === '') {
        document.getElementById('emailError').textContent = 'Email is required';
        isValid = false;
    } else if (!validateEmail(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address';
        isValid = false;
    }
    
    // Validate username
    if (username === '') {
        document.getElementById('registerUsernameError').textContent = 'Username is required';
        isValid = false;
    } else if (!validateUsername(username)) {
        document.getElementById('registerUsernameError').textContent = 'Username should contain only letters (A-Z, a-z)';
        isValid = false;
    } else if (username.length < 3) {
        document.getElementById('registerUsernameError').textContent = 'Username must be at least 3 characters long';
        isValid = false;
    } else if (username.length > 20) {
        document.getElementById('registerUsernameError').textContent = 'Username must not exceed 20 characters';
        isValid = false;
    }
    
    // Validate password
    if (password === '') {
        document.getElementById('registerPasswordError').textContent = 'Password is required';
        isValid = false;
    } else if (!validatePassword(password)) {
        document.getElementById('registerPasswordError').textContent = 'Password should contain only digits (0-9)';
        isValid = false;
    } else if (password.length < 4) {
        document.getElementById('registerPasswordError').textContent = 'Password must be at least 4 digits long';
        isValid = false;
    } else if (password.length > 10) {
        document.getElementById('registerPasswordError').textContent = 'Password must not exceed 10 digits';
        isValid = false;
    }
    
    // Validate confirm password
    if (confirmPassword === '') {
        document.getElementById('confirmPasswordError').textContent = 'Please confirm your password';
        isValid = false;
    } else if (password !== confirmPassword) {
        document.getElementById('confirmPasswordError').textContent = 'Passwords do not match';
        isValid = false;
    }
    
    // Check if user agrees to terms
    if (!agreeTerms) {
        isValid = false;
        alert('Please agree to the Terms and Conditions to proceed');
    }
    
    if (isValid) {
        // Submit registration form
        submitRegistration(fullName, email, username, password);
    }
}

/**
 * Submit login form to backend
 */
function submitLogin(username, password) {
    console.log('Submitting login:', { username, password });
    
    // Simulate successful login (in production, connect to Java backend)
    alert(`Welcome ${username}! Login successful.`);
    
    // Store user session data
    sessionStorage.setItem('username', username);
    sessionStorage.setItem('loginTime', new Date().toISOString());

    // Try to restore full user session from localStorage (if user was previously registered)
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('userData_')) {
                const user = JSON.parse(localStorage.getItem(key));
                if (user && user.username === username) {
                    // Restore full session values
                    sessionStorage.setItem('currentUserId', user.id);
                    sessionStorage.setItem('userId', user.id);
                    sessionStorage.setItem('currentUserName', user.fullName || 'User');
                    sessionStorage.setItem('fullName', user.fullName || 'User');
                    sessionStorage.setItem('currentUserEmail', user.email || 'N/A');
                    sessionStorage.setItem('email', user.email || 'N/A');
                    sessionStorage.setItem('currentUsername', user.username);
                    sessionStorage.setItem('faceRegistered', user.faceRegistered || 'false');
                    break;
                }
            }
        }
    } catch (e) {
        console.warn('Error restoring user session from localStorage:', e);
    }
    
    // Redirect to attendance page (Module 3)
    // For now, show success
    setTimeout(() => {
        window.location.href = 'attendance.html?username=' + encodeURIComponent(username);
    }, 1000);
}

/**
 * Submit registration form to backend
 */
function submitRegistration(fullName, email, username, password) {
    console.log('Submitting registration:', { fullName, email, username, password });
    
    // Show success message
    alert(`Registration successful!\n\nWelcome ${fullName}!\nUsername: ${username}\n\nRedirecting to face detection...`);
    
    // Generate a user ID (in production, this comes from database)
    const userId = 'USR' + String(Math.floor(Math.random() * 100000)).padStart(5, '0');
    
    // Store user registration data in session - using consistent key names
    sessionStorage.setItem('currentUserId', userId);
    sessionStorage.setItem('currentUserName', fullName);
    sessionStorage.setItem('currentUserEmail', email);
    sessionStorage.setItem('currentUsername', username);
    sessionStorage.setItem('userId', userId);
    sessionStorage.setItem('fullName', fullName);
    sessionStorage.setItem('email', email);
    sessionStorage.setItem('username', username);
    sessionStorage.setItem('registrationTime', new Date().toISOString());
    sessionStorage.setItem('faceRegistered', 'false');

    // Persist user record to localStorage so registration survives reloads/logins
    try {
        const userRecord = {
            id: userId,
            fullName: fullName,
            username: username,
            email: email,
            faceRegistered: 'false',
            registered: new Date().toLocaleDateString()
        };
        localStorage.setItem('userData_' + userId, JSON.stringify(userRecord));
    } catch (e) {
        console.warn('Failed to persist user registration to localStorage:', e);
    }
    
    // Clear form
    document.getElementById('registerFormElement').reset();
    
    // Redirect to face detection page after 1.5 seconds
    setTimeout(() => {
        window.location.href = `face_detection.html?userId=${userId}&fullName=${encodeURIComponent(fullName)}&email=${encodeURIComponent(email)}&username=${encodeURIComponent(username)}`;
    }, 1500);
}

// ============================================
// Real-time validation feedback
// ============================================

// Username field validation feedback
document.addEventListener('DOMContentLoaded', function() {
    const loginUsername = document.getElementById('loginUsername');
    const registerUsername = document.getElementById('registerUsername');
    const registerPassword = document.getElementById('registerPassword');
    
    if (loginUsername) {
        loginUsername.addEventListener('blur', function() {
            if (this.value && !validateUsername(this.value)) {
                document.getElementById('loginUsernameError').textContent = 
                    'Username should contain only letters';
            }
        });
    }
    
    if (registerUsername) {
        registerUsername.addEventListener('blur', function() {
            if (this.value && !validateUsername(this.value)) {
                document.getElementById('registerUsernameError').textContent = 
                    'Username should contain only letters';
            } else {
                document.getElementById('registerUsernameError').textContent = '';
            }
        });
    }
    
    if (registerPassword) {
        registerPassword.addEventListener('blur', function() {
            if (this.value && !validatePassword(this.value)) {
                document.getElementById('registerPasswordError').textContent = 
                    'Password should contain only digits';
            } else {
                document.getElementById('registerPasswordError').textContent = '';
            }
        });
    }
});
