/**
 * Login Page Script - Interactive Authentication
 */

const ADMIN_EMAIL = 'admin2010@gmail.com';
const ADMIN_PASSWORD = 'Admin@Study-Planner';

let loginAttempts = 0;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_TIME = 15 * 60 * 1000; // 15 minutes

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('passwordToggle');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordToggle.innerHTML = '<i class="fas fa-eye-slash"></i>';
        passwordToggle.title = 'Hide password';
    } else {
        passwordInput.type = 'password';
        passwordToggle.innerHTML = '<i class="fas fa-eye"></i>';
        passwordToggle.title = 'Show password';
    }
}

/**
 * Validate email format
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Real-time email validation
 */
function setupEmailValidation() {
    const emailInput = document.getElementById('email');
    
    emailInput.addEventListener('input', () => {
        const email = emailInput.value.trim();
        
        if (email && !validateEmail(email)) {
            emailInput.style.borderColor = '#e74c3c';
        } else if (email) {
            emailInput.style.borderColor = '#2ecc71';
        } else {
            emailInput.style.borderColor = '#e0e0e0';
        }
    });
}

/**
 * Auto-clear error message on input
 */
function setupErrorClear() {
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('errorMessage');
    
    [emailInput, passwordInput].forEach(input => {
        input.addEventListener('input', () => {
            errorMessage.style.display = 'none';
            errorMessage.textContent = '';
        });
    });
}

/**
 * Handle login form submission
 */
function handleLoginSubmit(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    // Clear previous messages
    errorMessage.style.display = 'none';
    successMessage.style.display = 'none';

    // Validate input
    if (!email || !password) {
        showError('Email and password are required');
        return;
    }

    if (!validateEmail(email)) {
        showError('Please enter a valid email address');
        return;
    }

    // Check login attempts
    if (loginAttempts >= MAX_LOGIN_ATTEMPTS) {
        showError('Too many failed attempts. Please try again later.');
        loginBtn.disabled = true;
        setTimeout(() => {
            loginAttempts = 0;
            loginBtn.disabled = false;
            showToast('You can try again now', 'info');
        }, LOCKOUT_TIME);
        return;
    }

    // Show loading state
    loginBtn.disabled = true;
    const originalContent = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

    // Simulate network delay
    setTimeout(() => {
        // Simple email and password check
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            // Login successful
            loginAttempts = 0;

            // Store credentials and login state
            localStorage.setItem('adminLoggedIn', 'true');
            localStorage.setItem('adminEmail', email);
            
            if (rememberMe) {
                localStorage.setItem('rememberEmail', 'true');
            } else {
                localStorage.removeItem('rememberEmail');
            }

            // Show success message
            successMessage.style.display = 'block';
            showToast('Login successful!', 'success');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);

        } else {
            // Login failed
            loginAttempts++;
            const attemptsLeft = MAX_LOGIN_ATTEMPTS - loginAttempts;
            
            if (attemptsLeft > 0) {
                showError(`Invalid email or password. ${attemptsLeft} attempt(s) remaining.`);
            } else {
                showError('Too many failed attempts. Please try again later.');
                loginBtn.disabled = true;
                setTimeout(() => {
                    loginAttempts = 0;
                    loginBtn.disabled = false;
                }, LOCKOUT_TIME);
            }
            
            resetLoginButton(loginBtn, originalContent);
        }
    }, 600);
}

/**
 * Reset login button
 */
function resetLoginButton(btn, originalContent) {
    btn.disabled = false;
    btn.innerHTML = originalContent || '<i class="fas fa-sign-in-alt"></i> Login';
}

/**
 * Show error message
 */
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.style.display = 'block';
    }
    showToast(message, 'error');
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast active ${type}`;

    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

/**
 * Load remembered email
 */
function loadRememberedEmail() {
    const rememberEmail = localStorage.getItem('rememberEmail');
    const adminEmail = localStorage.getItem('adminEmail');

    if (rememberEmail === 'true' && adminEmail) {
        document.getElementById('email').value = adminEmail;
        document.getElementById('rememberMe').checked = true;
    }
}

/**
 * Setup keyboard shortcuts
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+L or Cmd+L to focus email
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            document.getElementById('email').focus();
        }
        
        // Ctrl+P or Cmd+P to focus password
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            document.getElementById('password').focus();
        }
    });
}

/**
 * Demo mode - show credentials hint
 */
function setupDemoMode() {
    const demoKey = 'demo';
    let keyPressSequence = '';
    
    document.addEventListener('keydown', (e) => {
        keyPressSequence += e.key.toLowerCase();
        
        if (keyPressSequence.includes(demoKey)) {
            if (keyPressSequence.endsWith(demoKey)) {
                document.getElementById('email').value = ADMIN_EMAIL;
                document.getElementById('password').value = ADMIN_PASSWORD;
                showToast('Demo credentials filled!', 'info');
            }
        }
        
        if (keyPressSequence.length > 10) {
            keyPressSequence = keyPressSequence.slice(-5);
        }
    });
}

/**
 * Initialize on page load
 */
document.addEventListener('DOMContentLoaded', () => {
    // Load remembered email
    loadRememberedEmail();

    // Setup event listeners
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    const passwordToggle = document.getElementById('passwordToggle');
    if (passwordToggle) {
        passwordToggle.addEventListener('click', (e) => {
            e.preventDefault();
            togglePasswordVisibility();
        });
    }

    // Setup real-time validations
    setupEmailValidation();
    setupErrorClear();
    setupKeyboardShortcuts();
    setupDemoMode();

    // Focus email field on load
    setTimeout(() => {
        document.getElementById('email').focus();
    }, 200);

    console.log('✓ Interactive login page ready');
    console.log('💡 Tip: Type "demo" to auto-fill credentials');
    console.log('⌨️ Shortcuts: Ctrl+L (email), Ctrl+P (password)');
});
