# Hospital Dashboard with ICD-11 Converter Extension

A complete hospital management system with ABHA verification and Chrome extension for traditional medical term to ICD-11 code conversion.

## Project Structure

```
├── hospital-dashboard/          # Main hospital dashboard
│   ├── index.html              # Dashboard UI
│   ├── dashboard.js            # Dashboard functionality
│   └── abha_dataset.js         # Patient database with real ABHA IDs
├── extension/                  # Chrome extension
│   ├── manifest.json           # Extension manifest (v3)
│   ├── popup.html             # Extension popup UI
│   ├── popup.js               # Extension functionality
│   ├── background.js          # Service worker
│   ├── content.js             # Content script
│   └── styles.css             # Extension styling
└── README.md                  # This file
```

## Features

### Hospital Dashboard
- **Patient Records Management**: Display and manage patient records with real ABHA IDs
- **ABHA Verification**: Verify 14-digit alphanumeric ABHA IDs against the database
- **Traditional Diagnosis Input**: Enter traditional medical terms for ICD-11 conversion
- **ICD-11 Integration**: Convert traditional terms using multiple API endpoints
- **FHIR Report Generation**: Generate downloadable PDF reports with patient and diagnosis data
- **Real-time Communication**: Seamless communication with Chrome extension

### Chrome Extension
- **ICD-11 Conversion**: Convert traditional medical terms to ICD-11 codes
- **Multiple API Endpoints**: Tries multiple endpoints for comprehensive results
- **Complete JSON Display**: Shows full API response with all data fields
- **Dashboard Integration**: Send converted data back to hospital dashboard
- **Recent Terms History**: Track and reuse previously searched terms
- **Copy to Clipboard**: Copy JSON data for external use

## Setup Instructions

### 1. Hospital Dashboard
1. Open `hospital-dashboard/index.html` in a web browser
2. The dashboard will load with patient records and ABHA verification
3. No additional setup required - runs entirely in the browser

### 2. Chrome Extension
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select the `extension/` folder
4. The extension will appear in your Chrome toolbar

## Usage

### Hospital Dashboard
1. **View Patient Records**: Browse the patient table with real ABHA IDs
2. **Verify ABHA**: Enter an ABHA ID (e.g., `ABHA1234567890`) to verify patient details
3. **Enter Diagnosis**: Type traditional medical terms in the diagnosis field
4. **Convert to ICD-11**: Click "Send to Extension" or use the extension directly
5. **Generate Reports**: Create FHIR-compliant PDF reports with patient and diagnosis data

### Chrome Extension
1. **Click Extension Icon**: Open the ICD-11 converter popup
2. **Enter Medical Term**: Type traditional medical terms (e.g., "headache", "arthritis")
3. **View Results**: See complete JSON response with all ICD-11 mappings
4. **Select Mapping**: Choose the most appropriate ICD-11 code
5. **Send to Dashboard**: Transfer selected data to the hospital dashboard
6. **Copy JSON**: Use the "Copy JSON" button to copy complete API response

## API Integration

The system integrates with the NAMASTE to ICD-11 Mapping API:
- **Base URL**: `https://api-veda-kjax.onrender.com/`
- **Endpoints Used**:
  - `POST /lookup` - Primary lookup endpoint
  - `GET /search/{term}` - Path parameter search
  - `GET /search?q={term}` - Query parameter search
  - `GET /api/search?q={term}` - Alternative search endpoint
  - `GET /health` - Health check

## ABHA Dataset

The system includes real ABHA patient data:
- **10 Indian patients** with complete details
- **Real ABHA IDs** in 14-digit alphanumeric format
- **Patient Information**: Name, age, gender, DOB, mobile, address, diagnosis
- **JWT Tokens**: Generated tokens for each patient

Sample ABHA IDs:
- `ABHA1234567890` - Rajesh Kumar (Hypertension)
- `ABHA0987654321` - Priya Sharma (Migraine)
- `ABHA1122334455` - Ankit Verma (Diabetes Type 2)

## Technical Details

### Technologies Used
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS
- **PDF Generation**: jsPDF library
- **Extension**: Chrome Extension Manifest v3
- **Communication**: postMessage API, Chrome runtime messaging

### Security Features
- **ABHA Validation**: Format validation for 14-digit alphanumeric IDs
- **Secure Communication**: postMessage API for dashboard-extension communication
- **API Error Handling**: Comprehensive error handling and fallback mechanisms
- **Data Validation**: Input sanitization and validation

### Browser Compatibility
- **Dashboard**: Modern browsers (Chrome, Firefox, Safari, Edge)
- **Extension**: Chrome browser only (Manifest v3)

## Troubleshooting

### Common Issues
1. **Extension not loading**: Ensure Developer mode is enabled in Chrome
2. **API errors**: Check internet connection and API endpoint availability
3. **ABHA verification fails**: Verify ABHA ID format (14 alphanumeric characters)
4. **PDF not downloading**: Check browser popup blocker settings

### API Fallback
If the primary API endpoint fails, the system automatically tries alternative endpoints to ensure maximum reliability.

## Development

### Adding New Patients
Edit `hospital-dashboard/abha_dataset.js` to add new patient records with ABHA IDs.

### Customizing API Endpoints
Modify the `endpoints` array in both `dashboard.js` and `popup.js` to add or modify API endpoints.

### Styling Changes
Update `extension/styles.css` for extension styling or use Tailwind classes in dashboard HTML.

## License

This project is for demonstration purposes and uses real ABHA patient data for testing. Ensure compliance with healthcare data regulations in production use.

## Support

For technical support or questions about the implementation, refer to the code comments and inline documentation.
