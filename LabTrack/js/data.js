
// LABTRACK SAMPLE DATA

export const labData = {

    statistics: {
        patients: 248,
        specimens: 36,
        completed: 182,
        pending: 24
    },

    specimens: [

        {
            id: "SP-001",
            patient: "John Mwangi",
            test: "Complete Blood Count",
            department: "Haematology",
            time: "08:15 AM",
            status: "Processing"
        },

        {
            id: "SP-002",
            patient: "Mary Atieno",
            test: "Malaria Microscopy",
            department: "Parasitology",
            time: "08:42 AM",
            status: "Received"
        },

        {
            id: "SP-003",
            patient: "Peter Kamau",
            test: "Urinalysis",
            department: "Clinical Chemistry",
            time: "09:10 AM",
            status: "Completed"
        },

        {
            id: "SP-004",
            patient: "Grace Wanjiku",
            test: "Blood Grouping",
            department: "Blood Transfusion",
            time: "09:35 AM",
            status: "Processing"
        },

        {
            id: "SP-005",
            patient: "David Otieno",
            test: "Stool Microscopy",
            department: "Parasitology",
            time: "10:05 AM",
            status: "Registered"
        },

        {
            id: "SP-006",
            patient: "Esther Njeri",
            test: "Liver Function Tests",
            department: "Clinical Chemistry",
            time: "10:30 AM",
            status: "Rejected"
        }

    ],

    requests: [

        {
            patient: "John Mwangi",
            test: "Complete Blood Count",
            id: "REQ-001",
            time: "08:15 AM",
            status: "Processing"
        },

        {
            patient: "Mary Atieno",
            test: "Malaria Microscopy",
            id: "REQ-002",
            time: "08:42 AM",
            status: "Received"
        },

        {
            patient: "Peter Kamau",
            test: "Urinalysis",
            id: "REQ-003",
            time: "09:10 AM",
            status: "Completed"
        },

        {
            patient: "Grace Wanjiku",
            test: "Blood Grouping",
            id: "REQ-004",
            time: "09:35 AM",
            status: "Processing"
        }

    ],

    departments: [

        {
            name: "Haematology",
            workload: 78,
            tests: 42
        },

        {
            name: "Clinical Chemistry",
            workload: 65,
            tests: 35
        },

        {
            name: "Microbiology",
            workload: 48,
            tests: 26
        },

        {
            name: "Parasitology",
            workload: 85,
            tests: 51
        },

        {
            name: "Blood Transfusion",
            workload: 35,
            tests: 18
        }

    ]

};


// PATIENT DATA STORAGE
const PATIENT_STORAGE_KEY="labTrackPatients";
const PATIENT_COUNTER_KEY="labTrackPatientCounter";

// Retrieve all registered patients
export function getPatients(){
    try{
        const storedPatients=localStorage.getItem(PATIENT_STORAGE_KEY);

        if(!storedPatients){
            return[];
        }

        const patients=JSON.parse(storedPatients);

        return Array.isArray(patients) ? patients:[];
    }catch(error){
        console.error("LabTrack:Unable to retreive patient records.",error);
        return[];
    }
}

// Save patient records to Local Storage
export function savePatients(patients){
    try{
        localStorage.setItem(PATIENT_STORAGE_KEY,JSON.stringify(patients));

        return true;
    }catch(error){
        console.error("LabTrack:Unable to save patient records.",error);
        return false;
    }
}


// Generate a unique patient identification number
export function generatePatientId(){
    const year= new Date().getFullYear();

    let counter=Number(
        localStorage.getItem(PATIENT_COUNTER_KEY)||0
    );
    const patients=getPatients();
    const existingIds=new Set(patients.map(patient=>patient.id||patient.patientId));

    let patientId;
     do{
        counter++;

        patientId=`PAT-${year}-${String(counter).padStart(4,"0")}`;
     }while(existingIds.has(patientId));

     localStorage.setItem(PATIENT_COUNTER_KEY,String(counter));

     return patientId;
}

// SPECIMEN DATA STORAGE
const SPECIMEN_STORAGE_KEY="labTrackSpecimens";
const SPECIMEN_COUNTER_KEY="labTrackSpecimenCounter";

// Retrieve all refistered specimens
export function getSpecimens(){
    try{
        const storedSpecimens=localStorage.getItem(SPECIMEN_STORAGE_KEY);
        if(!storedSpecimens){
            return[];
        }
        const specimens=JSON.parse(storedSpecimens);
        return Array.isArray(specimens)?specimens:[];

    }catch(error){
        console.error("LabTrack:Unable to retrieve specimen records.",error);
        return[];
    }
}

// TEST REQUEST DATA STORAGE
const REQUEST_STORAGE_KEY="labTrackRequests";
const REQUEST_COUNTER_KEY="labTrackRequestCounter";
// Retrieve all saved requests
export function getRequests(){
    try{
        const storedRequests=
        localStorage.getItem(REQUEST_STORAGE_KEY);
        if(!storedRequests)return[];
        const requests= JSON.parse(storedRequests);
        return Array.isArray(requests)?requests:[];

    }catch(error){
        console.error("LabTrack:Unable to retrieve requests.",error);
        return[];
    }
}
// Save request records
export function saveRequests(requests){
    try{
        if(!Array.isArray(requests)){
            console.error("LabTrack:Invalid request data.");
            return false;
        }
        localStorage.setItem(REQUEST_STORAGE_KEY,JSON.stringify(requests));
        return true;
    }catch(error){
        console.error("LabTrack:Unable to save requests.",error);
        return false;
    }
}

// Generate unique request IDs
export function generateRequestId(){
    let counter=Number(
        localStorage.getItem(REQUEST_COUNTER_KEY)||0
    );

    const legacyRequests=Array.isArray(labData.requests)?labData.requests:[];
    const savedRequests=getRequests();

    const existingIds=new Set(
        [...legacyRequests,...saveRequests].map(request=>request.id)
    );
    let requestId;
    do{
        counter++;
        requestId=`REQ-${String(counter).padStart(3,"0")}`;
    }while(existingIds.has(requestId));
    localStorage.setItem(REQUEST_COUNTER_KEY,String(counter));

    return requestId;
}
// Save specimen records
export function saveSpecimens(specimens){
    try{
        localStorage.setItem(SPECIMEN_STORAGE_KEY,JSON.stringify(specimens));
        return true;
    }catch(error){
        console.error("LabTrack:Unable to save specimen records.",error);

        return false;
    }
}

// Generate a unique specimen identification  number
export function generateSpecimenId(){
    let counter=Number(
        localStorage.getItem(SPECIMEN_COUNTER_KEY)||0
    );
    const existingSpecimens=[
        ...labData.specimens,...getSpecimens()
    ];

    const existingIds= new Set(
        existingSpecimens.map(specimen=>specimen.id)
    );

    let specimenId;
    do{
        counter++;

        specimenId=`SP-${String(counter).padStart(3,"0")}`;
    }while(existingIds.has(specimenId));

    localStorage.setItem(SPECIMEN_COUNTER_KEY,String(counter));

    return specimenId;
}