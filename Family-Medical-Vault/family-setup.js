// Family Setup JavaScript - COMPLETE WORKING VERSION WITH SHARED REFERRAL CODES

// Check authentication on page load
window.addEventListener('DOMContentLoaded', () => {
    const session = getSessionData();
    if (!session || !session.isLoggedIn) {
        window.location.href = 'login.html';
        return;
    }

    // Check if user already has a family
    const familyData = getFamilyData();
    if (familyData && familyData.familyId) {
        // User already in a family, go to dashboard
        window.location.href = 'dashboard.html';
    }
});

// Get session data
function getSessionData() {
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        const session = JSON.parse(sessionData);
        const now = new Date().getTime();
        if (now - session.loginTime < 24 * 60 * 60 * 1000) {
            return session;
        } else {
            localStorage.removeItem('userSession');
            return null;
        }
    }
    return null;
}

// Get family data from centralized storage
function getFamilyData() {
    const session = getSessionData();
    if (!session) return null;

    // First check user's personal family reference
    const userFamilyRef = localStorage.getItem(`userFamily_${session.userId}`);
    if (!userFamilyRef) return null;

    const familyRef = JSON.parse(userFamilyRef);
    
    // Get the actual family data from centralized storage
    const familyData = localStorage.getItem(`family_${familyRef.familyId}`);
    return familyData ? JSON.parse(familyData) : null;
}

// Save family data to centralized storage
function saveFamilyData(familyData) {
    // Save to centralized family storage
    localStorage.setItem(`family_${familyData.familyId}`, JSON.stringify(familyData));
    
    // Save referral code mapping
    const allFamilies = JSON.parse(localStorage.getItem('allFamilies') || '{}');
    allFamilies[familyData.referralCode] = familyData.familyId;
    localStorage.setItem('allFamilies', JSON.stringify(allFamilies));
    
    // Save reference for each member
    familyData.members.forEach(member => {
        const userRef = {
            familyId: familyData.familyId,
            familyName: familyData.familyName,
            referralCode: familyData.referralCode,
            joinedAt: member.joinedAt
        };
        localStorage.setItem(`userFamily_${member.userId}`, JSON.stringify(userRef));
    });
    
    // Also save to legacy location for backward compatibility
    localStorage.setItem('familyData', JSON.stringify(familyData));
}

// Get family by referral code
function getFamilyByReferralCode(referralCode) {
    const allFamilies = JSON.parse(localStorage.getItem('allFamilies') || '{}');
    const familyId = allFamilies[referralCode];
    
    if (!familyId) return null;
    
    const familyData = localStorage.getItem(`family_${familyId}`);
    return familyData ? JSON.parse(familyData) : null;
}

// Show welcome section
function showWelcome() {
    document.getElementById('welcomeSection').style.display = 'block';
    document.getElementById('createSection').style.display = 'none';
    document.getElementById('joinSection').style.display = 'none';
    document.getElementById('successSection').style.display = 'none';
}

// Show create family section
function showCreateFamily() {
    document.getElementById('welcomeSection').style.display = 'none';
    document.getElementById('createSection').style.display = 'block';
    document.getElementById('joinSection').style.display = 'none';
    document.getElementById('successSection').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Show join family section
function showJoinFamily() {
    document.getElementById('welcomeSection').style.display = 'none';
    document.getElementById('createSection').style.display = 'none';
    document.getElementById('joinSection').style.display = 'block';
    document.getElementById('successSection').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Generate unique referral code
function generateReferralCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Make sure code doesn't already exist
    const existing = getFamilyByReferralCode(code);
    if (existing) {
        return generateReferralCode(); // Try again
    }
    
    return code;
}

// Create family
function createFamily(event) {
    event.preventDefault();

    const familyName = document.getElementById('familyName').value.trim();
    const adminRole = document.getElementById('adminRole').value;

    if (!familyName || !adminRole) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    // Show loading
    showLoading('Creating your family vault...');

    // Simulate creation delay
    setTimeout(() => {
        const session = getSessionData();
        const referralCode = generateReferralCode();
        const familyId = 'family_' + Date.now();

        // Create family data structure
        const familyData = {
            familyId: familyId,
            familyName: familyName,
            referralCode: referralCode,
            adminId: session.userId,
            adminName: session.name,
            adminEmail: session.email,
            createdAt: new Date().toISOString(),
            members: [
                {
                    userId: session.userId,
                    name: session.name,
                    email: session.email,
                    role: adminRole,
                    isAdmin: true,
                    joinedAt: new Date().toISOString()
                }
            ]
        };

        // Save using new centralized system
        saveFamilyData(familyData);

        hideLoading();
        showSuccessSection(true, referralCode, familyName);
        showToast('✅ Family vault created successfully!', 'success');
    }, 2000);
}

// Join family
function joinFamily(event) {
    event.preventDefault();

    const referralCode = document.getElementById('referralCode').value.trim().toUpperCase();
    const memberRole = document.getElementById('memberRole').value;

    if (!referralCode || !memberRole) {
        showToast('Please fill in all required fields', 'error');
        return;
    }

    if (referralCode.length !== 8) {
        showToast('Referral code must be 8 characters', 'error');
        return;
    }

    // Show loading
    showLoading('Verifying referral code...');

    // Simulate verification delay
    setTimeout(() => {
        // Get family by referral code from centralized storage
        const familyData = getFamilyByReferralCode(referralCode);

        if (!familyData) {
            hideLoading();
            showToast('❌ Invalid referral code. Please check and try again.', 'error');
            return;
        }

        // Add current user to family
        const session = getSessionData();
        
        // Check if user is already a member
        const existingMember = familyData.members.find(m => m.userId === session.userId);
        if (existingMember) {
            hideLoading();
            showToast('You are already a member of this family!', 'info');
            // Still go to dashboard since they're already a member
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
            return;
        }

        // Add new member to family
        familyData.members.push({
            userId: session.userId,
            name: session.name,
            email: session.email,
            role: memberRole,
            isAdmin: false,
            joinedAt: new Date().toISOString()
        });

        // Save updated family data using centralized system
        saveFamilyData(familyData);

        hideLoading();
        showSuccessSection(false, referralCode, familyData.familyName);
        showToast('✅ Successfully joined family vault!', 'success');
        
        console.log('✅ New member added to family:', familyData.familyName);
        console.log('Total members now:', familyData.members.length);
    }, 2000);
}

// Show success section
function showSuccessSection(isCreate, referralCode, familyName) {
    document.getElementById('welcomeSection').style.display = 'none';
    document.getElementById('createSection').style.display = 'none';
    document.getElementById('joinSection').style.display = 'none';
    document.getElementById('successSection').style.display = 'block';

    if (isCreate) {
        document.getElementById('successTitle').textContent = 'Family Vault Created!';
        document.getElementById('successMessage').textContent = `"${familyName}" has been created successfully. Share your referral code with family members.`;
        document.getElementById('referralDisplay').style.display = 'block';
        document.getElementById('displayedCode').textContent = referralCode;
    } else {
        document.getElementById('successTitle').textContent = 'Welcome to the Family!';
        document.getElementById('successMessage').textContent = `You've successfully joined "${familyName}". You now have access to all family medical records.`;
        document.getElementById('referralDisplay').style.display = 'none';
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Copy referral code
function copyReferralCode() {
    const code = document.getElementById('displayedCode').textContent;
    
    // Modern clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(() => {
            showToast('📋 Referral code copied to clipboard!', 'success');
        }).catch(err => {
            fallbackCopyTextToClipboard(code);
        });
    } else {
        fallbackCopyTextToClipboard(code);
    }
}

// Fallback copy method
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.top = '-999999px';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
        showToast('📋 Referral code copied to clipboard!', 'success');
    } catch (err) {
        showToast('Failed to copy. Please copy manually.', 'error');
    }

    document.body.removeChild(textArea);
}

// Share referral code
function shareReferralCode() {
    const code = document.getElementById('displayedCode').textContent;
    const session = getSessionData();
    const familyData = getFamilyData();
    const text = `Join my family's medical vault on Family Medical Vault!\n\nFamily: ${familyData.familyName}\nReferral Code: ${code}\n\nUse this code to access our shared medical records securely.`;

    if (navigator.share) {
        navigator.share({
            title: 'Join My Family Vault',
            text: text
        }).then(() => {
            showToast('✅ Shared successfully!', 'success');
        }).catch(err => {
            if (err.name !== 'AbortError') {
                copyReferralCode();
            }
        });
    } else {
        copyReferralCode();
    }
}

// Go to dashboard
function goToDashboard() {
    window.location.href = 'dashboard.html';
}

// Show loading overlay
function showLoading(message) {
    const overlay = document.getElementById('loadingOverlay');
    const text = document.getElementById('loadingText');
    text.textContent = message;
    overlay.style.display = 'flex';
}

// Hide loading overlay
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    overlay.style.display = 'none';
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Auto-uppercase referral code input
document.addEventListener('DOMContentLoaded', () => {
    const referralInput = document.getElementById('referralCode');
    if (referralInput) {
        referralInput.addEventListener('input', function() {
            this.value = this.value.toUpperCase();
        });
    }
});

console.log('%cFamily Setup Ready', 'color: #0EA5E9; font-weight: bold; font-size: 16px;');
console.log('%c🏠 Create or join your family vault', 'color: #64748B;');