// Clean Authentication System - FIXED
console.log('%c🔐 Authentication System Ready', 'color: #10B981; font-weight: bold');

function checkAuth() {
    const session = getSession();
    if (session && session.isLoggedIn) {
        const familyData = localStorage.getItem('familyData');
        window.location.href = familyData ? 'dashboard.html' : 'family-setup.html';
    }
}

function getSession() {
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        try {
            const session = JSON.parse(sessionData);
            const now = new Date().getTime();
            if (now - session.loginTime < 24 * 60 * 60 * 1000) {
                return session;
            }
        } catch (e) {
            console.error('Session error:', e);
        }
    }
    return null;
}

function createSession(user) {
    const session = {
        isLoggedIn: true,
        userId: user.id || user.uid || 'user_' + Date.now(),
        email: user.email,
        name: user.name || user.displayName || user.email.split('@')[0],
        provider: user.provider || 'email',
        picture: user.picture || user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=0EA5E9&color=fff`,
        loginTime: new Date().getTime()
    };
    localStorage.setItem('userSession', JSON.stringify(session));
    console.log('✅ Session created for:', session.name);
    return session;
}

function demoLogin() {
    showLoading('Loading demo...');
    setTimeout(() => {
        createSession({
            id: 'demo',
            email: 'demo@test.com',
            name: 'Demo User',
            provider: 'demo'
        });
        hideLoading();
        window.location.href = 'family-setup.html';
    }, 1000);
}

function showLoading(msg) {
    let overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
        const text = document.getElementById('loadingMessage');
        if (text) text.textContent = msg;
    }
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}

function showToast(msg, type) {
    console.log(msg);
}

document.addEventListener('DOMContentLoaded', checkAuth);