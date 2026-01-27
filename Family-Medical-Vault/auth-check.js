// Auth Check for Dashboard with COMPLETE PROFILE MODAL

function requireAuth() {
    const session = getSessionData();
    if (!session || !session.isLoggedIn) {
        window.location.href = 'login.html';
        return false;
    }

    const familyData = getFamilyData();
    if (!familyData || !familyData.familyId) {
        window.location.href = 'family-setup.html';
        return false;
    }

    updateUserInfo(session);
    updateFamilyInfo(familyData);
    return true;
}

function getSessionData() {
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        const session = JSON.parse(sessionData);
        const now = new Date().getTime();
        if (now - session.loginTime < 24 * 60 * 60 * 1000) {
            return session;
        } else {
            logoutUser();
            return null;
        }
    }
    return null;
}

function getFamilyData() {
    const session = getSessionData();
    if (!session) return null;

    // Get user's family reference
    const userFamilyRef = localStorage.getItem(`userFamily_${session.userId}`);
    if (!userFamilyRef) return null;

    const familyRef = JSON.parse(userFamilyRef);

    // Get the actual family data from centralized storage
    const familyDataStr = localStorage.getItem(`family_${familyRef.familyId}`);
    if (!familyDataStr) return null;

    const familyData = JSON.parse(familyDataStr);

    // Also save to legacy location for compatibility
    localStorage.setItem('familyData', JSON.stringify(familyData));

    return familyData;
}

function updateUserInfo(session) {
    const userName = document.querySelector('.user-name');
    const userRole = document.querySelector('.user-role');
    const userImg = document.querySelector('.user-profile img');

    const familyData = getFamilyData();
    const currentMember = familyData?.members.find(m => m.userId === session.userId);

    if (userName) userName.textContent = session.name || 'User';
    if (userRole) {
        const role = currentMember?.role || 'Member';
        const isAdmin = currentMember?.isAdmin ? ' (Admin)' : '';
        userRole.textContent = role.charAt(0).toUpperCase() + role.slice(1) + isAdmin;
    }
    if (userImg) userImg.src = session.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.name || 'User')}&background=0EA5E9&color=fff`;
}

function updateFamilyInfo(familyData) {
    const familyNameElement = document.querySelector('.family-name');
    if (familyNameElement) {
        familyNameElement.textContent = familyData.familyName;
    }

    const memberCountElement = document.querySelector('.member-count');
    if (memberCountElement) {
        memberCountElement.textContent = familyData.members.length;
    }

    window.familyReferralCode = familyData.referralCode;
}

function logoutUser() {
    if (confirm('Are you sure you want to sign out?')) {
        localStorage.removeItem('userSession');
        localStorage.removeItem('rememberMe');
        showToast('👋 Signed out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);
    }
}

// ========== NEW PROFILE MODAL FEATURE ==========

function showProfileModal() {
    const session = getSessionData();
    if (!session) return;

    // Get user profile data from localStorage
    let userProfile = localStorage.getItem('userProfile');
    if (userProfile) {
        userProfile = JSON.parse(userProfile);
    } else {
        userProfile = {
            name: session.name,
            email: session.email,
            dob: '',
            phone: '',
            bloodGroup: '',
            allergies: '',
            emergencyContact: '',
            emergencyPhone: ''
        };
    }

    const modal = document.createElement('div');
    modal.id = 'profileModal';
    modal.className = 'profile-modal';
    modal.innerHTML = `
        <div class="profile-modal-content">
            <div class="profile-modal-header">
                <h2>My Profile</h2>
                <button class="close-profile-modal" onclick="closeProfileModal()">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
            </div>
            <div class="profile-modal-body">
                <div class="profile-picture-section">
                    <img src="${session.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.name)}&background=0EA5E9&color=fff&size=200`}" 
                         alt="Profile" class="profile-picture-large">
                    <h3>${session.name}</h3>
                    <p class="profile-email">${session.email}</p>
                    <span class="profile-provider-badge">${session.provider === 'google' ? '🔗 Google Account' : '📧 Email Account'}</span>
                </div>
                
                <div class="profile-form">
                    <h3>Personal Information</h3>
                    
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="profileName" value="${userProfile.name}" />
                    </div>
                    
                    <div class="form-group">
                        <label>Email Address</label>
                        <input type="email" id="profileEmail" value="${userProfile.email}" readonly style="background: #F8FAFC; cursor: not-allowed;" />
                        <small>Email cannot be changed</small>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Date of Birth</label>
                            <input type="date" id="profileDob" value="${userProfile.dob || ''}" />
                            <small>Your age will be calculated automatically</small>
                        </div>
                        
                        <div class="form-group">
                            <label>Blood Group</label>
                            <select id="profileBloodGroup">
                                <option value="">Select</option>
                                <option value="A+" ${userProfile.bloodGroup === 'A+' ? 'selected' : ''}>A+</option>
                                <option value="A-" ${userProfile.bloodGroup === 'A-' ? 'selected' : ''}>A-</option>
                                <option value="B+" ${userProfile.bloodGroup === 'B+' ? 'selected' : ''}>B+</option>
                                <option value="B-" ${userProfile.bloodGroup === 'B-' ? 'selected' : ''}>B-</option>
                                <option value="AB+" ${userProfile.bloodGroup === 'AB+' ? 'selected' : ''}>AB+</option>
                                <option value="AB-" ${userProfile.bloodGroup === 'AB-' ? 'selected' : ''}>AB-</option>
                                <option value="O+" ${userProfile.bloodGroup === 'O+' ? 'selected' : ''}>O+</option>
                                <option value="O-" ${userProfile.bloodGroup === 'O-' ? 'selected' : ''}>O-</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Phone Number</label>
                        <input type="tel" id="profilePhone" value="${userProfile.phone}" placeholder="+1 (555) 123-4567" />
                    </div>
                    
                    <div class="form-group">
                        <label>Allergies (if any)</label>
                        <input type="text" id="profileAllergies" value="${userProfile.allergies}" placeholder="e.g., Penicillin, Peanuts" />
                    </div>
                    
                    <h3 style="margin-top: 32px;">Emergency Contact</h3>
                    
                    <div class="form-group">
                        <label>Emergency Contact Name</label>
                        <input type="text" id="profileEmergencyContact" value="${userProfile.emergencyContact}" placeholder="Full name" />
                    </div>
                    
                    <div class="form-group">
                        <label>Emergency Contact Phone</label>
                        <input type="tel" id="profileEmergencyPhone" value="${userProfile.emergencyPhone}" placeholder="+1 (555) 123-4567" />
                    </div>
                </div>
            </div>
            
            <div class="profile-modal-footer">
                <button class="btn-secondary" onclick="closeProfileModal()">Cancel</button>
                <button class="btn-primary" onclick="saveProfile()">Save Changes</button>
                <button class="btn-danger" onclick="logoutUser()" style="margin-left: auto;">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" style="margin-right: 8px;">
                        <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"/>
                    </svg>
                    Sign Out
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('active'), 10);
}

function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
}

function saveProfile() {
    const session = getSessionData();
    if (!session) return;

    const profileData = {
        name: document.getElementById('profileName').value,
        email: session.email,
        dob: document.getElementById('profileDob').value,
        phone: document.getElementById('profilePhone').value,
        bloodGroup: document.getElementById('profileBloodGroup').value,
        allergies: document.getElementById('profileAllergies').value,
        emergencyContact: document.getElementById('profileEmergencyContact').value,
        emergencyPhone: document.getElementById('profileEmergencyPhone').value
    };

    // Update session name if changed
    if (profileData.name !== session.name) {
        session.name = profileData.name;
        localStorage.setItem('userSession', JSON.stringify(session));
        updateUserInfo(session);
    }

    localStorage.setItem('userProfile', JSON.stringify(profileData));

    // Also update the family member data with DOB
    const familyData = getFamilyData();
    if (familyData) {
        const memberIndex = familyData.members.findIndex(m => m.userId === session.userId);
        if (memberIndex !== -1) {
            familyData.members[memberIndex].dob = profileData.dob;
            familyData.members[memberIndex].bloodGroup = profileData.bloodGroup;
            // Save updated family data
            localStorage.setItem(`family_${familyData.familyId}`, JSON.stringify(familyData));
        }
    }

    showToast('✅ Profile updated successfully!', 'success');
    closeProfileModal();
}

function initAuthUI() {
    const userProfile = document.querySelector('.user-profile');
    if (userProfile) {
        userProfile.style.cursor = 'pointer';
        userProfile.addEventListener('click', showProfileModal);
    }
}

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 32px;
        right: 32px;
        background: ${type === 'success' ? '#10B981' : '#EF4444'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        z-index: 99999;
        animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Add profile modal styles
const profileStyles = document.createElement('style');
profileStyles.textContent = `
    .profile-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s;
    }
    
    .profile-modal.active {
        opacity: 1;
    }
    
    .profile-modal-content {
        background: white;
        border-radius: 20px;
        width: 90%;
        max-width: 700px;
        max-height: 90vh;
        overflow-y: auto;
        transform: scale(0.9);
        transition: transform 0.3s;
    }
    
    .profile-modal.active .profile-modal-content {
        transform: scale(1);
    }
    
    .profile-modal-header {
        padding: 24px;
        border-bottom: 1px solid #E2E8F0;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .profile-modal-header h2 {
        font-size: 24px;
        font-weight: 700;
        color: #1E293B;
        margin: 0;
    }
    
    .close-profile-modal {
        background: transparent;
        border: none;
        cursor: pointer;
        color: #64748B;
        padding: 4px;
        border-radius: 8px;
        transition: all 0.2s;
    }
    
    .close-profile-modal:hover {
        background: #F8FAFC;
        color: #1E293B;
    }
    
    .profile-modal-body {
        padding: 32px;
    }
    
    .profile-picture-section {
        text-align: center;
        padding-bottom: 32px;
        border-bottom: 1px solid #E2E8F0;
        margin-bottom: 32px;
    }
    
    .profile-picture-large {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        margin-bottom: 16px;
        border: 4px solid #0EA5E9;
    }
    
    .profile-picture-section h3 {
        font-size: 24px;
        font-weight: 700;
        color: #1E293B;
        margin-bottom: 8px;
    }
    
    .profile-email {
        color: #64748B;
        margin-bottom: 12px;
    }
    
    .profile-provider-badge {
        display: inline-block;
        padding: 6px 16px;
        background: #EFF6FF;
        color: #0EA5E9;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
    }
    
    .profile-form h3 {
        font-size: 18px;
        font-weight: 700;
        color: #1E293B;
        margin-bottom: 20px;
    }
    
    .profile-modal-footer {
        padding: 24px;
        border-top: 1px solid #E2E8F0;
        display: flex;
        gap: 12px;
    }
    
    .btn-danger {
        background: #EF4444;
        color: white;
        border: none;
        padding: 12px 24px;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
        display: flex;
        align-items: center;
    }
    
    .btn-danger:hover {
        background: #DC2626;
    }
    
    @keyframes slideIn {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(profileStyles);

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (requireAuth()) {
            initAuthUI();
        }
    });
} else {
    if (requireAuth()) {
        initAuthUI();
    }
}