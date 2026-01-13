// ============================================
// ATTENDANCE PAGE - JavaScript
// ============================================

/**
 * Initialize attendance page
 */
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
});

/**
 * Load user data from session and URL parameters
 */
function loadUserData() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Get user data from URL or session storage (with fallbacks)
    const userId = urlParams.get('userId') || sessionStorage.getItem('currentUserId') || sessionStorage.getItem('userId');
    const username = urlParams.get('username') || sessionStorage.getItem('currentUsername') || sessionStorage.getItem('username');
    const fullName = sessionStorage.getItem('currentUserName') || sessionStorage.getItem('fullName') || 'User';
    const email = sessionStorage.getItem('currentUserEmail') || sessionStorage.getItem('email') || 'N/A';
    const faceRegistered = urlParams.get('faceRegistered') === 'true' || sessionStorage.getItem('faceRegistered') === 'true';
    
    console.log('Loading user data:', { userId, username, fullName, email, faceRegistered });
    
    // Display user information
    document.getElementById('displayUserId').textContent = userId || 'N/A';
    document.getElementById('displayUsername').textContent = username || 'N/A';
    document.getElementById('displayFullName').textContent = fullName || 'User';
    document.getElementById('displayEmail').textContent = email || 'N/A';
    
    // Update face status
    const faceStatusElement = document.getElementById('faceStatus');
    const module2Badge = document.getElementById('module2Badge');
    const faceStep = document.getElementById('faceStep');
    
    if (faceRegistered) {
        faceStatusElement.textContent = '✓ Registered';
        faceStatusElement.style.background = '#d4edda';
        faceStatusElement.style.color = '#155724';
        module2Badge.textContent = '✓ Completed';
        module2Badge.className = 'badge completed';
        faceStep.textContent = '✓ Face data has been registered for faster recognition';
    } else {
        faceStatusElement.textContent = 'Pending';
        faceStatusElement.classList.add('pending');
        module2Badge.textContent = 'Pending';
        module2Badge.style.background = '#fff3cd';
        module2Badge.style.color = '#856404';
        faceStep.textContent = '📸 You can add face data later from your profile';
    }
    
    // Store current session
    sessionStorage.setItem('userId', userId);
    sessionStorage.setItem('username', username);
}

/**
 * Start attendance marking
 */
function startAttendance() {
    const userId = sessionStorage.getItem('currentUserId') || sessionStorage.getItem('userId');
    const username = sessionStorage.getItem('currentUsername') || sessionStorage.getItem('username') || 'User';
    const faceRegistered = sessionStorage.getItem('faceRegistered') === 'true';
    
    if (!faceRegistered) {
        alert(`⚠️ Warning: Face data not registered!\n\nTo use face recognition for attendance, please register your face first.`);
        return;
    }
    
    // Redirect to mark attendance page (Module 3)
    window.location.href = `mark_attendance.html?userId=${userId}&username=${encodeURIComponent(username)}`;
}

/**
 * Go to profile
 */
function goToProfile() {
    // Profile management removed — function deprecated
}

/**
 * Logout user
 */
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session data
        sessionStorage.clear();
        
        // Show logout message
        alert('You have been logged out successfully.\n\nThank you for using FRAS!');
        
        // Redirect to login page
        window.location.href = 'index.html';
    }
}

/**
 * Copy to clipboard (utility function)
 */
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Copied: ' + text);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}
