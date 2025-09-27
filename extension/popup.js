// Extension Popup JavaScript

// Global variables
let currentResults = null;
let selectedResult = null;
let recentTerms = [];

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializePopup();
    loadRecentTerms();
    checkDashboardConnection();
});

// Initialize popup functionality
function initializePopup() {
    // Convert button event listener
    document.getElementById('convertBtn').addEventListener('click', convertToICD11);
    
    // Send to dashboard button event listener
    document.getElementById('sendToDashboardBtn').addEventListener('click', sendToDashboard);
    
    // Generate report button event listener
    document.getElementById('generateReportBtn').addEventListener('click', generateReport);
    
    // Traditional term input enter key listener
    document.getElementById('traditionalTerm').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            convertToICD11();
        }
    });
    
    // Event delegation for select buttons
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('select-mapping-btn')) {
            const index = parseInt(event.target.getAttribute('data-index'));
            const item = event.target.closest('.result-item');
            selectResult(item, index);
        }
    });
    
    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        handleMessage(message, sender, sendResponse);
    });
}

// Convert traditional term to ICD-11
async function convertToICD11() {
    const term = document.getElementById('traditionalTerm').value.trim();
    
    if (!term) {
        showStatus('Please enter a traditional medical term', 'error');
        return;
    }

    // Show loading state
    showLoading(true);
    hideResults();
    hideStatus();

    try {
        // Try multiple API endpoints
        const result = await searchICD11Term(term);
        
        if (result.success && result.data && result.data.mappings && result.data.mappings.length > 0) {
            displayResults(result.data, term);
            showStatus('ICD-11 conversion successful!', 'success');
        } else {
            displayNoResultsFound(term);
            showStatus('No ICD-11 mapping found for this term.', 'info');
        }
        
        // Save to recent terms
        saveRecentTerm(term);
        
    } catch (error) {
        console.error('ICD-11 conversion error:', error);
        showStatus('Failed to convert to ICD-11. Please try again.', 'error');
        
        // Show no results found
        displayNoResultsFound(term);
        saveRecentTerm(term);
    } finally {
        showLoading(false);
    }
}

// Search ICD-11 term using multiple API endpoints
async function searchICD11Term(term) {
    const endpoints = [
        {
            url: 'https://api-veda-kjax.onrender.com/lookup',
            method: 'POST',
            body: JSON.stringify({ term: term })
        },
        {
            url: `https://api-veda-kjax.onrender.com/search/${encodeURIComponent(term)}`,
            method: 'GET'
        },
        {
            url: `https://api-veda-kjax.onrender.com/search?q=${encodeURIComponent(term)}`,
            method: 'GET'
        },
        {
            url: `https://api-veda-kjax.onrender.com/api/search?q=${encodeURIComponent(term)}`,
            method: 'GET'
        }
    ];

    for (const endpoint of endpoints) {
        try {
            console.log(`Trying endpoint: ${endpoint.url}`);
            
            const response = await fetch(endpoint.url, {
                method: endpoint.method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: endpoint.body
            });

            if (response.ok) {
                const data = await response.json();
                console.log('API response:', data);
                console.log('API response structure:', JSON.stringify(data, null, 2));
                
                // Check if response has valid mappings
                if (data && (data.mappings || data.results || data.data)) {
                    // Normalize response format
                    const normalizedData = normalizeAPIResponse(data);
                    return {
                        success: true,
                        data: normalizedData,
                        endpoint: endpoint.url
                    };
                }
            } else if (response.status === 404) {
                console.log(`No results found for endpoint: ${endpoint.url}`);
                continue; // Try next endpoint
            } else {
                console.log(`Error ${response.status} for endpoint: ${endpoint.url}`);
                continue; // Try next endpoint
            }
            
        } catch (error) {
            console.log(`Error with endpoint ${endpoint.url}:`, error);
            continue; // Try next endpoint
        }
    }

    // No results found from any endpoint
    return {
        success: false,
        data: { mappings: [] },
        error: 'No results found from any API endpoint'
    };
}

// Normalize API response format
function normalizeAPIResponse(data) {
    let mappings = [];
    
    if (data.mappings) {
        mappings = data.mappings;
    } else if (data.results) {
        mappings = data.results;
    } else if (data.data) {
        mappings = Array.isArray(data.data) ? data.data : [data.data];
    } else if (Array.isArray(data)) {
        mappings = data;
    }
    
    return {
        mappings: mappings,
        original_term: data.original_term || data.term || '',
        timestamp: data.timestamp || new Date().toISOString()
    };
}

// Display ICD-11 conversion results
function displayResults(data, originalTerm) {
    currentResults = {
        data: data,
        originalTerm: originalTerm,
        timestamp: new Date().toISOString()
    };
    
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = '';
    
    // Add original term header
    const header = document.createElement('div');
    header.innerHTML = `
        <h4 style="color: #6b7280; font-size: 14px; margin-bottom: 12px;">
            Original Term: "${originalTerm}"
        </h4>
    `;
    resultsContainer.appendChild(header);
    
    // Display complete JSON bundle
    const jsonSection = document.createElement('div');
    jsonSection.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <h5 style="font-weight: 600; color: #374151; font-size: 13px; margin: 0;">Complete API Response:</h5>
            <button onclick="copyJSONToClipboard()" style="background: #6b7280; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 11px; cursor: pointer;">
                Copy JSON
            </button>
        </div>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 16px; max-height: 250px; overflow-y: auto;">
            <pre id="jsonData" style="font-family: 'Courier New', monospace; font-size: 11px; color: #374151; margin: 0; white-space: pre-wrap; word-wrap: break-word;">${JSON.stringify(data, null, 2)}</pre>
        </div>
    `;
    resultsContainer.appendChild(jsonSection);
    
    // Display individual mappings
    if (data.mappings && data.mappings.length > 0) {
        const mappingsHeader = document.createElement('h5');
        mappingsHeader.style.cssText = 'font-weight: 600; color: #374151; margin-bottom: 8px; font-size: 13px;';
        mappingsHeader.textContent = 'ICD-11 Mappings:';
        resultsContainer.appendChild(mappingsHeader);
        
        data.mappings.forEach((mapping, index) => {
            const resultItem = createDetailedResultItem(mapping, index);
            resultsContainer.appendChild(resultItem);
        });
    } else {
        const noResults = document.createElement('div');
        noResults.className = 'result-item';
        noResults.innerHTML = '<p style="text-align: center; color: #6b7280;">No ICD-11 mappings found for this term.</p>';
        resultsContainer.appendChild(noResults);
    }
    
    showResults();
}

// Create individual result item
function createResultItem(mapping, index) {
    const item = document.createElement('div');
    item.className = 'result-item';
    item.dataset.index = index;
    
    const code = mapping.icd11_code || mapping.code || 'N/A';
    const term = mapping.icd11_term || mapping.description || 'N/A';
    const category = mapping.category || '';
    
    item.innerHTML = `
        <div class="result-title">${term}</div>
        <div class="result-code">${code}</div>
        ${category ? `<div class="result-category">${category}</div>` : ''}
    `;
    
    item.addEventListener('click', () => selectResult(item, index));
    
    return item;
}

// Create detailed result item with all mapping properties
function createDetailedResultItem(mapping, index) {
    const item = document.createElement('div');
    item.className = 'result-item';
    item.dataset.index = index;
    
    // Create a comprehensive display of all mapping properties
    let mappingDetails = '';
    for (const [key, value] of Object.entries(mapping)) {
        if (value !== null && value !== undefined && value !== '') {
            const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            mappingDetails += `<div style="margin-bottom: 4px;"><strong>${displayKey}:</strong> <span style="color: #6b7280;">${value}</span></div>`;
        }
    }
    
    item.innerHTML = `
        <div style="margin-bottom: 8px;">
            <div style="font-weight: 600; color: #1f2937; margin-bottom: 4px;">
                ${mapping.icd11_term || mapping.description || mapping.term || mapping.title || mapping.name || 'ICD-11 Mapping'}
            </div>
            <div style="font-family: 'Courier New', monospace; font-size: 12px; color: #6b7280; background: #f3f4f6; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-bottom: 6px;">
                ${mapping.icd11_code || mapping.code || mapping.id || 'Code N/A'}
            </div>
        </div>
        <div style="font-size: 12px; color: #374151;">
            ${mappingDetails}
        </div>
        <button class="select-mapping-btn" data-index="${index}" 
                style="margin-top: 8px; background: #4f46e5; color: white; border: none; padding: 6px 12px; border-radius: 4px; font-size: 12px; cursor: pointer; font-weight: 500; transition: background 0.2s;"
                onmouseover="this.style.background='#4338ca'" 
                onmouseout="this.style.background='#4f46e5'">
            Select This Mapping
        </button>
    `;
    
    return item;
}

// Select a result item
function selectResult(item, index) {
    // Remove previous selection
    document.querySelectorAll('.result-item').forEach(el => el.classList.remove('selected'));
    
    // Add selection to current item
    item.classList.add('selected');
    selectedResult = currentResults.data.mappings[index];
    
    showStatus('Result selected. Ready to send to dashboard.', 'success');
    
    // Enable the action buttons
    document.getElementById('sendToDashboardBtn').disabled = false;
    document.getElementById('generateReportBtn').disabled = false;
}

// Display no results found message
function displayNoResultsFound(originalTerm) {
    currentResults = {
        data: { mappings: [] },
        originalTerm: originalTerm,
        timestamp: new Date().toISOString()
    };
    
    const resultsContainer = document.getElementById('resultsContainer');
    resultsContainer.innerHTML = `
        <div class="mb-4">
            <h4 style="color: #6b7280; font-size: 14px; margin-bottom: 12px;">
                Original Term: "${originalTerm}"
            </h4>
        </div>
        <div class="text-center py-6">
            <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
            </svg>
            <h3 class="text-base font-medium text-gray-600 mb-2">No ICD-11 Mapping Found</h3>
            <p class="text-sm text-gray-500">The term could not be mapped to any ICD-11 codes.</p>
            <p class="text-xs text-gray-400 mt-1">Try using different terminology or check spelling.</p>
        </div>
    `;
    
    showResults();
    
    // Disable action buttons initially
    document.getElementById('sendToDashboardBtn').disabled = true;
    document.getElementById('generateReportBtn').disabled = true;
}

// Send selected result to dashboard
async function sendToDashboard() {
    if (!selectedResult) {
        showStatus('Please select an ICD-11 result first', 'error');
        return;
    }
    
    if (!currentResults) {
        showStatus('No conversion results available', 'error');
        return;
    }

    try {
        showStatus('Sending data to dashboard...', 'info');
        
        // Try to communicate with dashboard via content script
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        
        console.log('Current tab URL:', currentTab.url);
        
        // Check if we're on the dashboard or can send to it
        if (currentTab.url.includes('hospital-dashboard') || 
            currentTab.url.includes('localhost') || 
            currentTab.url.includes('file://') ||
            currentTab.url.includes('index.html') ||
            currentTab.url.includes('127.0.0.1')) {
            
            console.log('Sending message to content script...');
            
            try {
                // Send message to content script with complete data
                await chrome.tabs.sendMessage(currentTab.id, {
                    type: 'ICD11_FROM_EXTENSION',
                    data: {
                        originalTerm: currentResults.originalTerm,
                        selectedResult: selectedResult,
                        allResults: currentResults.data,
                        timestamp: currentResults.timestamp,
                        // Include the complete API response structure
                        apiResponse: currentResults.data,
                        mappings: currentResults.data.mappings || [],
                        // Include any additional fields from the API
                        ...currentResults.data
                    }
                });
                
                showStatus('Data sent to dashboard successfully!', 'success');
            } catch (messageError) {
                console.log('Direct message failed, trying storage fallback:', messageError);
                // Fallback to storage
                await chrome.storage.local.set({
                    'pendingICD11Data': {
                        originalTerm: currentResults.originalTerm,
                        selectedResult: selectedResult,
                        allResults: currentResults.data,
                        timestamp: currentResults.timestamp,
                        apiResponse: currentResults.data,
                        mappings: currentResults.data.mappings || [],
                        ...currentResults.data
                    }
                });
                showStatus('Dashboard found but connection failed. Data stored for retrieval.', 'info');
            }
            
        } else {
            // Try to find dashboard tab
            const allTabs = await chrome.tabs.query({});
            const dashboardTab = allTabs.find(tab => 
                tab.url.includes('hospital-dashboard') || 
                tab.url.includes('index.html') ||
                tab.url.includes('file://') ||
                tab.url.includes('localhost') ||
                tab.url.includes('127.0.0.1')
            );
            
            if (dashboardTab) {
                console.log('Found dashboard tab, sending message...');
                try {
                    await chrome.tabs.sendMessage(dashboardTab.id, {
                        type: 'ICD11_FROM_EXTENSION',
                        data: {
                            originalTerm: currentResults.originalTerm,
                            selectedResult: selectedResult,
                            allResults: currentResults.data,
                            timestamp: currentResults.timestamp,
                            // Include the complete API response structure
                            apiResponse: currentResults.data,
                            mappings: currentResults.data.mappings || [],
                            // Include any additional fields from the API
                            ...currentResults.data
                        }
                    });
                    
                    showStatus('Data sent to dashboard successfully!', 'success');
                } catch (tabMessageError) {
                    console.log('Tab message failed, storing data:', tabMessageError);
                    // Fallback to storage
                    await chrome.storage.local.set({
                        'pendingICD11Data': {
                            originalTerm: currentResults.originalTerm,
                            selectedResult: selectedResult,
                            allResults: currentResults.data,
                            timestamp: currentResults.timestamp,
                            apiResponse: currentResults.data,
                            mappings: currentResults.data.mappings || [],
                            ...currentResults.data
                        }
                    });
                    showStatus('Dashboard found but connection failed. Data stored for retrieval.', 'info');
                }
            } else {
                // Store data for dashboard to retrieve
                console.log('Dashboard not found, storing data...');
                await chrome.storage.local.set({
                    'pendingICD11Data': {
                        originalTerm: currentResults.originalTerm,
                        selectedResult: selectedResult,
                        allResults: currentResults.data,
                        timestamp: currentResults.timestamp,
                        // Include the complete API response structure
                        apiResponse: currentResults.data,
                        mappings: currentResults.data.mappings || [],
                        // Include any additional fields from the API
                        ...currentResults.data
                    }
                });
                
                showStatus('Dashboard not found. Data stored. Open hospital dashboard to receive it.', 'info');
            }
        }
        
    } catch (error) {
        console.error('Error sending to dashboard:', error);
        
        // Fallback: store data and show instruction
        try {
            const dataToStore = {
                originalTerm: currentResults.originalTerm,
                selectedResult: selectedResult,
                allResults: currentResults.data,
                timestamp: currentResults.timestamp,
                apiResponse: currentResults.data,
                mappings: currentResults.data.mappings || [],
                ...currentResults.data
            };
            
            // Try chrome storage first
            try {
                await chrome.storage.local.set({
                    'pendingICD11Data': dataToStore
                });
                showStatus('Connection failed. Data stored. Please open hospital dashboard.', 'info');
            } catch (chromeStorageError) {
                console.log('Chrome storage failed, trying localStorage:', chromeStorageError);
                // Fallback to localStorage
                localStorage.setItem('pendingICD11Data', JSON.stringify(dataToStore));
                showStatus('Connection failed. Data stored locally. Please open hospital dashboard.', 'info');
            }
        } catch (storageError) {
            console.error('All storage methods failed:', storageError);
            showStatus('Failed to store data. Please try again.', 'error');
        }
    }
}

// Generate FHIR report
async function generateReport() {
    if (!selectedResult || !currentResults) {
        showStatus('Please convert and select an ICD-11 result first', 'error');
        return;
    }

    try {
        // Send report generation request to dashboard
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        
        if (currentTab.url.includes('hospital-dashboard') || currentTab.url.includes('localhost')) {
            await chrome.tabs.sendMessage(currentTab.id, {
                type: 'GENERATE_FHIR_REPORT',
                data: {
                    originalTerm: currentResults.originalTerm,
                    selectedResult: selectedResult,
                    allResults: currentResults.data,
                    timestamp: currentResults.timestamp
                }
            });
            
            showStatus('FHIR report generation requested!', 'success');
        } else {
            showStatus('Please open the hospital dashboard to generate reports', 'info');
        }
        
    } catch (error) {
        console.error('Error generating report:', error);
        showStatus('Failed to generate report. Please try again.', 'error');
    }
}

// Handle messages from content script
function handleMessage(message, sender, sendResponse) {
    switch (message.type) {
        case 'DASHBOARD_DATA':
            handleDashboardData(message.data);
            break;
        case 'REPORT_STATUS':
            showStatus(message.message, message.status);
            break;
    }
}

// Handle data from dashboard
function handleDashboardData(data) {
    if (data.diagnosis) {
        document.getElementById('traditionalTerm').value = data.diagnosis;
        showStatus('Received diagnosis from dashboard', 'success');
    }
}

// Save recent term
async function saveRecentTerm(term) {
    const now = new Date();
    const recentTerm = {
        term: term,
        timestamp: now.toISOString(),
        displayTime: now.toLocaleTimeString()
    };
    
    // Remove if already exists
    recentTerms = recentTerms.filter(rt => rt.term !== term);
    
    // Add to beginning
    recentTerms.unshift(recentTerm);
    
    // Keep only last 10
    recentTerms = recentTerms.slice(0, 10);
    
    // Save to storage
    await chrome.storage.local.set({ 'recentTerms': recentTerms });
    
    // Update display
    loadRecentTerms();
}

// Load and display recent terms
async function loadRecentTerms() {
    const result = await chrome.storage.local.get(['recentTerms']);
    recentTerms = result.recentTerms || [];
    
    const container = document.getElementById('recentTerms');
    container.innerHTML = '';
    
    if (recentTerms.length === 0) {
        container.innerHTML = '<p style="color: #6b7280; font-size: 13px; text-align: center;">No recent terms</p>';
        return;
    }
    
    recentTerms.forEach(termData => {
        const termElement = document.createElement('div');
        termElement.className = 'recent-term';
        termElement.innerHTML = `
            <span class="recent-term-text">${termData.term}</span>
            <span class="recent-term-time">${termData.displayTime}</span>
        `;
        
        termElement.addEventListener('click', () => {
            document.getElementById('traditionalTerm').value = termData.term;
        });
        
        container.appendChild(termElement);
    });
}

// Check dashboard connection
async function checkDashboardConnection() {
    const indicator = document.getElementById('connectionIndicator');
    const text = document.getElementById('connectionText');
    
    indicator.className = 'status-dot checking';
    text.textContent = 'Checking connection...';
    
    try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        
        if (currentTab.url.includes('hospital-dashboard') || currentTab.url.includes('localhost')) {
            indicator.className = 'status-dot online';
            text.textContent = 'Connected to Dashboard';
        } else {
            indicator.className = 'status-dot offline';
            text.textContent = 'Dashboard not found';
        }
    } catch (error) {
        indicator.className = 'status-dot offline';
        text.textContent = 'Connection error';
    }
}

// Copy JSON data to clipboard
function copyJSONToClipboard() {
    const jsonElement = document.getElementById('jsonData');
    if (jsonElement) {
        const jsonText = jsonElement.textContent;
        navigator.clipboard.writeText(jsonText).then(() => {
            showStatus('JSON data copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy JSON:', err);
            showStatus('Failed to copy JSON data', 'error');
        });
    }
}

// UI Helper Functions
function showLoading(show) {
    const loading = document.getElementById('loadingState');
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

function showResults() {
    document.getElementById('resultsSection').classList.remove('hidden');
}

function hideResults() {
    document.getElementById('resultsSection').classList.add('hidden');
}

function showStatus(message, type) {
    const statusSection = document.getElementById('statusSection');
    const statusMessage = document.getElementById('statusMessage');
    
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusSection.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideStatus();
    }, 5000);
}

function hideStatus() {
    document.getElementById('statusSection').classList.add('hidden');
}
