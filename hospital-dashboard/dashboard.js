// Hospital Dashboard JavaScript functionality

// Global variables
let currentPatient = null;
let currentICD11Data = null;
let extensionDiagnosisData = null;

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadPatientRecords();
    setupMessageListener();
    checkForStoredExtensionData();
});

// Load patient records into the table
function loadPatientRecords() {
    const tbody = document.getElementById('patientTableBody');
    tbody.innerHTML = '';

    abhaDataset.forEach(patient => {
        const row = document.createElement('tr');
        row.className = 'border-b border-gray-200 hover:bg-gray-50 transition-colors';
        row.innerHTML = `
            <td class="px-4 py-3 font-medium">${patient.name}</td>
            <td class="px-4 py-3">${patient.age}</td>
            <td class="px-4 py-3">${patient.gender}</td>
            <td class="px-4 py-3 font-mono text-sm text-saffron font-semibold">${patient.abha}</td>
            <td class="px-4 py-3">${patient.mobile_number}</td>
            <td class="px-4 py-3">
                <button onclick="selectPatient('${patient.abha}')" 
                        class="bg-saffron text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-saffron font-semibold shadow-md border border-saffron">
                    Select
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Select a patient for further operations
function selectPatient(abhaId) {
    currentPatient = findPatientByABHA(abhaId);
    if (currentPatient) {
        document.getElementById('abhaInput').value = abhaId;
        document.getElementById('diagnosisInput').value = currentPatient.diagnosis;
        
        // Highlight selected patient row
        document.querySelectorAll('#patientTableBody tr').forEach(row => {
            row.classList.remove('bg-blue-100');
        });
        event.target.closest('tr').classList.add('bg-blue-100');
        
        showNotification(`Selected patient: ${currentPatient.name}`, 'success');
    }
}

// Verify ABHA ID
async function verifyABHA() {
    const abhaInput = document.getElementById('abhaInput').value.trim();
    const resultDiv = document.getElementById('abhaResult');
    
    if (!abhaInput) {
        showNotification('Please enter an ABHA ID', 'error');
        return;
    }

    if (!isValidABHAFormat(abhaInput)) {
        resultDiv.className = 'mt-4 p-4 rounded-md bg-red-100 border border-red-300';
        resultDiv.innerHTML = `
            <div class="flex items-center">
                <svg class="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-red-700 font-medium">Invalid ABHA Format</span>
            </div>
            <p class="text-red-600 mt-1">ABHA ID must be exactly 14 alphanumeric characters</p>
        `;
        resultDiv.classList.remove('hidden');
        return;
    }

    const patient = findPatientByABHA(abhaInput);
    
    if (patient) {
        currentPatient = patient;
        resultDiv.className = 'mt-6';
        resultDiv.innerHTML = `
            <div class="bg-gradient-to-r from-green-50 to-green-100 border-2 border-green border-l-8 border-l-green rounded-xl p-6 shadow-lg">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-green-light rounded-full flex items-center justify-center mr-4">
                        <span class="text-white text-xl">✅</span>
                    </div>
                    <div>
                        <h3 class="text-xl font-bold text-green-800">ABHA ID Verified Successfully</h3>
                    </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                    <div class="bg-white rounded-lg p-4 shadow-sm">
                        <h4 class="font-semibold text-gray-800 mb-3">Basic Information</h4>
                        <p class="mb-2"><strong class="text-green">Name:</strong> ${patient.name}</p>
                        <p class="mb-2"><strong class="text-green">Age:</strong> ${patient.age} years</p>
                        <p class="mb-2"><strong class="text-green">Gender:</strong> ${patient.gender}</p>
                        <p class="mb-2"><strong class="text-green">ABHA ID:</strong> <span class="font-mono text-saffron font-bold">${patient.abha}</span></p>
                    </div>
                    <div class="bg-white rounded-lg p-4 shadow-sm">
                        <h4 class="font-semibold text-gray-800 mb-3">Contact Details</h4>
                        <p class="mb-2"><strong class="text-green">Date of Birth:</strong> ${patient.date_of_birth}</p>
                        <p class="mb-2"><strong class="text-green">Mobile:</strong> ${patient.mobile_number}</p>
                        <p class="mb-2"><strong class="text-green">Address:</strong> ${patient.address}</p>
                        <p class="mb-2"><strong class="text-green">Email:</strong> ${patient.email}</p>
                        <p class="mb-2"><strong class="text-green">ABHA Token:</strong> <span class="font-mono text-xs">${patient.generated_token}</span></p>
                    </div>
                </div>
            </div>
        `;
        resultDiv.classList.remove('hidden');
        showNotification('ABHA verification successful!', 'success');
    } else {
        resultDiv.className = 'mt-6';
        resultDiv.innerHTML = `
            <div class="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red border-l-8 border-l-red rounded-xl p-6 shadow-lg">
                <div class="flex items-center mb-4">
                    <div class="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mr-4">
                        <span class="text-white text-xl">❌</span>
                    </div>
                    <div>
                        <h3 class="text-xl font-bold text-red-800">ABHA ID Verification Failed</h3>
                    </div>
                </div>
                <div class="bg-white rounded-lg p-4 shadow-sm">
                    <p class="text-red-700">The provided ABHA ID does not exist in our records.</p>
                </div>
            </div>
        `;
        resultDiv.classList.remove('hidden');
        showNotification('ABHA ID not found in system', 'error');
    }
}



// Setup message listener for extension communication
function setupMessageListener() {
    window.addEventListener('message', function(event) {
        console.log('Dashboard received message:', event.data);
        if (event.data.type === 'ICD11_FROM_EXTENSION') {
            handleExtensionData(event.data);
        }
    });
    
    // Also listen for direct function calls
    window.handleExtensionData = handleExtensionData;
}

// Check for stored extension data
async function checkForStoredExtensionData() {
    try {
        // Check if chrome storage is available
        if (typeof chrome !== 'undefined' && chrome.storage) {
            const result = await chrome.storage.local.get(['pendingICD11Data']);
            if (result.pendingICD11Data) {
                console.log('Found stored extension data:', result.pendingICD11Data);
                handleExtensionData({ data: result.pendingICD11Data });
                
                // Clear the stored data
                await chrome.storage.local.remove(['pendingICD11Data']);
                showNotification('Loaded stored diagnosis data from extension', 'success');
            }
        }
    } catch (error) {
        console.log('Chrome storage not available or error:', error);
    }
    
    // Also check localStorage as fallback
    try {
        const storedData = localStorage.getItem('pendingICD11Data');
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            console.log('Found stored extension data in localStorage:', parsedData);
            handleExtensionData({ data: parsedData });
            
            // Clear the stored data
            localStorage.removeItem('pendingICD11Data');
            showNotification('Loaded stored diagnosis data from extension', 'success');
        }
    } catch (localStorageError) {
        console.log('localStorage error:', localStorageError);
    }
}

// Handle data from extension
function handleExtensionData(data) {
    if (data.data && data.data.selectedResult) {
        extensionDiagnosisData = data.data;
        displayDiagnosisDetails(data.data);
        showNotification('Received diagnosis details from extension', 'success');
    }
}

// Display diagnosis details from extension
function displayDiagnosisDetails(data) {
    const diagnosisSection = document.getElementById('diagnosisSection');
    const diagnosisContent = document.getElementById('diagnosisContent');
    
    // Only show the selected ICD mapping JSON bundle
    if (data.selectedResult) {
        let html = `
            <div class="bg-gradient-to-r from-saffron-light to-green-light rounded-xl p-6 shadow-lg border-2 border-saffron">
                <div class="flex items-center mb-4">
                    <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3">
                        <span class="text-saffron text-lg">📋</span>
                    </div>
                    <div>
                        <h4 class="text-xl font-bold text-gray-800">Selected ICD-11 Mapping JSON Bundle</h4>
                    </div>
                </div>
                <div class="mb-4 bg-white rounded-lg p-4 shadow-sm">
                    <p class="text-sm text-gray-600 mb-1"><strong class="text-saffron">Original Term:</strong> ${data.originalTerm}</p>
                    <p class="text-sm text-gray-600"><strong class="text-saffron">Timestamp:</strong> ${new Date(data.timestamp).toLocaleString()}</p>
                </div>
                <div style="max-height: 400px; overflow-y: auto; background: white; padding: 16px; border-radius: 8px; border: 2px solid #ff9933; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <pre style="font-family: 'Courier New', monospace; font-size: 12px; color: #374151; margin: 0; white-space: pre-wrap; word-wrap: break-word; line-height: 1.4;">${JSON.stringify(data.selectedResult, null, 2)}</pre>
                </div>
            </div>
        `;
        
        diagnosisContent.innerHTML = html;
        diagnosisSection.classList.remove('hidden');
        
        // Show the Generate FHIR button
        document.getElementById('generateFHIRBtn').classList.remove('hidden');
    }
}

// Generate FHIR Report as PDF
async function generateFHIRReport() {
    if (!currentPatient) {
        showNotification('Please verify ABHA ID first', 'error');
        return;
    }

    if (!extensionDiagnosisData) {
        showNotification('Please wait for diagnosis details from extension', 'error');
        return;
    }

    const hospitalName = document.getElementById('hospitalName').value.trim();
    if (!hospitalName) {
        showNotification('Please enter hospital name', 'error');
        return;
    }

    const statusDiv = document.getElementById('reportStatus');
    
    try {
        statusDiv.className = 'mt-4 p-4 rounded-md bg-blue-100 border border-blue-300';
        statusDiv.innerHTML = `
            <div class="flex items-center">
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span class="text-blue-700">Generating FHIR Report PDF...</span>
            </div>
        `;
        statusDiv.classList.remove('hidden');

        // Generate PDF report
        generatePDFReport(hospitalName);
        
        statusDiv.className = 'mt-4 p-4 rounded-md bg-green-100 border border-green-300';
        statusDiv.innerHTML = `
            <div class="flex items-center">
                <svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-green-700 font-medium">FHIR Report Generated Successfully</span>
            </div>
            <p class="text-green-600 mt-1">PDF report downloaded successfully</p>
            <div class="mt-2 text-sm text-gray-600">
                <p><strong>Patient:</strong> ${currentPatient.name}</p>
                <p><strong>Hospital:</strong> ${hospitalName}</p>
                <p><strong>ABHA ID:</strong> ${currentPatient.abha}</p>
                <p><strong>Diagnosis:</strong> ${extensionDiagnosisData.originalTerm}</p>
            </div>
        `;

        showNotification('FHIR report PDF generated and downloaded!', 'success');

    } catch (error) {
        console.error('FHIR report generation error:', error);
        statusDiv.className = 'mt-4 p-4 rounded-md bg-red-100 border border-red-300';
        statusDiv.innerHTML = `
            <div class="flex items-center">
                <svg class="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-red-700 font-medium">Report Generation Failed</span>
            </div>
            <p class="text-red-600 mt-1">Please try again</p>
        `;
        statusDiv.classList.remove('hidden');
        showNotification('Failed to generate FHIR report', 'error');
    }
}

// Generate PDF report using jsPDF
function generatePDFReport(hospitalName) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    let currentY = 20;

    // PAGE 1: Header and Patient Information
    // Header
    doc.setFontSize(20);
    doc.text('FHIR Diagnostic Report', pageWidth / 2, currentY, { align: 'center' });
    currentY += 15;
    
    doc.setFontSize(12);
    doc.text(hospitalName, pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;
    doc.text(`Report ID: FHIR-${Date.now()}`, pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, currentY, { align: 'center' });
    currentY += 20;

    // Patient Information
    doc.setFontSize(16);
    doc.text('Patient Information', 20, currentY);
    currentY += 15;
    doc.setFontSize(12);
    
    const patientInfo = [
        `Name: ${currentPatient.name}`,
        `Age: ${currentPatient.age} years`,
        `Gender: ${currentPatient.gender}`,
        `Date of Birth: ${currentPatient.date_of_birth}`,
        `ABHA ID: ${currentPatient.abha}`,
        `Mobile: ${currentPatient.mobile_number}`,
        `Address: ${currentPatient.address}`,
        `Email: ${currentPatient.email}`
    ];
    
    patientInfo.forEach(info => {
        if (currentY > pageHeight - 30) {
            doc.addPage();
            currentY = 20;
        }
        doc.text(info, 20, currentY);
        currentY += 10;
    });

    // ABHA Verification
    currentY += 10;
    doc.setFontSize(16);
    doc.text('ABHA Verification', 20, currentY);
    currentY += 15;
    doc.setFontSize(12);
    doc.text('✓ ABHA ID Verified Successfully', 20, currentY);
    currentY += 10;
    doc.text(`Verification Date: ${new Date().toLocaleDateString()}`, 20, currentY);
    currentY += 10;
    doc.text(`ABHA Token: ${currentPatient.generated_token}`, 20, currentY);

    // PAGE 2: Diagnosis Information
    doc.addPage();
    currentY = 20;
    
    if (extensionDiagnosisData) {
        doc.setFontSize(16);
        doc.text('Diagnosis Information', 20, currentY);
        currentY += 15;
        doc.setFontSize(12);
        
        doc.text(`Original Term: ${extensionDiagnosisData.originalTerm}`, 20, currentY);
        currentY += 10;
        doc.text(`Timestamp: ${new Date(extensionDiagnosisData.timestamp).toLocaleString()}`, 20, currentY);
        currentY += 20;
        
        if (extensionDiagnosisData.selectedResult) {
            doc.setFontSize(14);
            doc.text('Selected ICD-11 Mapping Details:', 20, currentY);
            currentY += 15;
            doc.setFontSize(12);
            
            // Display all key-value pairs from selectedResult
            for (const [key, value] of Object.entries(extensionDiagnosisData.selectedResult)) {
                if (value !== null && value !== undefined && value !== '') {
                    if (currentY > pageHeight - 30) {
                        doc.addPage();
                        currentY = 20;
                    }
                    const displayKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                    doc.text(`${displayKey}: ${value}`, 20, currentY);
                    currentY += 10;
                }
            }
        }
    }

    // PAGE 3: Complete JSON Response
    doc.addPage();
    currentY = 20;
    
    doc.setFontSize(16);
    doc.text('Complete ICD-11 Mapping JSON Response', 20, currentY);
    currentY += 15;
    
    if (extensionDiagnosisData && extensionDiagnosisData.selectedResult) {
        doc.setFontSize(10);
        const jsonText = JSON.stringify(extensionDiagnosisData.selectedResult, null, 2);
        const lines = doc.splitTextToSize(jsonText, pageWidth - 40);
        
        lines.forEach(line => {
            if (currentY > pageHeight - 30) {
                doc.addPage();
                currentY = 20;
            }
            doc.text(line, 20, currentY);
            currentY += 5;
        });
    }

    // Add footer to all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        doc.text('Generated by Hospital Dashboard System', pageWidth / 2, pageHeight - 5, { align: 'center' });
    }

    // Save the PDF
    const fileName = `FHIR_Report_${currentPatient.name.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    doc.save(fileName);
}





// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-md shadow-lg z-50 max-w-sm ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        type === 'info' ? 'bg-blue-500 text-white' :
        'bg-gray-500 text-white'
    }`;
    
    notification.innerHTML = `
        <div class="flex items-center">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}
