// Real ABHA dataset based on provided CSV data
const abhaDataset = [
    {
        "name": "Rajesh Kumar",
        "age": 39, // Calculated from 1985-06-15
        "gender": "Male",
        "abha": "ABHA1234567890",
        "date_of_birth": "1985-06-15",
        "mobile_number": "9876543210",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.abc123",
        "address": "Delhi, India",
        "email": "rajesh.kumar@email.com"
    },
    {
        "name": "Priya Sharma",
        "age": 34, // Calculated from 1990-12-22
        "gender": "Female",
        "abha": "ABHA0987654321",
        "date_of_birth": "1990-12-22",
        "mobile_number": "9123456780",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.def456",
        "address": "Mumbai, India",
        "email": "priya.sharma@email.com"
    },
    {
        "name": "Ankit Verma",
        "age": 36, // Calculated from 1988-03-05
        "gender": "Male",
        "abha": "ABHA1122334455",
        "date_of_birth": "1988-03-05",
        "mobile_number": "9988776655",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ghi789",
        "address": "Bangalore, India",
        "email": "ankit.verma@email.com"
    },
    {
        "name": "Sneha Singh",
        "age": 29, // Calculated from 1995-11-10
        "gender": "Female",
        "abha": "ABHA5566778899",
        "date_of_birth": "1995-11-10",
        "mobile_number": "9876501234",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.jkl012",
        "address": "Pune, India",
        "email": "sneha.singh@email.com"
    },
    {
        "name": "Vikram Patel",
        "age": 46, // Calculated from 1978-07-25
        "gender": "Male",
        "abha": "ABHA6677889900",
        "date_of_birth": "1978-07-25",
        "mobile_number": "9012345678",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mno345",
        "address": "Ahmedabad, India",
        "email": "vikram.patel@email.com"
    },
    {
        "name": "Aarti Mehra",
        "age": 42, // Calculated from 1982-01-17
        "gender": "Female",
        "abha": "ABHA3344556677",
        "date_of_birth": "1982-01-17",
        "mobile_number": "9123456701",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.pqr678",
        "address": "Hyderabad, India",
        "email": "aarti.mehra@email.com"
    },
    {
        "name": "Manoj Joshi",
        "age": 37, // Calculated from 1987-09-30
        "gender": "Male",
        "abha": "ABHA7788990011",
        "date_of_birth": "1987-09-30",
        "mobile_number": "9988770011",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.stu901",
        "address": "Chennai, India",
        "email": "manoj.joshi@email.com"
    },
    {
        "name": "Neha Reddy",
        "age": 31, // Calculated from 1993-05-12
        "gender": "Female",
        "abha": "ABHA2233445566",
        "date_of_birth": "1993-05-12",
        "mobile_number": "9876540987",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.vwx234",
        "address": "Kolkata, India",
        "email": "neha.reddy@email.com"
    },
    {
        "name": "Sanjay Yadav",
        "age": 44, // Calculated from 1980-02-28
        "gender": "Male",
        "abha": "ABHA4455667788",
        "date_of_birth": "1980-02-28",
        "mobile_number": "9011223344",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.yza567",
        "address": "Jaipur, India",
        "email": "sanjay.yadav@email.com"
    },
    {
        "name": "Pooja Agarwal",
        "age": 32, // Calculated from 1992-08-03
        "gender": "Female",
        "abha": "ABHA8899001122",
        "date_of_birth": "1992-08-03",
        "mobile_number": "9123001122",
        "generated_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.bcd890",
        "address": "Chandigarh, India",
        "email": "pooja.agarwal@email.com"
    }
];

// Function to validate ABHA ID format (14-digit alphanumeric)
function isValidABHAFormat(abhaId) {
    // ABHA ID should be 14 characters long and alphanumeric
    const abhaRegex = /^[A-Z0-9]{14}$/;
    return abhaRegex.test(abhaId.toUpperCase());
}

// Function to find patient by ABHA ID
function findPatientByABHA(abhaId) {
    return abhaDataset.find(patient => patient.abha.toUpperCase() === abhaId.toUpperCase());
}

// Export functions for use in dashboard
window.abhaDataset = abhaDataset;
window.isValidABHAFormat = isValidABHAFormat;
window.findPatientByABHA = findPatientByABHA;
