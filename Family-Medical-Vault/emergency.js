// Emergency Access JavaScript - FIXED TO USE REAL FAMILY DATA

// Get session data
function getSessionData() {
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        const session = JSON.parse(sessionData);
        const now = new Date().getTime();
        if (now - session.loginTime < 24 * 60 * 60 * 1000) {
            return session;
        }
    }
    return null;
}

// Get family data from centralized storage
function getFamilyData() {
    const session = getSessionData();
    if (!session) return null;

    const userFamilyRef = localStorage.getItem(`userFamily_${session.userId}`);
    if (!userFamilyRef) return null;

    const familyRef = JSON.parse(userFamilyRef);
    const familyDataStr = localStorage.getItem(`family_${familyRef.familyId}`);
    if (!familyDataStr) return null;

    return JSON.parse(familyDataStr);
}

// Get medical vault data for family
function getMedicalVaultData() {
    const familyData = getFamilyData();
    if (!familyData) return null;

    const vaultDataStr = localStorage.getItem(`medicalVaultData_${familyData.familyId}`);
    if (!vaultDataStr) return null;

    return JSON.parse(vaultDataStr);
}

// Get avatar for relation
function getAvatarForRelation(relation) {
    const avatars = {
        'mother': '👩', 'father': '👨', 'sister': '👩', 'brother': '👨',
        'son': '👦', 'daughter': '👧', 'self': '👤', 'spouse': '💑',
        'grandfather': '👴', 'grandmother': '👵',
        'uncle': '👨', 'aunt': '👩', 'cousin': '👤', 'other': '👤'
    };
    return avatars[relation.toLowerCase()] || '👤';
}

// Calculate age from date of birth
function calculateAge(member) {
    if (!member) return null;

    // Check if member has DOB
    if (member.dob) {
        const birthDate = new Date(member.dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        // Adjust age if birthday hasn't occurred yet this year
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return age;
    }

    // Check if member has age property
    if (member.age) return member.age;

    // Check if member has birth year
    if (member.birthYear) {
        return new Date().getFullYear() - member.birthYear;
    }

    // No age data available
    return null;
}

// Build emergency profiles from real data
function buildEmergencyProfiles() {
    const familyData = getFamilyData();
    const vaultData = getMedicalVaultData();

    if (!familyData) {
        console.error('No family data found');
        return {};
    }

    const profiles = {};

    // Get all family members from centralized storage
    familyData.members.forEach((member, index) => {
        // Find vault member data if exists
        let vaultMember = null;
        if (vaultData && vaultData.familyMembers) {
            vaultMember = vaultData.familyMembers.find(m =>
                m.name === member.name || m.id === index + 1
            );
        }

        // Get documents for this member
        let memberDocuments = [];
        if (vaultData && vaultData.documents) {
            memberDocuments = vaultData.documents.filter(doc =>
                doc.member === member.name || doc.memberId === index + 1
            ).slice(0, 3); // Latest 3 documents
        }

        // Find emergency contact (first admin or first other member)
        let emergencyContact = familyData.members.find(m =>
            m.userId !== member.userId && m.isAdmin
        ) || familyData.members.find(m => m.userId !== member.userId);

        if (!emergencyContact && familyData.members.length > 1) {
            emergencyContact = familyData.members[0].userId === member.userId
                ? familyData.members[1]
                : familyData.members[0];
        }

        // Build profile
        const profileKey = member.role.toLowerCase().replace(/\s+/g, '_');
        profiles[profileKey] = {
            name: member.name,
            relation: member.role.charAt(0).toUpperCase() + member.role.slice(1),
            age: calculateAge(vaultMember || member),
            bloodGroup: (vaultMember && vaultMember.bloodGroup) || member.bloodGroup || 'Not specified',
            avatar: getAvatarForRelation(member.role),
            allergies: (vaultMember && vaultMember.allergies) || member.allergies || ['None known'],
            conditions: (vaultMember && vaultMember.conditions) || member.conditions || ['None'],
            medications: (vaultMember && vaultMember.medications) || [],
            emergencyContact: emergencyContact ? {
                name: emergencyContact.name,
                relation: emergencyContact.role.charAt(0).toUpperCase() + emergencyContact.role.slice(1),
                phone: emergencyContact.phone || '+1 (555) 000-0000'
            } : {
                name: 'Not specified',
                relation: 'N/A',
                phone: 'N/A'
            },
            recentDocuments: memberDocuments.map(doc => ({
                title: doc.title,
                summary: doc.summary || doc.extracted || 'No summary available',
                date: doc.dateDisplay || doc.date
            }))
        };

        // Ensure medications is an array of objects
        if (profiles[profileKey].medications.length === 0) {
            profiles[profileKey].medications = [
                { name: 'No current medications', dosage: '', frequency: '' }
            ];
        } else if (typeof profiles[profileKey].medications[0] === 'string') {
            // Convert string array to object array
            profiles[profileKey].medications = profiles[profileKey].medications.map(med => ({
                name: med,
                dosage: 'As prescribed',
                frequency: 'As directed'
            }));
        }

        // Ensure arrays
        if (typeof profiles[profileKey].allergies === 'string') {
            profiles[profileKey].allergies = [profiles[profileKey].allergies];
        }
        if (typeof profiles[profileKey].conditions === 'string') {
            profiles[profileKey].conditions = [profiles[profileKey].conditions];
        }
    });

    return profiles;
}

// Render member selection cards
function renderMemberCards() {
    const familyData = getFamilyData();
    const vaultData = getMedicalVaultData();

    if (!familyData) {
        document.querySelector('.members-grid').innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <h3 style="color: #64748B; margin-bottom: 16px;">No Family Data Found</h3>
                <p style="color: #94A3B8;">Please set up your family vault first.</p>
                <a href="family-setup.html" class="btn-primary" style="margin-top: 20px; display: inline-block;">Set Up Family</a>
            </div>
        `;
        return;
    }

    const membersGrid = document.querySelector('.members-grid');
    membersGrid.innerHTML = '';

    familyData.members.forEach((member, index) => {
        // Find vault member data if exists
        let vaultMember = null;
        if (vaultData && vaultData.familyMembers) {
            vaultMember = vaultData.familyMembers.find(m =>
                m.name === member.name || m.id === index + 1
            );
        }

        const age = calculateAge(vaultMember || member);
        const ageDisplay = age !== null ? `${age} years` : 'Age not set';
        const bloodGroup = (vaultMember && vaultMember.bloodGroup) || member.bloodGroup || 'Unknown';
        const conditions = (vaultMember && vaultMember.conditions) || member.conditions || [];
        const criticalCount = Array.isArray(conditions) ? conditions.length : 0;
        const avatar = getAvatarForRelation(member.role);
        const profileKey = member.role.toLowerCase().replace(/\s+/g, '_');

        const card = document.createElement('div');
        card.className = 'member-card';
        card.onclick = () => showEmergencyProfile(profileKey);
        card.innerHTML = `
            <div class="member-avatar">${avatar}</div>
            <h3>${member.name}</h3>
            <p class="relation">${member.role.charAt(0).toUpperCase() + member.role.slice(1)}</p>
            <div class="member-info">
                <span class="blood-group">${bloodGroup}</span>
                <span class="age">${ageDisplay}</span>
            </div>
            <div class="critical-badge">${criticalCount > 0 ? criticalCount + ' condition' + (criticalCount !== 1 ? 's' : '') : 'No critical conditions'}</div>
        `;
        membersGrid.appendChild(card);
    });
}

// Show emergency profile
function showEmergencyProfile(memberId) {
    const emergencyProfiles = buildEmergencyProfiles();
    const profile = emergencyProfiles[memberId];

    if (!profile) {
        console.error('Profile not found:', memberId);
        alert('Profile not found. Please try again.');
        return;
    }

    // Hide member selection
    document.querySelector('.member-selection').style.display = 'none';

    // Show emergency profile
    const profileSection = document.getElementById('emergencyProfile');
    profileSection.style.display = 'block';

    // Update profile data
    updateProfileDisplay(profile);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Log access
    logEmergencyAccess(memberId);
}

// Hide emergency profile and return to selection
function hideEmergencyProfile() {
    document.querySelector('.member-selection').style.display = 'block';
    document.getElementById('emergencyProfile').style.display = 'none';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update profile display with data
function updateProfileDisplay(profile) {
    // Update identity
    document.querySelector('.profile-avatar-large').textContent = profile.avatar;
    document.getElementById('profileName').textContent = profile.name;
    const ageText = profile.age !== null ? `${profile.age} years old` : 'Age not set';
    document.getElementById('profileRelation').textContent = `${profile.relation} • ${ageText}`;

    // Update blood group
    document.getElementById('bloodGroup').textContent = profile.bloodGroup;

    // Update allergies
    const allergiesContainer = document.getElementById('allergies');
    allergiesContainer.innerHTML = profile.allergies.map(allergy =>
        `<div class="allergy-tag">${allergy}</div>`
    ).join('');

    // Update conditions
    const conditionsContainer = document.getElementById('conditions');
    conditionsContainer.innerHTML = profile.conditions.map(condition =>
        `<div class="condition-tag">${condition}</div>`
    ).join('');

    // Update medications
    const medicationsContainer = document.getElementById('medications');
    medicationsContainer.innerHTML = profile.medications.length > 0 && profile.medications[0].name
        ? profile.medications.map(med =>
            `<div class="medication-item">
                <strong>${med.name}</strong>${med.dosage ? ' - ' + med.dosage : ''}${med.frequency ? ', ' + med.frequency : ''}
            </div>`
        ).join('')
        : '<div class="medication-item">No current medications</div>';

    // Update emergency contact
    document.querySelector('.emergency-contact .contact-info').innerHTML = `
        <div class="contact-item"><strong>Name:</strong> ${profile.emergencyContact.name}</div>
        <div class="contact-item"><strong>Relation:</strong> ${profile.emergencyContact.relation}</div>
        <div class="contact-item"><strong>Phone:</strong> ${profile.emergencyContact.phone}</div>
    `;

    // Update recent documents
    const documentsContainer = document.querySelector('.emergency-documents');
    if (profile.recentDocuments.length > 0) {
        documentsContainer.innerHTML = profile.recentDocuments.map(doc =>
            `<div class="emergency-doc-card">
                <div class="doc-icon">📄</div>
                <div class="doc-info">
                    <h3>${doc.title}</h3>
                    <p class="doc-summary">${doc.summary}</p>
                    <span class="doc-date">${doc.date}</span>
                </div>
                <button class="btn-view">View</button>
            </div>`
        ).join('');
    } else {
        documentsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #64748B;">
                <p>No recent documents available</p>
            </div>
        `;
    }
}

// Log emergency access
function logEmergencyAccess(memberId) {
    const timestamp = new Date().toISOString();
    const session = getSessionData();

    console.log(`Emergency access logged: ${memberId} at ${timestamp}`);

    const accessLog = {
        memberId: memberId,
        accessedBy: session ? session.userId : 'unknown',
        accessType: 'emergency_view',
        timestamp: timestamp,
        userAgent: navigator.userAgent
    };

    // Store access log
    const logs = JSON.parse(localStorage.getItem('emergencyAccessLogs') || '[]');
    logs.push(accessLog);
    localStorage.setItem('emergencyAccessLogs', JSON.stringify(logs));

    console.log('Access log:', accessLog);
}

// Download PDF function
function downloadPDF() {
    alert('Downloading emergency profile as PDF...\n\nIn production, this would generate a formatted PDF with all emergency information.');
    console.log('PDF download initiated');
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    console.log('Emergency Access page loaded');

    // Check authentication
    const session = getSessionData();
    if (!session || !session.isLoggedIn) {
        alert('Please sign in to access emergency profiles.');
        window.location.href = 'login.html';
        return;
    }

    // Render member cards with real data
    renderMemberCards();

    console.log('Emergency profiles ready');
});

// Handle browser back button
window.addEventListener('popstate', () => {
    const profileVisible = document.getElementById('emergencyProfile').style.display !== 'none';
    if (profileVisible) {
        hideEmergencyProfile();
    }
});

// Add print styles dynamically
const printStyles = document.createElement('style');
printStyles.media = 'print';
printStyles.textContent = `
    @media print {
        .emergency-header,
        .back-to-selection,
        .profile-actions,
        .btn-view,
        .qr-section {
            display: none !important;
        }
        
        .emergency-page {
            background: white !important;
        }
        
        .critical-info-card {
            border: 3px solid black !important;
            page-break-after: always;
        }
        
        .emergency-profile {
            padding: 20px;
        }
        
        h1, h2, h3 {
            color: black !important;
        }
        
        .critical-item {
            border: 2px solid black !important;
            background: white !important;
        }
    }
`;
document.head.appendChild(printStyles);

// Log ready state
console.log('%cEmergency Access Ready', 'color: #EF4444; font-weight: bold; font-size: 16px;');
console.log('%c⚠️ Emergency Mode Active', 'color: #DC2626; font-weight: bold;');
console.log('%c✅ Using Real Family Data', 'color: #10B981; font-weight: bold;');