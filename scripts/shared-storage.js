// shared-storage-firebase.js
class FirebaseStorage {
    constructor() {
        // 🔥 YOUR UPDATED FIREBASE CONFIG
        this.firebaseConfig = {
            apiKey: "AIzaSyD-FE6-LeZjl9GBn61dqKzbX34mI20LXD4",
            authDomain: "krishna-4422.firebaseapp.com",
            databaseURL: "https://krishna-4422-default-rtdb.firebaseio.com",
            projectId: "krishna-4422",
            storageBucket: "krishna-4422.firebasestorage.app",
            messagingSenderId: "632904988205",
            appId: "1:632904988205:web:61b65635a1262084baeaa4"
        };
        
        this.app = null;
        this.db = null;
        this.listeners = [];
        this.initialized = false;
        
        console.log('🚀 Initializing Firebase with your NEW config...');
        console.log('📊 Database URL:', this.firebaseConfig.databaseURL);
        this.initializeFirebase();
    }

    async initializeFirebase() {
        try {
            // Load Firebase scripts
            console.log('📥 Loading Firebase scripts...');
            await this.loadScript('https://www.gstatic.com/firebasejs/9.6.10/firebase-app-compat.js');
            await this.loadScript('https://www.gstatic.com/firebasejs/9.6.10/firebase-database-compat.js');
            
            console.log('🔥 Initializing Firebase app...');
            // Initialize Firebase
            this.app = firebase.initializeApp(this.firebaseConfig);
            this.db = firebase.database();
            this.initialized = true;
            
            console.log('✅ Firebase initialized successfully with new database!');
            console.log('🎯 Project: krishna-4422');
            console.log('📊 Database URL:', this.firebaseConfig.databaseURL);
            
            // Test connection to new database
            await this.testConnection();
        } catch (error) {
            console.error('❌ Firebase initialization error:', error);
        }
    }

    loadScript(src) {
        return new Promise((resolve, reject) => {
            // Check if already loaded
            if (document.querySelector(`script[src="${src}"]`)) {
                console.log('📚 Script already loaded:', src);
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = src;
            script.onload = () => {
                console.log('✅ Loaded:', src);
                resolve();
            };
            script.onerror = (error) => {
                console.error('❌ Failed to load:', src, error);
                reject(error);
            };
            document.head.appendChild(script);
        });
    }

    async waitForInitialization() {
        let attempts = 0;
        while (!this.initialized && attempts < 50) { // 5 second timeout
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        if (!this.initialized) {
            throw new Error('Firebase initialization timeout');
        }
    }

    async init() {
        try {
            await this.waitForInitialization();
            console.log('🎯 Firebase storage ready for use');
            console.log('🏠 Using database: krishna-4422');
            return true;
        } catch (error) {
            console.error('❌ Firebase init failed:', error);
            return false;
        }
    }

    // Generic storage methods
    async setItem(key, value) {
        try {
            await this.waitForInitialization();
            await this.db.ref(key).set(value);
            console.log('💾 Saved to Firebase:', key, value);
            return true;
        } catch (error) {
            console.error('❌ Error setting item in Firebase:', error);
            return false;
        }
    }

    async getItem(key) {
        try {
            await this.waitForInitialization();
            const snapshot = await this.db.ref(key).once('value');
            const value = snapshot.val();
            console.log('📥 Retrieved from Firebase:', key, value);
            return value;
        } catch (error) {
            console.error('❌ Error getting item from Firebase:', error);
            return null;
        }
    }

    async removeItem(key) {
        try {
            await this.waitForInitialization();
            await this.db.ref(key).remove();
            console.log('🗑️ Removed from Firebase:', key);
            return true;
        } catch (error) {
            console.error('❌ Error removing item from Firebase:', error);
            return false;
        }
    }

    // Games specific methods
    async getGames() {
        try {
            await this.waitForInitialization();
            const snapshot = await this.db.ref('games').once('value');
            const games = snapshot.val() || {};
            console.log('📥 Games loaded from Firebase. Total games:', Object.keys(games).length);
            return games;
        } catch (error) {
            console.error('❌ Error getting games from Firebase:', error);
            return {};
        }
    }

    async saveGames(games) {
        try {
            await this.waitForInitialization();
            console.log('💾 Saving games to Firebase...');
            await this.db.ref('games').set(games);
            console.log('✅ Games saved successfully to krishna-4422!');
            this.notifyListeners(games);
            return true;
        } catch (error) {
            console.error('❌ Error saving games to Firebase:', error);
            return false;
        }
    }

    // ⚡ INSTANT REAL-TIME UPDATES
    startMonitoring(callback) {
        console.log('🔔 Starting real-time monitoring for krishna-4422...');
        this.addListener(callback);
        
        this.waitForInitialization().then(() => {
            console.log('👂 Listening for real-time changes...');
            
            this.db.ref('games').on('value', (snapshot) => {
                const games = snapshot.val() || {};
                console.log('🔄 REAL-TIME UPDATE: Games changed in krishna-4422');
                callback(games);
            }, (error) => {
                console.error('❌ Firebase monitoring error:', error);
            });
        }).catch(error => {
            console.error('❌ Failed to start monitoring:', error);
        });
    }

    stopMonitoring() {
        if (this.db) {
            this.db.ref('games').off();
            console.log('🔕 Real-time monitoring stopped');
        }
        this.listeners = [];
    }

    addListener(callback) {
        this.listeners.push(callback);
    }

    removeListener(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    notifyListeners(games) {
        this.listeners.forEach(listener => {
            try {
                listener(games);
            } catch (error) {
                console.error('❌ Error in listener:', error);
            }
        });
    }

    async forceSync() {
        console.log('🔄 Manual sync requested from krishna-4422');
        return await this.getGames();
    }

    async clearAll() {
        try {
            await this.waitForInitialization();
            await this.db.ref('games').set({});
            console.log('🗑️ All games cleared from krishna-4422 database');
            return true;
        } catch (error) {
            console.error('❌ Error clearing games:', error);
            return false;
        }
    }

    // Test connection
    async testConnection() {
        try {
            await this.waitForInitialization();
            console.log('🧪 Testing Firebase connection to krishna-4422...');
            
            // Test write operation
            await this.db.ref('connectionTest').set({ 
                timestamp: Date.now(),
                message: 'Firebase connection test successful',
                project: 'krishna-4422',
                database: 'https://krishna-4422-default-rtdb.firebaseio.com/'
            });
            
            // Test read operation
            const snapshot = await this.db.ref('connectionTest').once('value');
            const data = snapshot.val();
            
            console.log('✅ Firebase connection test passed!', data);
            return true;
        } catch (error) {
            console.error('❌ Firebase connection test failed:', error);
            return false;
        }
    }

    // Subscribe to real-time changes for any path
    subscribe(path, callback) {
        this.waitForInitialization().then(() => {
            console.log('👂 Subscribing to:', path);
            this.db.ref(path).on('value', (snapshot) => {
                const value = snapshot.val();
                callback(value);
            });
        }).catch(error => {
            console.error('❌ Subscription failed:', error);
        });
    }

    // Unsubscribe from real-time changes
    unsubscribe(path) {
        if (this.db) {
            this.db.ref(path).off();
            console.log('🔕 Unsubscribed from:', path);
        }
    }

    // Get current database info
    getDatabaseInfo() {
        return {
            projectId: this.firebaseConfig.projectId,
            databaseURL: this.firebaseConfig.databaseURL,
            initialized: this.initialized
        };
    }
}

// Create global instance
const sharedStorage = new FirebaseStorage();

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 Page loaded, initializing Firebase with krishna-4422...');
    sharedStorage.init().then(success => {
        if (success) {
            console.log('🎉 Firebase fully initialized and ready!');
            console.log('🏠 Database: krishna-4422');
        } else {
            console.error('💥 Firebase initialization failed');
        }
    });
});

console.log('🎯 Firebase storage system loaded for krishna-4422');