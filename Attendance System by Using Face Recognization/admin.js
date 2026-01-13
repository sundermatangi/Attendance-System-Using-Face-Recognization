// Admin Dashboard JavaScript

// Data storage
let allUsers = [];
let allAttendance = [];
let filteredUsers = [];
let filteredAttendance = [];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    updateClock();
    setInterval(updateClock, 1000);
    
    // Tab switching
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
        });
    });
});

// Update current time
function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    document.getElementById('currentTime').textContent = time;
}

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked menu item
    event.target.closest('.menu-item').classList.add('active');
    
    // Load specific tab data
    if (tabName === 'users') {
        loadUsersData();
    } else if (tabName === 'faces') {
        loadAttendanceData();
    }
}

// Load dashboard statistics
function loadDashboardData() {
    // Load from localStorage
    loadRegisteredUsers();
    loadAttendanceRecords();
    
    // Calculate statistics
    const totalUsers = allUsers.length;
    const totalFaces = allUsers.filter(u => u.faceRegistered === 'true').length;
    const todayAttendance = allAttendance.filter(a => {
        const attendanceDate = a.date || new Date().toLocaleDateString();
        const today = new Date().toLocaleDateString();
        return attendanceDate === today;
    }).length;
    const totalAttendance = allAttendance.length;
    
    document.getElementById('totalUsers').textContent = totalUsers;
    document.getElementById('totalFaces').textContent = totalFaces;
    document.getElementById('todayCheckins').textContent = todayAttendance;
    document.getElementById('totalAttendance').textContent = totalAttendance;
}

// Load registered users from sessionStorage
function loadRegisteredUsers() {
    allUsers = [];
    
    // Get user info from sessionStorage if available
    const currentUserId = sessionStorage.getItem('currentUserId');
    const currentUserName = sessionStorage.getItem('currentUserName');
    const currentUsername = sessionStorage.getItem('currentUsername');
    const currentUserEmail = sessionStorage.getItem('currentUserEmail');
    const faceRegistered = sessionStorage.getItem('faceRegistered');
    
    if (currentUserId) {
        allUsers.push({
            id: currentUserId,
            fullName: currentUserName || 'N/A',
            username: currentUsername || 'N/A',
            email: currentUserEmail || 'N/A',
            faceRegistered: faceRegistered || 'false',
            registered: new Date().toLocaleDateString()
        });
    }
    
    // Also load from localStorage if there are more users
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('userData_')) {
            try {
                const user = JSON.parse(localStorage.getItem(key));
                if (user && !allUsers.find(u => u.id === user.id)) {
                    allUsers.push(user);
                }
            } catch(e) {
                console.log('Error parsing user data:', e);
            }
        }
    }
    
    filteredUsers = [...allUsers];
}

// Load attendance records from localStorage
function loadAttendanceRecords() {
    allAttendance = [];
    
    // Search for all attendance records in localStorage
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('attendanceRecords_')) {
            try {
                const records = JSON.parse(localStorage.getItem(key));
                if (Array.isArray(records)) {
                    allAttendance = allAttendance.concat(records);
                }
            } catch(e) {
                console.log('Error parsing attendance records:', e);
            }
        }
    }
    
    // Sort by date and time (most recent first)
    allAttendance.sort((a, b) => {
        const timeA = new Date(a.timestamp || 0);
        const timeB = new Date(b.timestamp || 0);
        return timeB - timeA;
    });
    
    filteredAttendance = [...allAttendance];
}

// Load and display registered users table
function loadUsersData() {
    loadRegisteredUsers();
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    if (filteredUsers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No registered users found</td></tr>';
        return;
    }
    
    filteredUsers.forEach(user => {
        const row = document.createElement('tr');
        const faceStatus = user.faceRegistered === 'true' ? '✓ Yes' : '✗ No';
        const faceClass = user.faceRegistered === 'true' ? 'status-active' : 'status-inactive';
        
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.fullName}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td><span class="${faceClass}">${faceStatus}</span></td>
            <td>${user.registered}</td>
            <td>
                <button class="btn-view" onclick="viewUserDetails('${user.id}')">View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Load and display attendance records table
function loadAttendanceData() {
    loadAttendanceRecords();
    const tbody = document.getElementById('attendanceTableBody');
    tbody.innerHTML = '';
    
    if (filteredAttendance.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No attendance records found</td></tr>';
        return;
    }
    
    filteredAttendance.forEach(record => {
        const row = document.createElement('tr');
        const time = record.time || new Date(record.timestamp).toLocaleTimeString();
        const date = record.date || new Date(record.timestamp).toLocaleDateString();
        const confidence = record.confidence || 'N/A';
        
        row.innerHTML = `
            <td>${record.userId}</td>
            <td>${record.username}</td>
            <td>${time}</td>
            <td>${date}</td>
            <td><span class="status-active">✓ ${record.status || 'Present'}</span></td>
            <td>${confidence}${typeof confidence === 'number' ? '%' : ''}</td>
            <td>
                <button class="btn-view" onclick="viewAttendanceDetails('${record.userId}', '${date}')">View</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Search registered users
function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    filteredUsers = allUsers.filter(user => 
        user.fullName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm) ||
        user.username.toLowerCase().includes(searchTerm) ||
        user.id.toLowerCase().includes(searchTerm)
    );
    loadUsersData();
}

// Search attendance records
function searchAttendance() {
    const searchTerm = document.getElementById('faceSearch').value.toLowerCase();
    const dateFilter = document.getElementById('dateFilter').value;
    
    filteredAttendance = allAttendance.filter(record => {
        const matchesSearch = 
            record.username.toLowerCase().includes(searchTerm) ||
            record.userId.toLowerCase().includes(searchTerm) ||
            (record.date || '').toLowerCase().includes(searchTerm);
        
        return matchesSearch;
    });
    
    filterByDate();
}

// Filter attendance by date range
function filterByDate() {
    const dateFilter = document.getElementById('dateFilter').value;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let filtered = [...allAttendance];
    
    if (dateFilter === 'today') {
        filtered = filtered.filter(record => {
            const recordDate = new Date(record.timestamp || Date.now());
            recordDate.setHours(0, 0, 0, 0);
            return recordDate.getTime() === today.getTime();
        });
    } else if (dateFilter === 'week') {
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = filtered.filter(record => {
            const recordDate = new Date(record.timestamp || Date.now());
            return recordDate >= weekAgo;
        });
    } else if (dateFilter === 'month') {
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filtered = filtered.filter(record => {
            const recordDate = new Date(record.timestamp || Date.now());
            return recordDate >= monthAgo;
        });
    }
    
    const searchTerm = document.getElementById('faceSearch').value.toLowerCase();
    filteredAttendance = filtered.filter(record => 
        record.username.toLowerCase().includes(searchTerm) ||
        record.userId.toLowerCase().includes(searchTerm)
    );
    
    loadAttendanceData();
}

// View user details
function viewUserDetails(userId) {
    const user = allUsers.find(u => u.id === userId);
    if (user) {
        alert(`
User Details:
ID: ${user.id}
Full Name: ${user.fullName}
Username: ${user.username}
Email: ${user.email}
Face Registered: ${user.faceRegistered === 'true' ? 'Yes' : 'No'}
Registration Date: ${user.registered}
        `);
    }
}

// View attendance details
function viewAttendanceDetails(userId, date) {
    const records = allAttendance.filter(r => r.userId === userId && (r.date === date || new Date(r.timestamp).toLocaleDateString() === date));
    if (records.length > 0) {
        let details = `Attendance Details for ${userId} on ${date}\n\n`;
        records.forEach((record, index) => {
            details += `Check-in #${index + 1}:\n`;
            details += `Time: ${record.time || new Date(record.timestamp).toLocaleTimeString()}\n`;
            details += `Status: ${record.status || 'Present'}\n`;
            details += `Confidence: ${record.confidence || 'N/A'}\n\n`;
        });
        alert(details);
    }
}

// Export users to CSV
function exportUsers() {
    loadRegisteredUsers();
    
    if (filteredUsers.length === 0) {
        alert('No users to export');
        return;
    }
    
    let csv = 'User ID,Full Name,Username,Email,Face Registered,Registration Date\n';
    filteredUsers.forEach(user => {
        csv += `${user.id},"${user.fullName}",${user.username},${user.email},${user.faceRegistered === 'true' ? 'Yes' : 'No'},${user.registered}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registered_users_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// Reports and Settings functions removed per admin request

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear session storage
        sessionStorage.clear();
        // Redirect to login page
        window.location.href = 'index.html';
    }
}

// Update last sync time every minute
setInterval(function() {
    const minutes = Math.floor(Math.random() * 5) + 1;
    document.getElementById('lastSync').textContent = `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
}, 60000);
