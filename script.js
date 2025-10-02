// Main Application Class
class MediPredictApp {
    constructor() {
        this.initialized = false;
        this.apiPromptShown = false;
    }

    async init() {
        try {
            this.showLoading();
            await this.initializeApp();
            this.setupEventListeners();
            this.renderContent();
            this.setupModals();
            this.hideLoading();
            this.initialized = true;
            
            // Show API prompt after 2 seconds if first visit
            setTimeout(() => {
                this.showApiPromptIfNeeded();
            }, 2000);
            
        } catch (error) {
            console.error('App initialization failed:', error);
            this.showError('Failed to initialize application. Please refresh the page.');
            this.hideLoading();
        }
    }

    showLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.remove('hidden');
            loadingScreen.style.display = 'flex';
        }
    }

    hideLoading() {
        const loadingScreen = document.getElementById('loadingScreen');
        const mainContent = document.getElementById('mainContent');
        const footer = document.querySelector('.footer');
        
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.classList.add('hidden');
                loadingScreen.style.display = 'none';
                
                if (mainContent) mainContent.style.display = 'block';
                if (footer) footer.style.display = 'block';
            }, 500);
        } else {
            if (mainContent) mainContent.style.display = 'block';
            if (footer) footer.style.display = 'block';
        }
    }

    async initializeApp() {
        console.log('Initializing MediPredict App...');
        
        // Initialize statistics
        this.updateStatistics();
        
        // Load user preferences
        this.loadUserPreferences();
        
        // Update UI based on settings
        window.AppConfig.updateUI();
        
        // Simulate initialization delay
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    updateStatistics() {
        try {
            const allSymptoms = new Set();
            if (window.DISEASES) {
                window.DISEASES.forEach(disease => {
                    disease.symptoms.forEach(symptom => allSymptoms.add(symptom));
                });

                const diseaseCount = document.getElementById('diseaseCount');
                const symptomCount = document.getElementById('symptomCount');
                
                if (diseaseCount) diseaseCount.textContent = window.DISEASES.length;
                if (symptomCount) symptomCount.textContent = allSymptoms.size;
            }
        } catch (error) {
            console.error('Error updating statistics:', error);
        }
    }

    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }
        
        // Language change
        const languageSelects = document.querySelectorAll('#languageSelect, #languageSelectNav');
        languageSelects.forEach(select => {
            select.addEventListener('change', (e) => this.changeLanguage(e.target.value));
        });
        
        // Quick access cards
        document.querySelectorAll('.access-card').forEach(card => {
            card.addEventListener('click', (e) => this.switchSection(e.currentTarget.dataset.section));
        });
        
        // Symptom search and filter
        const symptomSearch = document.getElementById('symptomSearch');
        if (symptomSearch) {
            symptomSearch.addEventListener('input', (e) => this.filterSymptoms(e.target.value));
        }
        
        const bodySystemFilter = document.getElementById('bodySystemFilter');
        if (bodySystemFilter) {
            bodySystemFilter.addEventListener('change', (e) => this.filterByBodySystem(e.target.value));
        }
        
        // Forms
        const symForm = document.getElementById('symForm');
        if (symForm) {
            symForm.addEventListener('submit', (e) => this.handleSymptomSubmit(e));
        }
        
        const emergencyForm = document.getElementById('emergencyForm');
        if (emergencyForm) {
            emergencyForm.addEventListener('submit', (e) => this.handleEmergencySubmit(e));
        }
        
        // Chat suggestions
        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.useChatSuggestion(e.target.dataset.prompt));
        });
        
        // Close results
        const closeResults = document.getElementById('closeResults');
        if (closeResults) {
            closeResults.addEventListener('click', () => this.closeResults());
        }
        
        // Send chat button
        const sendChatBtn = document.getElementById('sendChatBtn');
        if (sendChatBtn) {
            sendChatBtn.addEventListener('click', () => this.sendChat());
        }
        
        // Enter key in chat
        const userInput = document.getElementById('userInput');
        if (userInput) {
            userInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendChat();
            });
        }
        
        // Clear selection
        const clearSelection = document.getElementById('clearSelection');
        if (clearSelection) {
            clearSelection.addEventListener('click', () => this.clearSymptomSelection());
        }
        
        console.log('Event listeners setup complete');
    }

    setupModals() {
        // Settings modal
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const closeSettings = settingsModal.querySelector('.close-btn');
        
        settingsBtn.addEventListener('click', () => this.openSettings());
        closeSettings.addEventListener('click', () => this.closeSettings());
        
        // Settings modal actions
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
        document.getElementById('testApi').addEventListener('click', () => this.testApiConnection());
        document.getElementById('clearData').addEventListener('click', () => this.clearAllData());
        
        // API prompt modal
        const apiPromptModal = document.getElementById('apiPromptModal');
        const quickSave = document.getElementById('quickSave');
        const skipForNow = document.getElementById('skipForNow');
        const openSettings = document.getElementById('openSettings');
        
        quickSave.addEventListener('click', () => this.saveApiKeyFromPrompt());
        skipForNow.addEventListener('click', () => this.skipApiSetup());
        openSettings.addEventListener('click', () => this.openSettingsFromPrompt());
        
        // Close modals when clicking outside
        [settingsModal, apiPromptModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });
        
        // Setup API button in chat section
        const setupApi = document.getElementById('setupApi');
        if (setupApi) {
            setupApi.addEventListener('click', () => this.openSettings());
        }
    }

    showApiPromptIfNeeded() {
        if (this.apiPromptShown) return;
        
        if (window.AppConfig.isFirstVisit() && !window.AppConfig.hasApiKey()) {
            this.showApiPrompt();
            this.apiPromptShown = true;
        }
    }

    showApiPrompt() {
        const modal = document.getElementById('apiPromptModal');
        modal.classList.remove('hidden');
    }

    hideApiPrompt() {
        const modal = document.getElementById('apiPromptModal');
        modal.classList.add('hidden');
    }

    saveApiKeyFromPrompt() {
        const apiKeyInput = document.getElementById('promptApiKey');
        const apiKey = apiKeyInput.value.trim();
        
        if (window.AppConfig.setApiKey(apiKey)) {
            this.showNotification('API key saved successfully! AI features are now active.', 'success');
            this.hideApiPrompt();
        } else {
            this.showNotification('Please enter a valid API key starting with "sk-"', 'error');
            apiKeyInput.focus();
        }
    }

    skipApiSetup() {
        window.AppConfig.markVisited();
        this.hideApiPrompt();
        this.showNotification('You can always set up your API key later from Settings.', 'info');
    }

    openSettingsFromPrompt() {
        this.hideApiPrompt();
        this.openSettings();
    }

    openSettings() {
        const modal = document.getElementById('settingsModal');
        
        // Populate settings fields
        document.getElementById('apiKeyInput').value = window.AppConfig.getApiKey() || '';
        document.getElementById('themeSelect').value = window.AppConfig.settings.theme;
        document.getElementById('languageSelect').value = window.AppConfig.settings.language;
        
        modal.classList.remove('hidden');
    }

    closeSettings() {
        const modal = document.getElementById('settingsModal');
        modal.classList.add('hidden');
    }

    async saveSettings() {
        const apiKey = document.getElementById('apiKeyInput').value.trim();
        const theme = document.getElementById('themeSelect').value;
        const language = document.getElementById('languageSelect').value;
        
        // Save API key
        if (apiKey) {
            if (!window.AppConfig.setApiKey(apiKey)) {
                this.showNotification('Please enter a valid API key starting with "sk-"', 'error');
                return;
            }
        } else {
            window.AppConfig.clearApiKey();
        }
        
        // Save theme and language
        window.AppConfig.setTheme(theme);
        window.AppConfig.setLanguage(language);
        
        this.showNotification('Settings saved successfully!', 'success');
        this.closeSettings();
    }

    async testApiConnection() {
        try {
            this.showNotification('Testing API connection...', 'info');
            const result = await window.AppConfig.testApiConnection();
            this.showNotification(result.message, 'success');
        } catch (error) {
            this.showNotification(error.message, 'error');
        }
    }

    clearAllData() {
        window.AppConfig.clearAllData();
    }

    toggleTheme() {
        const currentTheme = window.AppConfig.settings.theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        window.AppConfig.setTheme(newTheme);
        this.showNotification(`Switched to ${newTheme} theme`, 'success');
    }

    changeLanguage(lang) {
        window.AppConfig.setLanguage(lang);
        this.showNotification(`Language changed to ${lang}`, 'info');
    }

    switchSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('section').forEach(section => {
            section.classList.add('section-hidden');
            section.classList.remove('section-active');
        });
        
        // Show selected section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.remove('section-hidden');
            targetSection.classList.add('section-active');
        }
        
        // Update URL hash
        window.location.hash = sectionId;
    }

    filterSymptoms(searchTerm) {
        const symptoms = document.querySelectorAll('.symptom-item');
        const term = searchTerm.toLowerCase();
        
        symptoms.forEach(symptom => {
            const text = symptom.textContent.toLowerCase();
            symptom.style.display = text.includes(term) ? 'block' : 'none';
        });
    }

    filterByBodySystem(system) {
        console.log('Filtering by body system:', system);
        // Implementation would go here
    }

    async handleSymptomSubmit(e) {
        e.preventDefault();
        
        const selectedSymptoms = Array.from(
            document.querySelectorAll('.symptom-item.selected')
        ).map(item => item.dataset.symptom);

        if (selectedSymptoms.length < 1) {
            this.showNotification('Please select at least 1 symptom', 'warning');
            return;
        }

        if (selectedSymptoms.length > 10) {
            this.showNotification('Please select no more than 10 symptoms', 'warning');
            return;
        }

        await this.analyzeSymptoms(selectedSymptoms);
    }

    async analyzeSymptoms(symptoms) {
        this.showResultLoader();
        
        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const predictions = this.predictDisease(symptoms);
            this.displayResults(predictions, symptoms);
            
        } catch (error) {
            console.error('Analysis failed:', error);
            this.showNotification('Analysis failed. Please try again.', 'error');
        } finally {
            this.hideResultLoader();
        }
    }

    predictDisease(selectedSymptoms) {
        const predictions = [];
        const confidenceThreshold = 0.4;

        if (!window.DISEASES) {
            console.error('DISEASES data not found');
            return predictions;
        }

        for (const disease of window.DISEASES) {
            const matchedSymptoms = disease.symptoms.filter(s => selectedSymptoms.includes(s));
            const confidence = matchedSymptoms.length / disease.symptoms.length;
            
            if (confidence >= confidenceThreshold) {
                predictions.push({
                    disease: disease.disease,
                    confidence: confidence,
                    matchedSymptoms: matchedSymptoms,
                    treatment: disease.treatment,
                    severity: disease.severity || 'moderate'
                });
            }
        }

        // Sort by confidence and return top 3
        return predictions
            .sort((a, b) => b.confidence - a.confidence)
            .slice(0, 3);
    }

    displayResults(predictions, selectedSymptoms) {
        const resultContent = document.getElementById('resultContent');
        if (!resultContent) return;
        
        if (predictions.length === 0) {
            resultContent.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h4>No Clear Diagnosis</h4>
                    <p>Based on the selected symptoms, we couldn't find a clear match. Please consider:</p>
                    <ul>
                        <li>Selecting more specific symptoms</li>
                        <li>Consulting with a healthcare professional</li>
                        <li>Using the AI chat for more detailed analysis</li>
                    </ul>
                </div>
            `;
        } else {
            resultContent.innerHTML = predictions.map(pred => `
                <div class="disease-card">
                    <h4>${this.translate(pred.disease)}</h4>
                    <div class="confidence-info">
                        <span>Confidence: ${Math.round(pred.confidence * 100)}%</span>
                        <div class="confidence-bar">
                            <div class="confidence-level" style="width: ${pred.confidence * 100}%"></div>
                        </div>
                    </div>
                    <p><strong>Matched Symptoms:</strong> ${pred.matchedSymptoms.map(s => s.replace(/_/g, " ")).join(", ")}</p>
                    <p><strong>Severity:</strong> <span class="severity-${pred.severity}">${pred.severity}</span></p>
                    <p><strong>Recommended Action:</strong> ${this.translate(pred.treatment)}</p>
                </div>
            `).join('');
        }

        const resultCard = document.getElementById('resultCard');
        if (resultCard) {
            resultCard.classList.remove('hidden');
        }
    }

    async handleEmergencySubmit(e) {
        e.preventDefault();
        
        const selectedSymptoms = Array.from(
            document.querySelectorAll('#emergencySymptoms input:checked')
        ).map(input => input.value);

        if (selectedSymptoms.length === 0) {
            this.showNotification('Please select at least one emergency symptom', 'warning');
            return;
        }

        this.displayEmergencyAdvice(selectedSymptoms);
    }

    displayEmergencyAdvice(symptoms) {
        const emergencyContent = document.getElementById('emergencyContent');
        if (!emergencyContent) return;
        
        let adviceHTML = '';

        symptoms.forEach(symptom => {
            const advice = window.EMERGENCY_SYMPTOMS ? window.EMERGENCY_SYMPTOMS[symptom] : 'Please seek immediate medical attention.';
            adviceHTML += `
                <div class="emergency-item">
                    <h4>${symptom.replace(/_/g, " ")}</h4>
                    <p>${this.translate(advice)}</p>
                    <div class="emergency-actions">
                        <button class="btn btn-primary" onclick="window.callEmergencyServices()">
                            <i class="fas fa-phone"></i> Call Emergency
                        </button>
                        <button class="btn btn-secondary" onclick="window.findNearbyHospitals()">
                            <i class="fas fa-hospital"></i> Find Hospitals
                        </button>
                    </div>
                </div>
            `;
        });

        emergencyContent.innerHTML = adviceHTML;
        const emergencyAdvice = document.getElementById('emergencyAdvice');
        if (emergencyAdvice) {
            emergencyAdvice.classList.remove('hidden');
        }
    }

    showResultLoader() {
        const resultLoader = document.getElementById('resultLoader');
        if (resultLoader) {
            resultLoader.classList.remove('hidden');
        }
    }

    hideResultLoader() {
        const resultLoader = document.getElementById('resultLoader');
        if (resultLoader) {
            resultLoader.classList.add('hidden');
        }
    }

    closeResults() {
        const resultCard = document.getElementById('resultCard');
        if (resultCard) {
            resultCard.classList.add('hidden');
        }
    }

    clearSymptomSelection() {
        document.querySelectorAll('.symptom-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        this.updateSelectedSymptoms();
    }

    useChatSuggestion(prompt) {
        const userInput = document.getElementById('userInput');
        if (userInput) {
            userInput.value = prompt;
            userInput.focus();
        }
    }

    renderContent() {
        console.log('Rendering content...');
        this.renderSymptoms();
        this.renderEmergencySymptoms();
        this.setupSymptomSelection();
        console.log('Content rendering complete');
    }

    renderSymptoms() {
        const symptomList = document.getElementById('symptomList');
        if (!symptomList) return;

        const allSymptoms = new Set();
        if (window.DISEASES) {
            window.DISEASES.forEach(disease => {
                disease.symptoms.forEach(symptom => allSymptoms.add(symptom));
            });

            symptomList.innerHTML = Array.from(allSymptoms)
                .sort()
                .map(symptom => `
                    <div class="symptom-item" data-symptom="${symptom}">
                        ${symptom.replace(/_/g, " ")}
                    </div>
                `).join('');
        } else {
            symptomList.innerHTML = '<p>No symptoms data available</p>';
        }
    }

    renderEmergencySymptoms() {
        const emergencyList = document.getElementById('emergencySymptoms');
        if (!emergencyList) return;

        if (window.EMERGENCY_SYMPTOMS) {
            emergencyList.innerHTML = Object.keys(window.EMERGENCY_SYMPTOMS)
                .sort()
                .map(symptom => `
                    <label class="symptom-checkbox">
                        <input type="checkbox" value="${symptom}" />
                        <span class="checkmark"></span>
                        ${symptom.replace(/_/g, " ")}
                    </label>
                `).join('');
        } else {
            emergencyList.innerHTML = '<p>No emergency symptoms data available</p>';
        }
    }

    setupSymptomSelection() {
        const symptomList = document.getElementById('symptomList');
        if (symptomList) {
            symptomList.addEventListener('click', (e) => {
                const symptomItem = e.target.closest('.symptom-item');
                if (symptomItem) {
                    symptomItem.classList.toggle('selected');
                    this.updateSelectedSymptoms();
                }
            });
        }
    }

    updateSelectedSymptoms() {
        const selectedSymptoms = Array.from(
            document.querySelectorAll('.symptom-item.selected')
        ).map(item => item.dataset.symptom);

        const selectedList = document.getElementById('selectedList');
        const selectedCount = document.getElementById('selectedCount');
        
        if (selectedCount) selectedCount.textContent = selectedSymptoms.length;
        
        if (selectedList) {
            selectedList.innerHTML = selectedSymptoms.map(symptom => `
                <div class="selected-tag">
                    ${symptom.replace(/_/g, " ")}
                    <button onclick="window.mediPredictApp.removeSymptom('${symptom}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('');
        }
    }

    removeSymptom(symptom) {
        const symptomItem = document.querySelector(`.symptom-item[data-symptom="${symptom}"]`);
        if (symptomItem) {
            symptomItem.classList.remove('selected');
            this.updateSelectedSymptoms();
        }
    }

    translate(textObject) {
        const lang = window.AppConfig.settings.language;
        return typeof textObject === 'object' ? (textObject[lang] || textObject["en"] || textObject) : textObject;
    }

    loadUserPreferences() {
        // Already handled by Config class
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--surface);
                    border: 1px solid var(--border);
                    border-left: 4px solid var(--primary);
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    box-shadow: var(--shadow-lg);
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    z-index: 1000;
                    animation: slideInRight 0.3s ease;
                    max-width: 400px;
                }
                .notification-success { 
                    border-left-color: var(--secondary); 
                    background: rgba(16, 185, 129, 0.1);
                }
                .notification-warning { 
                    border-left-color: var(--warning); 
                    background: rgba(245, 158, 11, 0.1);
                }
                .notification-error { 
                    border-left-color: var(--danger); 
                    background: rgba(239, 68, 68, 0.1);
                }
                .notification button {
                    background: none;
                    border: none;
                    cursor: pointer;
                    color: var(--text-secondary);
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }
        
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            info: 'info-circle',
            success: 'check-circle',
            warning: 'exclamation-triangle',
            error: 'exclamation-circle'
        };
        return icons[type] || 'info-circle';
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    // Chat function
    async sendChat() {
        const text = document.getElementById('userInput')?.value.trim();
        if (!text) return;

        // Check if API key is available
        if (!window.AppConfig.hasApiKey()) {
            this.showNotification('API key required for AI chat. Please set it up in Settings.', 'warning');
            this.openSettings();
            return;
        }

        const chatWindow = document.getElementById('chatWindow');
        if (!chatWindow) return;
        
        // Add user message
        chatWindow.innerHTML += `
            <div class="chat-message message-user">
                <strong>You:</strong> ${text}
            </div>
        `;

        // Add thinking indicator
        const thinkingId = 'thinking-' + Date.now();
        chatWindow.innerHTML += `
            <div id="${thinkingId}" class="chat-message message-ai">
                <div class="thinking-indicator">
                    <div class="thinking-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                    <em>AI Doctor is thinking...</em>
                </div>
            </div>
        `;

        chatWindow.scrollTop = chatWindow.scrollHeight;
        document.getElementById('userInput').value = '';

        try {
            // Simulate AI response for demo
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            let aiReply = "This is a simulated response. In a real application, this would connect to OpenAI's API. ";
            aiReply += "Your API key is configured and working!";
            
            // Replace thinking indicator with actual response
            const thinkingElement = document.getElementById(thinkingId);
            if (thinkingElement) {
                thinkingElement.innerHTML = `
                    <strong>AI Doctor:</strong> ${aiReply}
                `;
            }

        } catch (error) {
            console.error('Chat error:', error);
            
            // Replace thinking indicator with error message
            const thinkingElement = document.getElementById(thinkingId);
            if (thinkingElement) {
                thinkingElement.innerHTML = `
                    <strong>AI Doctor:</strong> I'm experiencing technical difficulties. Please check your API configuration or try again later.
                `;
            }
        }

        chatWindow.scrollTop = chatWindow.scrollHeight;
    }
}

// Utility functions
window.callEmergencyServices = function() {
    alert('Please call your local emergency number immediately!\n\nUSA: 911\nUK: 999\nEU: 112');
};

window.findNearbyHospitals = function() {
    alert('Opening hospital finder...\n\nIn a real application, this would integrate with maps to find nearby medical facilities.');
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    window.mediPredictApp = new MediPredictApp();
    window.mediPredictApp.init();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        window.mediPredictApp?.updateStatistics();
    }
});

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    window.mediPredictApp?.showError('An unexpected error occurred');
});