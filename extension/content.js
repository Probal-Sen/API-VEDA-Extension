// Chrome Extension Content Script

// Initialize content script
(function() {
    'use strict';
    
    console.log('Hospital ICD-11 Converter content script loaded');
    
    // Listen for messages from background script and popup
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        console.log('Content script received message:', message);
        
        switch (message.type) {
            case 'ICD11_FROM_EXTENSION':
                handleICD11Data(message.data);
                sendResponse({ success: true });
                break;
                
            case 'GENERATE_FHIR_REPORT':
                handleFHIRReportRequest(message.data);
                sendResponse({ success: true });
                break;
                
            case 'GET_DASHBOARD_DATA':
                handleGetDashboardData(sendResponse);
                break;
                
            case 'SEND_DASHBOARD_DATA':
                handleSendDashboardData(message.data, sendResponse);
                break;
                
            default:
                console.log('Unknown message type:', message.type);
        }
        
        return true; // Keep message channel open
    });
    
    // Check if this is the hospital dashboard page
    if (isDashboardPage()) {
        setupDashboardIntegration();
    }
    
    // Inject dashboard communication helper
    injectDashboardHelper();
    
})();

// Check if current page is the hospital dashboard
function isDashboardPage() {
    const url = window.location.href;
    return url.includes('hospital-dashboard') || 
           url.includes('localhost') || 
           url.includes('file://') ||
           document.title.includes('Hospital Dashboard');
}

// Setup dashboard integration
function setupDashboardIntegration() {
    console.log('Setting up dashboard integration');
    
    // Listen for window messages from dashboard
    window.addEventListener('message', (event) => {
        if (event.data.type === 'DIAGNOSIS_FROM_DASHBOARD') {
            handleDashboardDiagnosis(event.data);
        }
    });
    
    // Monitor for dashboard updates
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.type === 'childList') {
                // Check if new patient data is available
                checkForPatientData();
            }
        });
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Handle ICD-11 data from extension
function handleICD11Data(data) {
    console.log('Received ICD-11 data:', data);
    
    // Send data to dashboard via postMessage
    window.postMessage({
        type: 'ICD11_FROM_EXTENSION',
        data: data
    }, '*');
    
    // Also try to inject directly into dashboard if possible
    if (window.dashboard && typeof window.dashboard.handleExtensionData === 'function') {
        window.dashboard.handleExtensionData(data);
    }
    
    // Try to call dashboard function directly if it exists
    if (typeof window.handleExtensionData === 'function') {
        window.handleExtensionData(data);
    }
    
    // Show notification
    showNotification('ICD-11 data received from extension', 'success');
    
    // Log for debugging
    console.log('Data sent to dashboard via postMessage and direct call');
}

// Handle FHIR report request
function handleFHIRReportRequest(data) {
    console.log('Received FHIR report request:', data);
    
    // Send request to dashboard
    window.postMessage({
        type: 'GENERATE_FHIR_REPORT',
        data: data
    }, '*');
    
    // Show notification
    showNotification('FHIR report generation requested', 'info');
}

// Handle dashboard diagnosis data
function handleDashboardDiagnosis(data) {
    console.log('Received diagnosis from dashboard:', data);
    
    // Send to background script for storage
    chrome.runtime.sendMessage({
        type: 'DASHBOARD_DATA',
        data: data
    });
    
    showNotification('Diagnosis data received from dashboard', 'success');
}

// Handle get dashboard data request
function handleGetDashboardData(sendResponse) {
    try {
        const data = extractDashboardData();
        sendResponse({
            success: true,
            data: data
        });
    } catch (error) {
        console.error('Error extracting dashboard data:', error);
        sendResponse({
            success: false,
            error: error.message
        });
    }
}

// Handle send dashboard data request
function handleSendDashboardData(data, sendResponse) {
    try {
        // Inject data into dashboard
        injectDashboardData(data);
        sendResponse({
            success: true
        });
    } catch (error) {
        console.error('Error injecting dashboard data:', error);
        sendResponse({
            success: false,
            error: error.message
        });
    }
}

// Extract data from dashboard
function extractDashboardData() {
    const data = {
        currentPatient: null,
        diagnosis: null,
        abhaId: null
    };
    
    // Try to extract current patient data
    try {
        const abhaInput = document.getElementById('abhaInput');
        const diagnosisInput = document.getElementById('diagnosisInput');
        
        if (abhaInput) {
            data.abhaId = abhaInput.value;
        }
        
        if (diagnosisInput) {
            data.diagnosis = diagnosisInput.value;
        }
        
        // Try to get current patient from global variables
        if (window.currentPatient) {
            data.currentPatient = window.currentPatient;
        }
        
    } catch (error) {
        console.log('Could not extract dashboard data:', error);
    }
    
    return data;
}

// Inject data into dashboard
function injectDashboardData(data) {
    try {
        // Try to set values in dashboard inputs
        if (data.diagnosis) {
            const diagnosisInput = document.getElementById('diagnosisInput');
            if (diagnosisInput) {
                diagnosisInput.value = data.diagnosis;
            }
        }
        
        if (data.abhaId) {
            const abhaInput = document.getElementById('abhaInput');
            if (abhaInput) {
                abhaInput.value = data.abhaId;
            }
        }
        
        // Try to trigger dashboard functions
        if (window.dashboard && typeof window.dashboard.handleExtensionData === 'function') {
            window.dashboard.handleExtensionData(data);
        }
        
    } catch (error) {
        console.log('Could not inject dashboard data:', error);
    }
}

// Check for patient data updates
function checkForPatientData() {
    try {
        // Look for patient table updates
        const patientTable = document.getElementById('patientTableBody');
        if (patientTable) {
            const rows = patientTable.querySelectorAll('tr');
            console.log(`Found ${rows.length} patient records`);
        }
        
        // Check for ABHA verification results
        const abhaResult = document.getElementById('abhaResult');
        if (abhaResult && !abhaResult.classList.contains('hidden')) {
            console.log('ABHA verification result visible');
        }
        
    } catch (error) {
        console.log('Error checking patient data:', error);
    }
}

// Inject dashboard helper functions
function injectDashboardHelper() {
    const script = document.createElement('script');
    script.textContent = `
        // Dashboard helper functions
        window.dashboardHelper = {
            // Send data to extension
            sendToExtension: function(data) {
                window.postMessage({
                    type: 'DIAGNOSIS_FROM_DASHBOARD',
                    data: data
                }, '*');
            },
            
            // Receive data from extension
            receiveFromExtension: function(data) {
                if (window.dashboard && typeof window.dashboard.handleExtensionData === 'function') {
                    window.dashboard.handleExtensionData(data);
                }
            },
            
            // Get current patient data
            getCurrentPatient: function() {
                return {
                    abhaId: document.getElementById('abhaInput')?.value || '',
                    diagnosis: document.getElementById('diagnosisInput')?.value || '',
                    currentPatient: window.currentPatient || null
                };
            }
        };
        
        console.log('Dashboard helper injected');
    `;
    
    (document.head || document.documentElement).appendChild(script);
    script.remove();
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 16px;
        border-radius: 6px;
        color: white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-size: 14px;
        font-weight: 500;
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Set color based on type
    switch (type) {
        case 'success':
            notification.style.background = '#10b981';
            break;
        case 'error':
            notification.style.background = '#ef4444';
            break;
        case 'info':
            notification.style.background = '#3b82f6';
            break;
        default:
            notification.style.background = '#6b7280';
    }
    
    notification.textContent = message;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideIn 0.3s ease-out reverse';
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, 4000);
}

// Utility function to check if element exists
function elementExists(selector) {
    return document.querySelector(selector) !== null;
}

// Utility function to wait for element
function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }
        
        const observer = new MutationObserver((mutations) => {
            const element = document.querySelector(selector);
            if (element) {
                observer.disconnect();
                resolve(element);
            }
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element ${selector} not found within ${timeout}ms`));
        }, timeout);
    });
}
