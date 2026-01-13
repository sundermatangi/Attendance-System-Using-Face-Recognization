// ============================================
// MARK ATTENDANCE - Module 3
// ============================================

let attendanceWebcamStream = null;
let attendanceRecords = [];

/**
 * Initialize attendance marking page
 */
document.addEventListener('DOMContentLoaded', function() {
    loadAttendanceData();
    initializeAttendanceWebcam();
    updateAttendanceTime();
    setInterval(updateAttendanceTime, 1000);
    loadAttendanceHistory();
});

/**
 * Load user data for attendance
 */
function loadAttendanceData() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Get user data from URL or session storage
    const userId = urlParams.get('userId') || sessionStorage.getItem('currentUserId') || sessionStorage.getItem('userId');
    const username = urlParams.get('username') || sessionStorage.getItem('currentUsername') || sessionStorage.getItem('username');
    
    console.log('Loading attendance data:', { userId, username });
    
    // Display user information
    document.getElementById('attendanceUserId').textContent = userId || 'N/A';
    document.getElementById('attendanceUsername').textContent = username || 'N/A';
    
    // Store for later use
    sessionStorage.setItem('currentAttendanceUserId', userId);
    sessionStorage.setItem('currentAttendanceUsername', username);
}

/**
 * Update current date and time
 */
function updateAttendanceTime() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    document.getElementById('currentDate').textContent = dateStr;
    document.getElementById('currentTime').textContent = timeStr;
}

/**
 * Initialize webcam for attendance
 */
async function initializeAttendanceWebcam() {
    const video = document.getElementById('attendanceWebcam');
    const statusDiv = document.getElementById('attendanceStatus');
    
    try {
        const constraints = {
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            }
        };
        
        attendanceWebcamStream = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = attendanceWebcamStream;
        
        video.onloadedmetadata = function() {
            statusDiv.textContent = '✓ Ready - Position your face and click "Mark Attendance"';
            statusDiv.className = 'status-indicator status-ready';
        };
        
    } catch (error) {
        console.error('Camera error:', error);
        statusDiv.textContent = '❌ Cannot access camera. Please check permissions.';
        statusDiv.className = 'status-indicator status-error';
    }
}

/**
 * Mark attendance using face recognition
 */
async function markAttendance() {
    const video = document.getElementById('attendanceWebcam');
    const statusDiv = document.getElementById('attendanceStatus');
    const userId = sessionStorage.getItem('currentAttendanceUserId');
    const username = sessionStorage.getItem('currentAttendanceUsername');
    
    if (!userId || !username) {
        statusDiv.textContent = '❌ User information missing';
        statusDiv.className = 'status-indicator status-error';
        return;
    }
    
    if (!attendanceWebcamStream) {
        statusDiv.textContent = '❌ Camera not initialized';
        statusDiv.className = 'status-indicator status-error';
        return;
    }
    
    try {
        // Show capturing status
        statusDiv.innerHTML = '<span class="loading-spinner"></span> Capturing face...';
        statusDiv.className = 'status-indicator status-capturing';
        
        // Capture face from video
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        const faceImage = canvas.toDataURL('image/jpeg', 0.9);
        
        // Simulate face recognition
        await simulateFaceRecognition();
        
        // Mark attendance successfully
        const now = new Date();
        const attendanceRecord = {
            userId: userId,
            username: username,
            date: now.toLocaleDateString(),
            time: now.toLocaleTimeString(),
            timestamp: now.toISOString(),
            status: 'Present',
            confidence: (Math.random() * 30 + 70).toFixed(1) // 70-100%
        };
        
        // Store attendance record
        attendanceRecords.push(attendanceRecord);
        localStorage.setItem('attendanceRecords_' + userId, JSON.stringify(attendanceRecords));
        
        // Update UI
        statusDiv.innerHTML = '✓ Attendance marked successfully!';
        statusDiv.className = 'status-indicator status-success';
        document.getElementById('attendanceCheckStatus').textContent = 'Marked at ' + attendanceRecord.time;
        document.getElementById('attendanceCheckStatus').style.color = '#155724';
        
        // Refresh attendance history
        loadAttendanceHistory();
        
        // Disable button after marking
        document.querySelector('.btn-mark').disabled = true;
        document.querySelector('.btn-mark').style.opacity = '0.6';
        
        setTimeout(() => {
            statusDiv.textContent = '✓ Attendance marked! You can now go back.';
        }, 2000);
        
    } catch (error) {
        console.error('Error marking attendance:', error);
        statusDiv.textContent = '❌ Error marking attendance. Please try again.';
        statusDiv.className = 'status-indicator status-error';
    }
}

/**
 * Simulate face recognition process
 */
async function simulateFaceRecognition() {
    return new Promise((resolve) => {
        // Simulate processing time (1-2 seconds)
        setTimeout(() => {
            // Simulate 95% success rate
            if (Math.random() > 0.05) {
                resolve({ success: true });
            } else {
                throw new Error('Face recognition failed');
            }
        }, 1500);
    });
}

/**
 * Load attendance history for today
 */
function loadAttendanceHistory() {
    const userId = sessionStorage.getItem('currentAttendanceUserId');
    const container = document.getElementById('attendanceHistoryContainer');
    
    if (!userId) return;
    
    // Retrieve records from storage
    const recordsJson = localStorage.getItem('attendanceRecords_' + userId);
    const records = recordsJson ? JSON.parse(recordsJson) : [];
    
    // Filter for today's records
    const today = new Date().toLocaleDateString();
    const todayRecords = records.filter(r => r.date === today);
    
    if (todayRecords.length === 0) {
        container.innerHTML = '<div style="padding: 20px; text-align: center; color: #999;">No attendance records today</div>';
        return;
    }
    
    // Display records
    let html = '';
    todayRecords.forEach((record, index) => {
        html += `
            <div class="history-item">
                <div>
                    <div class="history-date">Check-in #${index + 1}: ${record.time}</div>
                    <div style="font-size: 12px; color: #999; margin-top: 4px;">
                        Confidence: ${record.confidence}%
                    </div>
                </div>
                <span class="history-status status-checkedin">✓ ${record.status}</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

/**
 * Go back to completion page
 */
function goBack() {
    if (confirm('Go back to previous page?')) {
        stopAttendanceWebcam();
        window.history.back();
    }
}

/**
 * Stop webcam stream
 */
function stopAttendanceWebcam() {
    if (attendanceWebcamStream) {
        attendanceWebcamStream.getTracks().forEach(track => track.stop());
        attendanceWebcamStream = null;
    }
}

/**
 * Clean up on page unload
 */
window.addEventListener('beforeunload', function() {
    stopAttendanceWebcam();
});

/**
 * Close modal when clicking outside
 */
window.addEventListener('click', function(event) {
    // Add modal handling if needed
});
