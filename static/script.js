let uploadedImage = null;
let isLoggedIn = false;
let currentUsername = '';

console.log('script.js loaded');

// Set up file input handler
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded fired');
    
    // Check session on page load
    checkSession();
    
    const fileInput = document.getElementById("imageUpload");
    if (fileInput) {
        console.log('File input found, adding change listener');
        fileInput.addEventListener('change', function(e) {
            console.log('File change event fired');
            window.handleFileSelect();
        });
    } else {
        console.log('ERROR: File input not found');
    }
    
    // Load recent detections on page load
    loadRecentDetections();
});

// Function to check if user is logged in
function checkSession() {
    console.log('Checking session...');
    fetch("/check-session", {
        method: "GET"
    })
    .then(res => {
        console.log('Session check response received, status:', res.status);
        return res.json();
    })
    .then(data => {
        console.log('Session check JSON parsed:', data);
        isLoggedIn = data.logged_in || false;
        currentUsername = data.username || '';
        
        console.log('User logged in:', isLoggedIn);
        
        // Update UI based on login status
        updateUIForLoginStatus();
        updateHeaderAuthButtons();
        updateUserProfile();
    })
    .catch(err => {
        console.log('Session check failed:', err);
        isLoggedIn = false;
        updateUIForLoginStatus();
        updateHeaderAuthButtons();
        updateUserProfile();
    });
}

// Update UI based on login status (upload section)
function updateUIForLoginStatus() {
    const detectBtn = document.getElementById("detectBtn");
    const uploadHint = document.getElementById("uploadHint");
    
    if (isLoggedIn) {
        console.log('User is logged in as:', currentUsername);
        if (uploadHint) {
            uploadHint.textContent = 'Ready to analyze! Click the button below.';
            uploadHint.style.color = '#10b981';
        }
    } else {
        console.log('User is not logged in');
        if (uploadHint) {
            uploadHint.innerHTML = 'Please <a href="/login" style="color: #6366f1; font-weight: 600;">login</a> to analyze images';
        }
        // Keep button disabled until logged in
        if (detectBtn && !uploadedImage) {
            detectBtn.disabled = true;
        }
    }
}

// Update header login/logout buttons
function updateHeaderAuthButtons() {
    const loginBtn = document.getElementById("loginBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    
    if (isLoggedIn) {
        if (loginBtn) loginBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'inline-flex';
    } else {
        if (loginBtn) loginBtn.style.display = 'inline-flex';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

// Update user profile display
function updateUserProfile() {
    const userProfile = document.getElementById("userProfile");
    const profileName = document.getElementById("profileName");
    const profileAvatar = document.getElementById("profileAvatar");
    
    if (isLoggedIn && userProfile) {
        userProfile.style.display = 'flex';
        if (profileName) {
            profileName.textContent = currentUsername;
        }
        if (profileAvatar) {
            // Set avatar initial
            const initial = currentUsername ? currentUsername.charAt(0).toUpperCase() : 'U';
            profileAvatar.textContent = initial;
        }
    } else if (userProfile) {
        userProfile.style.display = 'none';
    }
}

window.handleFileSelect = function() {
    const fileInput = document.getElementById("imageUpload");
    const file = fileInput.files[0];
    
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    console.log('File selected:', file.name);
    uploadedImage = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById("previewImg");
        const noImage = document.getElementById("noImage");
        
        preview.src = e.target.result;
        preview.style.display = "block";
        if (noImage) noImage.style.display = "none";
        
        // Enable button only if logged in
        const btn = document.getElementById("detectBtn");
        if (isLoggedIn) {
            console.log('Before enabling - btn.disabled:', btn.disabled);
            btn.disabled = false;
            btn.style.cursor = 'pointer';
            btn.classList.add("enabled");
            console.log('After enabling - btn.disabled:', btn.disabled);
            
            const hint = document.getElementById("uploadHint");
            if (hint) {
                hint.textContent = 'Ready to analyze! Click the button below.';
                hint.style.color = '#10b981';
            }
            
            console.log('Button enabled successfully');
        } else {
            // Show login message
            const hint = document.getElementById("uploadHint");
            if (hint) {
                hint.innerHTML = 'Please <a href="/login" style="color: #6366f1; font-weight: 600;">login</a> to analyze images';
            }
        }
    };
    reader.readAsDataURL(file);
};

function analyzeImage() {
    console.log('analyzeImage called');
    
    // Check if user is logged in
    if (!isLoggedIn) {
        console.log('User not logged in');
        alert("Please login to analyze images!");
        window.location.href = "/login";
        return;
    }
    
    if (!uploadedImage) {
        console.log('ERROR: No image uploaded');
        alert("Please upload an image first!");
        return;
    }
    
    console.log('Analyzing image:', uploadedImage.name);
    const btn = document.getElementById("detectBtn");
    const result = document.getElementById("result");
    const progress = document.getElementById("progress");
    
    btn.disabled = true;
    btn.style.cursor = 'not-allowed';
    progress.style.display = "block";
    result.innerHTML = "Analyzing...";
    result.style.color = "yellow";
    
    const formData = new FormData();
    formData.append("image", uploadedImage);
    
    console.log('Sending fetch request to /detect');
    fetch("/detect", {
        method: "POST",
        body: formData
    })
    .then(res => {
        console.log('Response received, status:', res.status);
        return res.json();
    })
    .then(data => {
        console.log('JSON parsed:', data);
        progress.style.display = "none";
        btn.disabled = false;
        btn.style.cursor = 'pointer';
        
        if (data.success) {
            console.log('Analysis successful: is_fake=' + data.is_fake + ', confidence=' + data.confidence);
            const isFake = data.is_fake;
            const conf = parseFloat(data.confidence);
            const msg = data.message;
            
            // Validate confidence value
            if (isNaN(conf) || conf < 0 || conf > 100) {
                result.innerHTML = `Error: Invalid confidence value (${data.confidence})`;
                result.style.color = "red";
                return;
            }
            
            result.innerHTML = isFake 
                ? `<strong style="color: red;">⚠️ ${msg}</strong>`
                : `<strong style="color: lightgreen;">✓ ${msg}</strong>`;
            result.style.color = isFake ? "red" : "lightgreen";
            
            // Show confidence
            const confDiv = document.getElementById("confidence");
            if (confDiv) {
                confDiv.style.display = "block";
                document.getElementById("meterFill").style.width = conf + "%";
                document.getElementById("confidenceValue").textContent = conf.toFixed(2) + "%";
            }
            
            // Add to history and refresh from database
            const histDiv = document.getElementById("history");
            if (histDiv) {
                const item = document.createElement("div");
                item.className = "history-item";
                item.innerHTML = `<div class="history-content"><strong>${uploadedImage.name}</strong><br><small>${new Date().toLocaleString()}</small><br>Result: ${msg} (${conf.toFixed(2)}%)</div>`;
                histDiv.insertBefore(item, histDiv.firstChild);
                while (histDiv.children.length > 5) {
                    histDiv.removeChild(histDiv.lastChild);
                }
            }
        } else {
            console.log('Analysis failed:', data.error);
            result.innerHTML = `Error: ${data.error}`;
            result.style.color = "red";
        }
    })
    .catch(err => {
        console.log('Fetch error:', err);
        progress.style.display = "none";
        btn.disabled = false;
        btn.style.cursor = 'pointer';
        result.innerHTML = `Error: ${err.message}`;
        result.style.color = "red";
    });
}

function loadRecentDetections() {
    console.log('Loading recent detections...');
    
    fetch("/recent-detections", {
        method: "GET"
    })
    .then(res => {
        console.log('Recent detections response received, status:', res.status);
        return res.json();
    })
    .then(data => {
        console.log('Recent detections JSON parsed:', data);
        
        if (data.success && data.detections && data.detections.length > 0) {
            const histDiv = document.getElementById("history");
            if (histDiv) {
                // Clear existing history
                histDiv.innerHTML = '';
                
                // Add each detection to history
                data.detections.forEach(detection => {
                    const item = document.createElement("div");
                    item.className = "history-item";
                    const timestamp = new Date(detection.created_at).toLocaleString();
                    item.innerHTML = `<div class="history-content"><strong>${detection.filename}</strong><br><small>${timestamp}</small><br>Result: ${detection.message} (${detection.confidence.toFixed(2)}%)</div>`;
                    histDiv.appendChild(item);
                });
                
                console.log('Loaded ' + data.detections.length + ' recent detections');
            }
        } else {
            console.log('No recent detections found');
            const histDiv = document.getElementById("history");
            if (histDiv) {
                histDiv.innerHTML = '<div style="text-align: center; padding: 2rem; color: #666; background: rgba(255,255,255,0.5); border-radius: 8px; border-left: 4px solid #ddd;"><p style="margin: 0;">📋 No detections yet. Upload an image to get started!</p></div>';
            }
        }
    })
    .catch(err => {
        console.log('Failed to load recent detections:', err);
        const histDiv = document.getElementById("history");
        if (histDiv) {
            histDiv.innerHTML = '<p style="text-align: center; color: #999;">Unable to load detection history.</p>';
        }
    });
}
