// ============================================
// FACE DETECTION - JavaScript
// ============================================

let videoStream = null;
let capturedFrameData = null;
let currentUserId = null;

/**
 * Initialize the face detection page
 */
document.addEventListener('DOMContentLoaded', function() {
    // Get user data from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    currentUserId = urlParams.get('userId');
    const userFullName = urlParams.get('fullName');
    const userEmail = urlParams.get('email');
    const userUsername = urlParams.get('username');
    
    // Display user information
    if (currentUserId) {
        document.getElementById('userId').textContent = currentUserId;
        sessionStorage.setItem('currentUserId', currentUserId);
    }
    if (userFullName) {
        document.getElementById('userFullName').textContent = userFullName;
        sessionStorage.setItem('currentUserName', userFullName);
    }
    if (userEmail) {
        sessionStorage.setItem('currentUserEmail', userEmail);
    }
    if (userUsername) {
        sessionStorage.setItem('currentUsername', userUsername);
    }
    
    // Initialize webcam
    initializeWebcam();
});

/**
 * Initialize the webcam
 */
async function initializeWebcam() {
    const video = document.getElementById('webcam');
    const cameraStatus = document.getElementById('cameraStatus');
    
    try {
        // Request access to user's webcam
        const constraints = {
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            }
        };
        
        videoStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = videoStream;
        
        // Wait for video to load
        video.onloadedmetadata = function() {
            cameraStatus.classList.add('hidden');
            showStatusMessage('Camera initialized successfully. Position your face in the frame.', 'success');
        };
        
    } catch (error) {
        console.error('Error accessing webcam:', error);
        cameraStatus.innerHTML = `
            <div style="background: #e74c3c; padding: 20px; border-radius: 8px;">
                <p style="color: white; margin-bottom: 10px;">❌ Cannot access camera</p>
                <small style="color: white; opacity: 0.9;">Please ensure:</small>
                <ul style="color: white; text-align: left; font-size: 12px; margin-top: 10px;">
                    <li>Camera is connected and enabled</li>
                    <li>Browser has permission to access camera</li>
                    <li>HTTPS is used (recommended)</li>
                </ul>
            </div>
        `;
        showErrorMessage('Camera access denied. Please check your device and permissions.');
    }
}

/**
 * Capture frame from video stream
 */
function captureFrame() {
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!videoStream) {
        showErrorMessage('Camera is not initialized. Please refresh the page.');
        return;
    }
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Get image data
    capturedFrameData = canvas.toDataURL('image/jpeg', 0.9);
    
    // Display captured image
    const capturedImage = document.getElementById('capturedImage');
    capturedImage.src = capturedFrameData;
    capturedImage.classList.remove('hidden');
    
    // Hide video
    video.style.display = 'none';
    
    // Update button states
    document.getElementById('captureBtn').classList.add('hidden');
    document.getElementById('retakeBtn').classList.remove('hidden');
    document.getElementById('submitBtn').classList.remove('hidden');
    
    // Show quality assessment
    assessFaceQuality();
    
    showStatusMessage('Face captured! Review the image and click "Confirm & Continue" if satisfied.', 'success');
}

/**
 * Assess face quality from captured image
 */
function assessFaceQuality() {
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Calculate brightness
    let brightness = 0;
    for (let i = 0; i < data.length; i += 4) {
        brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
    }
    brightness = brightness / (data.length / 4);
    brightness = Math.min(100, (brightness / 255) * 100);
    
    // Calculate face size (simple estimation based on center dark area)
    let darkPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (avg < 150) darkPixels++;
    }
    const faceSize = Math.min(100, (darkPixels / (data.length / 4)) * 100 * 2);
    
    // Show quality assessment
    document.getElementById('qualitySection').classList.remove('hidden');
    document.getElementById('faceDetectedBar').style.width = '85%'; // Simulated
    document.getElementById('brightnessBar').style.width = Math.min(brightness * 0.9, 95) + '%';
    document.getElementById('faceSizeBar').style.width = faceSize + '%';
}

/**
 * Retake photo
 */
function retakePhoto() {
    const video = document.getElementById('webcam');
    const capturedImage = document.getElementById('capturedImage');
    
    // Show video again
    video.style.display = 'block';
    capturedImage.classList.add('hidden');
    
    // Reset button states
    document.getElementById('captureBtn').classList.remove('hidden');
    document.getElementById('retakeBtn').classList.add('hidden');
    document.getElementById('submitBtn').classList.add('hidden');
    
    // Hide quality section
    document.getElementById('qualitySection').classList.add('hidden');
    
    // Clear messages
    clearMessages();
    
    showStatusMessage('Ready to capture. Position your face and click "Capture".', 'success');
}

/**
 * Submit face data to server
 */
async function submitFaceData() {
    if (!capturedFrameData || !currentUserId) {
        showErrorMessage('Missing required data. Please try again.');
        return;
    }
    
    showLoadingIndicator(true);
    
    try {
        // Prepare data to send to Java backend
        const faceDataPayload = {
            userId: currentUserId,
            fullName: sessionStorage.getItem('currentUserName'),
            email: sessionStorage.getItem('currentUserEmail'),
            username: sessionStorage.getItem('currentUsername'),
            faceData: capturedFrameData,
            captureTime: new Date().toISOString()
        };
        
        console.log('Submitting face data:', faceDataPayload);
        
        // In production, this would send to Java backend servlet
        // For demo, we'll simulate success
        // fetch('/api/face/register', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(faceDataPayload)
        // })
        
        // Simulate successful registration
        showStatusMessage('Face data registered successfully!', 'success');
        
        // Store face registration data
        sessionStorage.setItem('faceRegistered', 'true');
        sessionStorage.setItem('faceRegistrationTime', new Date().toISOString());

        // Update persisted user record in localStorage (if exists)
        try {
            const userKey = 'userData_' + currentUserId;
            const raw = localStorage.getItem(userKey);
            if (raw) {
                const user = JSON.parse(raw);
                user.faceRegistered = 'true';
                user.lastFaceCapture = new Date().toISOString();
                // Optionally save a small reference to the face image (keep light)
                user.lastFacePreview = capturedFrameData ? capturedFrameData.substring(0, 200) : undefined;
                localStorage.setItem(userKey, JSON.stringify(user));
            }
        } catch (e) {
            console.warn('Failed to update user face status in localStorage:', e);
        }
        
        // Wait 2 seconds then redirect to attendance page (Module 3)
        setTimeout(() => {
            window.location.href = `attendance.html?userId=${currentUserId}&username=${sessionStorage.getItem('currentUsername')}&faceRegistered=true`;
        }, 2000);
        
    } catch (error) {
        console.error('Error submitting face data:', error);
        showErrorMessage('Error communicating with server. Please try again.');
        showLoadingIndicator(false);
    }
}

/**
 * Skip face detection for now
 */
function skipFaceDetection() {
    if (confirm('Are you sure you want to skip face registration? You can add it later.')) {
        // Store skip status
        sessionStorage.setItem('faceRegistered', 'false');
        sessionStorage.setItem('skippedAt', new Date().toISOString());
        // Persist skip to user record if available
        try {
            const userKey = 'userData_' + currentUserId;
            const raw = localStorage.getItem(userKey);
            if (raw) {
                const user = JSON.parse(raw);
                user.faceRegistered = 'false';
                localStorage.setItem(userKey, JSON.stringify(user));
            }
        } catch (e) {
            console.warn('Failed to persist skip status to localStorage:', e);
        }
        
        window.location.href = `attendance.html?userId=${currentUserId}&username=${sessionStorage.getItem('currentUsername')}&faceRegistered=false`;
    }
}

/**
 * Go back to login
 */
function goBackToLogin() {
    if (confirm('Are you sure you want to go back to login? Your registration will be saved.')) {
        stopWebcam();
        // Clear face detection session data but keep registration
        sessionStorage.removeItem('currentUserId');
        sessionStorage.removeItem('currentUserName');
        window.location.href = 'index.html';
    }
}

/**
 * View help guide
 */
function viewGuide() {
    document.getElementById('helpModal').classList.remove('hidden');
}

/**
 * Close modal
 */
function closeModal() {
    document.getElementById('helpModal').classList.add('hidden');
}

/**
 * Show loading indicator
 */
function showLoadingIndicator(show) {
    const loader = document.getElementById('loadingIndicator');
    if (show) {
        loader.classList.remove('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

/**
 * Show status message
 */
function showStatusMessage(message, type = 'success') {
    const messageDiv = document.getElementById('statusMessage');
    messageDiv.textContent = message;
    messageDiv.className = 'status-message';
    if (type === 'error') {
        messageDiv.style.background = '#f8d7da';
        messageDiv.style.color = '#721c24';
        messageDiv.style.border = '1px solid #f5c6cb';
    } else {
        messageDiv.style.background = '#d4edda';
        messageDiv.style.color = '#155724';
        messageDiv.style.border = '1px solid #c3e6cb';
    }
    messageDiv.classList.remove('hidden');
}

/**
 * Show error message
 */
function showErrorMessage(message) {
    const messageDiv = document.getElementById('errorMessage');
    messageDiv.textContent = message;
    messageDiv.classList.remove('hidden');
}

/**
 * Clear all messages
 */
function clearMessages() {
    document.getElementById('statusMessage').classList.add('hidden');
    document.getElementById('errorMessage').classList.add('hidden');
}

/**
 * Stop webcam stream
 */
function stopWebcam() {
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }
}

/**
 * Clean up on page unload
 */
window.addEventListener('beforeunload', function() {
    stopWebcam();
});

/**
 * Close modal when clicking outside
 */
window.addEventListener('click', function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
        closeModal();
    }
});
