import{
    getPatients,
    getSpecimens,
    getRequests,
    saveRequests,
    generateRequestId,
    labData
}from"./data.js";

// TEST REQUEST MANAGEMENT
const REQUEST_STORAGE_KEY="labTrackRequests";

let requestMode="list";
let selectedRequestId=null;
let requestSearchTerm="";


// UTILITY FUNCTIONS

function escapeHTML(value){
    return String(value??"").replace(/[&<>"']/g,character=>({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"quot;",
        "'":"&#039;"
        
    })[character]);
}

function getPatientName(patient){
    if(!patient) return"Unknown Patient";

    return`${patient.firstName||""}${patient.lastName||""}`.trim()||patient.name||"Unknown Patient";
}

function getPatientById(patientId){
    return getPatients().find(patient=>patient.id===patientId);
}

function getSpecimenById(specimenId){
    return getAllSpecimens().find(specimen=>specimen.id===specimenId);
}

function getCurrentDate(){
    return new Date().toISOString().split("T")[0];
}

function getCurrentTime(){
    return new Date().toLocaleTimeString("en-KE",{
        hour:"2-digit",
        minute:"2-digit",
        hour12:true
    });
}

function getRequestStatusClass(status){
    const classes={
        "Pending":"pending",
        "Accepted":"accepted",
        "Completed":"completed",
        "Rejected":"rejected"
    };

    return classes[status]||"pending";
}

// DATA RETRIEVAL
function getAllSpecimens(){
    const savedSpecimens=getSpecimens();

    const legacySpecimens=Array.isArray(labData.specimens)?labData.specimens:[];

    const savedIds=new Set(
        savedSpecimens.map(specimen=>specimen.id)
    );

    return[
        ...legacySpecimens.filter(specimen=>! savedIds.has(specimen.id)),
        ...savedSpecimens
    ];
}
function getAllRequests(){
    // Once requests have been saved locally,
    // the saved collection becomes the source of truth

    if(localStorage.getItem(REQUEST_STORAGE_KEY)!==null){
        return getRequests();
    }

    // Preserve the original demonstration requests.

    const legacyRequests=Array.isArray(labData.requests)?labData.requests:[];

    return legacyRequests.map(request=>{
        const matchingPatient=getPatients().find(patient=>
            getPatientName(patient).toLowerCase()===
            String(request.patient||"").toLowerCase()
        );

        return{
            ...request,
            patientId:matchingPatient?.id||"",
            patientName:request.patient||"Unknown Patient",
            specimenId:"",
            priority:"Routine",
            requestingClinician:"",
            requestDate:"",
            requestTime:request.time||"",
            remarks:"",
            isLegacy:true
        };
    });
}

function getRequestById(requestId){
    return getAllRequests().find(request=>request.id===requestId);
}

// SAVE REQUESTS

function persistRequests(requests){
    const saved=saveRequests(requests);

    if(!saved){
        showRequestNotification("Unable to save request records.","error");
        return false;
    }
    return true;

}

// NOTIFICATIONS
function showRequestNotification(message,type="success"){
    let notification=
    document.querySelector(".ltr-notification");

    if(!notification){
        notification=document.createElement("div");
        notification.className="ltr-notification";
        document.body.appendChild(notification);
    }

    notification.textContent=message;
    notification.className=`ltr-notification ${type} show`;

    clearTimeout(notification.hideTimer);
    notification.hideTimer=setTimeout(()=>{
        notification.classList.remove("show");
    },3000);
}

// MAIN PAGE RENDERER
export function renderRequests(){
    const container= document.getElementById("page-content");
    if(!container){
        console.error("LabTrack:Request page container not found.");
        return;
    }
    requestMode="list";
    selectedRequestId=null;

    container.innerHTML=`
    <div class="ltr-container">
         <div class="ltr-header">
              <div>
                 <h2>Test Requests</h2>
                 <p>Manage laboratory test requests and track their progress.</p>
               </div>
                 <button class="ltr-primary-btn" data-action="add">+ New Test Request
                  </button>

            </div>

               <div id="ltr-content">
                  ${renderRequestList()}
               </div>

    </div>

    `;

    bindRequestEvents(container);
}

// REQUEST SUMMARY
function renderRequestSumary(requests){
    const total= requests.length;

    const pending=requests.filter(request=> request.status==="Pending").length;

    const processing= requests.filter(request=>request.status==="Processing").length;

    const completed=requests.filter(request=>request.status==="Compeleted").length;


    return`
    <div class="ltr-summary-grid">
         <div class="ltr-summary-card>
           <span>Totak Requests</span>
           <h3>${total}</h3>
           <small>All registered requests</small>
        </div>

        <div class="ltr-summary-card">
           <span>Pending</span>
           <h3>${pending}</h3>
           <small>Awaiting processing</small>
        </div>

        <div class="ltr-summary-card">
          <span>Processing</span>
          <h3>${processing}</h3>
          <small>Currently in progress</small>
        <div>

        <div class="ltr-summary-card">
          <span>Completed</span>
          <h3>${completed}</h3>
          <small>Completed requests</small>
        </div>
    </div>
    `;
}

// REQUEST LIST
function renderRequestList(){
    const requests=getAllRequests();

    return`
    ${renderRequestSumary(requests)}
    <div class=ltr-toolbar">
        <div class="ltr-search">
           <input type="search" id="ltr-search-input"
            placeholder="Search by request ID,patient,specimen or test..."
            value="${escapeHTML(requestSearchTerm)}">
        </div>

        <div class="ltr-result-count">
          ${requests.length}request(s)
        </div>
    </div>

    <div class="ltr-table-container">
       <table class="ltr-table">
          <thead>
               <tr>
                    <th>Request ID</th>
                    <th>Patient</th>
                    <th>Specimen ID</th>
                    <th>Requested Test</th>
                    <th>Priority</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
               </tr>
            </thead>

            <tbody id="ltr-table-body">
               ${renderRequestRows(requests)}
            </tbody>
        </table>
    </div>
    `;
}

// REQUEST TABLE ROWS
