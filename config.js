// Configuration and Settings Management
class Config {
    constructor() {
        this.settings = this.loadSettings();
        this.initialize();
    }

    initialize() {
        this.applyTheme(this.settings.theme);
        this.applyLanguage(this.settings.language);
    }

    loadSettings() {
        const defaultSettings = {
            theme: 'light',
            language: 'en',
            apiKey: null,
            firstVisit: true,
            enableAnalytics: false
        };

        try {
            const saved = localStorage.getItem('medipredict_settings');
            if (saved) {
                return { ...defaultSettings, ...JSON.parse(saved) };
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }

        return defaultSettings;
    }

    saveSettings() {
        try {
            localStorage.setItem('medipredict_settings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    getApiKey() {
        return this.settings.apiKey;
    }

    setApiKey(apiKey) {
        if (apiKey && apiKey.startsWith('sk-')) {
            this.settings.apiKey = apiKey;
            this.settings.firstVisit = false;
            this.saveSettings();
            this.updateUI();
            return true;
        }
        return false;
    }

    clearApiKey() {
        this.settings.apiKey = null;
        this.saveSettings();
        this.updateUI();
    }

    setTheme(theme) {
        this.settings.theme = theme;
        this.saveSettings();
        this.applyTheme(theme);
    }

    setLanguage(language) {
        this.settings.language = language;
        this.saveSettings();
        this.applyLanguage(language);
    }

    applyTheme(theme) {
        let actualTheme = theme;
        
        if (theme === 'auto') {
            actualTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }

        document.documentElement.setAttribute('data-theme', actualTheme);
        
        // Update theme toggle button
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = actualTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    applyLanguage(language) {
        // Update language selects
        const languageSelects = document.querySelectorAll('#languageSelect, #languageSelectNav');
        languageSelects.forEach(select => {
            select.value = language;
        });
        
        // In a real app, you would update all text content here
        console.log('Language changed to:', language);
    }

    hasApiKey() {
        return !!this.settings.apiKey;
    }

    isFirstVisit() {
        return this.settings.firstVisit;
    }

    markVisited() {
        this.settings.firstVisit = false;
        this.saveSettings();
    }

    updateUI() {
        // Update API status indicators
        const hasKey = this.hasApiKey();
        
        // Update API status banner
        const apiStatusBanner = document.getElementById('chatApiStatus');
        if (apiStatusBanner) {
            if (hasKey) {
                apiStatusBanner.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <span>AI Chat features are active</span>
                `;
                apiStatusBanner.className = 'api-status-banner connected';
            } else {
                apiStatusBanner.innerHTML = `
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>API key required for AI chat features</span>
                    <button id="setupApi" class="btn btn-small">Setup API Key</button>
                `;
                apiStatusBanner.className = 'api-status-banner';
            }
        }

        // Update settings modal API status
        const apiStatus = document.getElementById('apiStatus');
        if (apiStatus) {
            if (hasKey) {
                apiStatus.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <span>API key configured and working</span>
                `;
                apiStatus.className = 'api-status connected';
            } else {
                apiStatus.innerHTML = `
                    <i class="fas fa-times-circle"></i>
                    <span>No API key configured</span>
                `;
                apiStatus.className = 'api-status disconnected';
            }
        }

        // Update AI chat badge
        const aiBadge = document.getElementById('aiBadge');
        if (aiBadge) {
            if (hasKey) {
                aiBadge.textContent = 'ACTIVE';
                aiBadge.style.background = 'var(--secondary)';
            } else {
                aiBadge.textContent = 'API KEY NEEDED';
                aiBadge.style.background = 'var(--warning)';
            }
        }

        // Update API key input field
        const apiKeyInput = document.getElementById('apiKeyInput');
        if (apiKeyInput) {
            apiKeyInput.value = this.settings.apiKey || '';
        }
    }

    async testApiConnection() {
        if (!this.hasApiKey()) {
            throw new Error('No API key configured');
        }

        try {
            const response = await fetch('https://api.openai.com/v1/models', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.settings.apiKey}`
                }
            });

            if (response.ok) {
                return { success: true, message: 'API connection successful' };
            } else {
                throw new Error(`API error: ${response.status}`);
            }
        } catch (error) {
            throw new Error(`Connection failed: ${error.message}`);
        }
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This will remove your API key and reset all settings.')) {
            localStorage.removeItem('medipredict_settings');
            localStorage.removeItem('medipredict_errors');
            this.settings = this.loadSettings();
            this.initialize();
            this.updateUI();
            alert('All data has been cleared. The page will reload.');
            window.location.reload();
        }
    }
}

// Initialize global configuration
window.AppConfig = new Config();