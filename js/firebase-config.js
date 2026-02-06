/**
 * Firebase Configuration & Initialization
 * Safe and secure configuration for Firestore and Authentication
 */

// Initialize Firebase
// Replace these values with your actual Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyDkom84Eeu0bB0StOmw6LS3VDHIdMgK8ok",
  authDomain: "study-planner-4ca17.firebaseapp.com",
  projectId: "study-planner-4ca17",
  storageBucket: "study-planner-4ca17.firebasestorage.app",
  messagingSenderId: "226429771240",
  appId: "1:226429771240:web:734f80053681e675b4d85d"
};

// Initialize Firebase
let app;
let auth;
let db;
let firebaseInitialized = new Promise((resolve) => {
    // Wait for Firebase SDK to be available
    function checkFirebase() {
        if (typeof firebase === 'undefined' || !firebase.firestore) {
            setTimeout(checkFirebase, 100);
            return;
        }
        
        try {
            app = firebase.initializeApp(firebaseConfig);
            auth = firebase.auth(app);
            db = firebase.firestore(app);
            
            // Enable offline persistence
            db.enablePersistence()
                .catch((err) => {
                    if (err.code == 'failed-precondition') {
                        console.warn('Multiple tabs open, persistence can only be supported in one tab at a time.');
                    } else if (err.code == 'unimplemented') {
                        console.warn('The current browser does not support persistence in Firestore.');
                    }
                });

            console.log('Firebase initialized successfully');
            resolve({ db, auth, app });
        } catch (error) {
            console.error('Firebase initialization error:', error);
            resolve({ db: null, auth: null, app: null });
        }
    }
    
    checkFirebase();
});

/**
 * Wait for Firebase to be initialized
 */
async function waitForFirebase() {
    const result = await firebaseInitialized;
    if (!result.db) {
        throw new Error('Firebase failed to initialize');
    }
    return result;
}

/**
 * Check if Firebase is ready
 */
function isFirebaseReady() {
    return db !== null && db !== undefined;
}

/**
 * Admin Authentication Check
 * Ensures only admin users can access the dashboard
 */
async function checkAdminAccess() {
    return new Promise((resolve) => {
        auth.onAuthStateChanged(async (user) => {
            if (user) {
                try {
                    // Get user document to check admin role
                    const userRef = db.collection('users').doc(user.uid);
                    const userDoc = await userRef.get();
                    
                    if (userDoc.exists) {
                        const userData = userDoc.data();
                        const isAdmin = userData.role === 'admin' || userData.isAdmin === true;
                        
                        if (isAdmin) {
                            resolve({ granted: true, user });
                        } else {
                            console.error('User is not an admin');
                            resolve({ granted: false, user: null });
                        }
                    } else {
                        console.error('User document not found');
                        resolve({ granted: false, user: null });
                    }
                } catch (error) {
                    console.error('Error checking admin status:', error);
                    resolve({ granted: false, user: null });
                }
            } else {
                resolve({ granted: false, user: null });
            }
        });
    });
}

/**
 * Get current user UID
 */
function getCurrentUserUID() {
    return auth.currentUser?.uid || null;
}

/**
 * Get current user email
 */
function getCurrentUserEmail() {
    return auth.currentUser?.email || null;
}

/**
 * Logout user
 */
async function logoutUser() {
    try {
        await auth.signOut();
        return true;
    } catch (error) {
        console.error('Logout error:', error);
        return false;
    }
}

/**
 * Secure timestamp
 */
function getSecureTimestamp() {
    return new Date().toISOString();
}
