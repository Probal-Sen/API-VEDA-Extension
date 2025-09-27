// Chrome Extension Background Script (Service Worker)

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
    console.log('Hospital ICD-11 Converter Extension installed');
    
    if (details.reason === 'install') {
        // Set default settings
        chrome.storage.local.set({
            'recentTerms': [],
            'extensionSettings': {
                'apiEndpoint': 'https://api-veda-kjax.onrender.com/',
                'autoConnect': true,
                'showNotifications': true
            }
        });
    }
});

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message);
    
    switch (message.type) {
        case 'ICD11_CONVERSION_REQUEST':
            handleICD11Conversion(message.data, sendResponse);
            return true; // Keep message channel open for async response
            
        case 'DASHBOARD_COMMUNICATION':
            handleDashboardCommunication(message.data, sender, sendResponse);
            return true;
            
        case 'GET_RECENT_TERMS':
            handleGetRecentTerms(sendResponse);
            return true;
            
        case 'SAVE_TERM':
            handleSaveTerm(message.data, sendResponse);
            return true;
            
        default:
            console.log('Unknown message type:', message.type);
    }
});

// Handle ICD-11 conversion requests
async function handleICD11Conversion(data, sendResponse) {
    try {
        const response = await fetch('https://api-veda-kjax.onrender.com/lookup', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                term: data.term
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        const result = await response.json();
        
        sendResponse({
            success: true,
            data: result,
            originalTerm: data.term
        });
        
    } catch (error) {
        console.error('ICD-11 conversion error:', error);
        
        // Return error response without mock data
        sendResponse({
            success: false,
            error: error.message,
            originalTerm: data.term,
            noResults: true
        });
    }
}

// Handle dashboard communication
async function handleDashboardCommunication(data, sender, sendResponse) {
    try {
        // Get all tabs to find dashboard
        const tabs = await chrome.tabs.query({});
        const dashboardTab = tabs.find(tab => 
            tab.url.includes('hospital-dashboard') || 
            tab.url.includes('localhost') ||
            tab.url.includes('file://')
        );
        
        if (dashboardTab) {
            // Send message to dashboard tab
            await chrome.tabs.sendMessage(dashboardTab.id, {
                type: 'ICD11_FROM_EXTENSION',
                data: data
            });
            
            sendResponse({
                success: true,
                message: 'Data sent to dashboard successfully'
            });
        } else {
            // Store data for dashboard to retrieve later
            await chrome.storage.local.set({
                'pendingDashboardData': data
            });
            
            sendResponse({
                success: false,
                message: 'Dashboard not found, data stored for later retrieval'
            });
        }
        
    } catch (error) {
        console.error('Dashboard communication error:', error);
        sendResponse({
            success: false,
            error: error.message
        });
    }
}

// Handle get recent terms request
async function handleGetRecentTerms(sendResponse) {
    try {
        const result = await chrome.storage.local.get(['recentTerms']);
        sendResponse({
            success: true,
            data: result.recentTerms || []
        });
    } catch (error) {
        console.error('Error getting recent terms:', error);
        sendResponse({
            success: false,
            error: error.message
        });
    }
}

// Handle save term request
async function handleSaveTerm(data, sendResponse) {
    try {
        const result = await chrome.storage.local.get(['recentTerms']);
        let recentTerms = result.recentTerms || [];
        
        // Add new term
        const newTerm = {
            term: data.term,
            timestamp: new Date().toISOString(),
            displayTime: new Date().toLocaleTimeString()
        };
        
        // Remove if already exists
        recentTerms = recentTerms.filter(rt => rt.term !== data.term);
        
        // Add to beginning
        recentTerms.unshift(newTerm);
        
        // Keep only last 10
        recentTerms = recentTerms.slice(0, 10);
        
        // Save to storage
        await chrome.storage.local.set({ 'recentTerms': recentTerms });
        
        sendResponse({
            success: true,
            data: recentTerms
        });
        
    } catch (error) {
        console.error('Error saving term:', error);
        sendResponse({
            success: false,
            error: error.message
        });
    }
}

// Listen for tab updates to check for dashboard
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && tab.url) {
        if (tab.url.includes('hospital-dashboard') || tab.url.includes('localhost')) {
            // Dashboard detected, check for pending data
            chrome.storage.local.get(['pendingDashboardData']).then(result => {
                if (result.pendingDashboardData) {
                    // Send pending data to dashboard
                    chrome.tabs.sendMessage(tabId, {
                        type: 'ICD11_FROM_EXTENSION',
                        data: result.pendingDashboardData
                    }).then(() => {
                        // Clear pending data
                        chrome.storage.local.remove(['pendingDashboardData']);
                    }).catch(error => {
                        console.log('Could not send pending data:', error);
                    });
                }
            });
        }
    }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
    // This is handled by the popup, but we can add additional logic here if needed
    console.log('Extension icon clicked');
});

// Periodic health check for API
chrome.alarms.create('apiHealthCheck', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'apiHealthCheck') {
        checkAPIHealth();
    }
});

async function checkAPIHealth() {
    try {
        const response = await fetch('https://api-veda-kjax.onrender.com/health');
        if (response.ok) {
            console.log('API health check passed');
        } else {
            console.log('API health check failed:', response.status);
        }
    } catch (error) {
        console.log('API health check error:', error);
    }
}
