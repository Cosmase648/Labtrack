// LABTRACK-SPECIMEN MANAGEMENT
import {
    getPatients,
    getSpecimens,
    saveSpecimens,
    generateSpecimenId,
    labData
} from "./data.js";

// SPECIMEN PAGE STATE

let specimenState={
    mode:"list",
    selectedId:null,
    search:""
};

// HELPER FUNCTONS
function escapeHTML(value=""){
    return String(value).replace(/[&<>"']/g,character=>({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        "'":"&#039;"
    })[character]);
}


function getAllSpecimens() {

    const savedSpecimens = getSpecimens();

    const legacySpecimens = labData.specimens || [];

    const savedIds = new Set(
        savedSpecimens.map(specimen => specimen.id)
    );

    return [
        ...legacySpecimens.filter(
            specimen => !savedIds.has(specimen.id)
        ),
        ...savedSpecimens
    ];
}


function getPatientName(patient){
    return`${patient.firstName||""}${patient.lastName||""}`.trim();
}


function getPatientById(patientId){
    return getPatients().find(
        patient=>patient.id===patientId
    );
}

function formatDate(date){
    if(!date) return"-";
    return new Date(date+"T00:00:00").toLocaleDateString("en-GB",{
        day:"2-digit",
        month:"short",
        year:"numeric"
    });
}

function showNotification(message,type="success"){
    const oldNotification=document.querySelector(".lts-notification");
    if(oldNotification)oldNotification.remove();

    const notification= document.createElement("div");
    notification.className=`lts-notification${type}`;
    notification.textContent=message;

    document.body.appendChild(notification);
    setTimeout(()=>notification.remove(),3000);
}

function getStatusClass(status){
    return String(status||"")
    .toLowerCase() .replace(/\s+/g,"-");
}

// SPECIMEN STATISTICS
function renderStatistics(specimens){
    const total=specimens.length;
    const received=specimens.filter(item=>item.status==="Received").length;

    const processing=specimens.filter(item=>item.status==="Processing").length;
    const completed=specimens.filter(item=>item.status==="Completed").length;

    return`
    <div class="lts-stat-grid">
      <div class="lts-stat-card">
       <span class="lts-stat-icon">🧪</span>
       <div>
        <p>Total Specimens</p>
        <h3>${total}</h3>
       </div>
     </div>

     <div class="lts-stat-card">
       <span class="lts-stat-icon">🌀</span>
       <div>
        <p>Processing</p>
        <h3>${processing}</h3>
        </div>
       </div>

       <div class="lts-stat-card">
         <span class="lts-stat-icon">📥</span>
         <div>
          <p>Received</p>
          <h3>${received}</h3>
         </div>
        </div>

        <div class="lts-stat-card">
         <span class="lts-stat-icon">✓</span>
         <div>
          <p>Completed</p>
          <h3>${completed}</h3>
         </div>
        </div>

    </div>
    
    `;
}


// SPECIMEN TABLE


function renderSpecimenTable() {

    const specimens = getAllSpecimens();

    const query = specimenState.search.toLowerCase().trim();

    const filteredSpecimens = specimens.filter(specimen => {

        const patient = getPatientById(specimen.patientId);

        const patientName = patient
            ? getPatientName(patient)
            : specimen.patient || "";

        return [
            specimen.id,
            specimen.patientId,
            patientName,
            specimen.type,
            specimen.test,
            specimen.department,
            specimen.status
        ].some(value =>
            String(value || "").toLowerCase().includes(query)
        );

    });

    if (!filteredSpecimens.length) {

        return `
            <tr>
                <td colspan="7" class="lts-empty">
                    No specimens found.
                </td>
            </tr>
        `;

    }

    return filteredSpecimens.map(specimen => {

        const patient = getPatientById(specimen.patientId);

        const patientName = patient
            ? getPatientName(patient)
            : specimen.patient || "Unlinked Patient";

        return `
            <tr>

                <td>
                    <strong>${escapeHTML(specimen.id)}</strong>
                </td>

                <td>${escapeHTML(patientName)}</td>

                <td>${escapeHTML(specimen.type || "-")}</td>

                <td>${escapeHTML(specimen.test || "-")}</td>

                <td>${escapeHTML(specimen.department || "-")}</td>

                <td>
                    <span class="lts-status ${getStatusClass(specimen.status)}">
                        ${escapeHTML(specimen.status || "Registered")}
                    </span>
                </td>

                <td>
                    <div class="lts-actions">

                        <button class="lts-view-btn"
                            data-action="view"
                            data-id="${escapeHTML(specimen.id)}">
                            View
                        </button>

                        <button class="lts-edit-btn"
                            data-action="edit"
                            data-id="${escapeHTML(specimen.id)}">
                            Edit
                        </button>

                        <button class="lts-delete-btn"
                            data-action="delete"
                            data-id="${escapeHTML(specimen.id)}">
                            Delete
                        </button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");

}




// ========================================
// SPECIMEN REGISTRATION / EDIT FORM
// ========================================

function renderSpecimenForm() {

    const patients = getPatients();

    const selectedSpecimen = specimenState.mode === "edit"
        ? getAllSpecimens().find(
            item => item.id === specimenState.selectedId
        )
        : null;


    // PATIENT OPTIONS

    const patientOptions = patients.map(patient => `

        <option
            value="${escapeHTML(patient.id)}"
            ${selectedSpecimen?.patientId === patient.id ? "selected" : ""}
        >
            ${escapeHTML(getPatientName(patient))}
            (${escapeHTML(patient.id)})
        </option>

    `).join("");


    // SPECIMEN TYPES

    const specimenTypes = [
        "Whole Blood",
        "Serum",
        "Plasma",
        "Urine",
        "Stool",
        "Sputum",
        "Swab",
        "Cerebrospinal Fluid",
        "Other"
    ];


    // DEPARTMENTS

    const departments = [
        "Haematology",
        "Clinical Chemistry",
        "Microbiology",
        "Parasitology",
        "Blood Transfusion",
        "Histopathology",
        "Immunology"
    ];


    // SPECIMEN STATUSES

    const statuses = [
        "Registered",
        "Received",
        "Processing",
        "Completed",
        "Rejected"
    ];


    return `

        <div class="lts-form-panel">

            <div class="lts-form-heading">

                <div>
                    <h2>
                        ${selectedSpecimen ? "Edit Specimen" : "Register New Specimen"}
                    </h2>

                    <p>Enter the specimen information below.</p>
                </div>

                <button class="lts-back-btn" data-action="back">
                    ← Back
                </button>

            </div>


            <form id="lts-specimen-form">

                <div class="lts-form-grid">


                    <!-- PATIENT -->

                    <div class="lts-field">

                        <label>Patient <span>*</span></label>

                        <select name="patientId" required>

                            <option value="">
                                Select registered patient
                            </option>

                            ${patientOptions}

                        </select>

                    </div>


                    <!-- SPECIMEN TYPE -->

                    <div class="lts-field">

                        <label>Specimen Type <span>*</span></label>

                        <select name="type" required>

                            <option value="">
                                Select specimen type
                            </option>

                            ${specimenTypes.map(type => `

                                <option
                                    value="${escapeHTML(type)}"
                                    ${selectedSpecimen?.type === type ? "selected" : ""}
                                >
                                    ${escapeHTML(type)}
                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- REQUESTED TEST -->

                    <div class="lts-field">

                        <label>Requested Test <span>*</span></label>

                        <input
                            type="text"
                            name="test"
                            value="${escapeHTML(selectedSpecimen?.test || "")}"
                            placeholder="e.g. Complete Blood Count"
                            required
                        >

                    </div>


                    <!-- DEPARTMENT -->

                    <div class="lts-field">

                        <label>Department <span>*</span></label>

                        <select name="department" required>

                            <option value="">
                                Select department
                            </option>

                            ${departments.map(department => `

                                <option
                                    value="${escapeHTML(department)}"
                                    ${selectedSpecimen?.department === department ? "selected" : ""}
                                >
                                    ${escapeHTML(department)}
                                </option>

                            `).join("")}

                        </select>

                    </div>


                    <!-- COLLECTION DATE -->

                    <div class="lts-field">

                        <label>Collection Date <span>*</span></label>

                        <input
                            type="date"
                            name="collectionDate"
                            value="${escapeHTML(selectedSpecimen?.collectionDate || new Date().toISOString().split("T")[0])}"
                            required
                        >

                    </div>


                    <!-- COLLECTION TIME -->

                    <div class="lts-field">

                        <label>Collection Time <span>*</span></label>

                        <input
                            type="time"
                            name="collectionTime"
                            value="${escapeHTML(selectedSpecimen?.collectionTime || "")}"
                            required
                        >

                    </div>


                    <!-- COLLECTED BY -->

                    <div class="lts-field">

                        <label>Collected By</label>

                        <input
                            type="text"
                            name="collectedBy"
                            value="${escapeHTML(selectedSpecimen?.collectedBy || "")}"
                            placeholder="Name of collecting officer"
                        >

                    </div>


                    <!-- STATUS -->

                    <div class="lts-field">

                        <label>Specimen Status</label>

                        <select name="status">

                            ${statuses.map(status => `

                                <option
                                    value="${status}"
                                    ${(selectedSpecimen?.status || "Registered") === status ? "selected" : ""}
                                >
                                    ${status}
                                </option>

                            `).join("")}

                        </select>

                    </div>


                </div>


                <!-- REMARKS -->

                <div class="lts-field lts-full-field">

                    <label>Remarks</label>

                    <textarea
                        name="remarks"
                        rows="3"
                        placeholder="Additional specimen information..."
                    >${escapeHTML(selectedSpecimen?.remarks || "")}</textarea>

                </div>


                <!-- FORM ACTIONS -->

                <div class="lts-form-footer">

                    <button
                        type="button"
                        class="lts-cancel-btn"
                        data-action="back"
                    >
                        Cancel
                    </button>

                    <button type="submit" class="lts-save-btn">

                        ${selectedSpecimen ? "Update Specimen" : "Register Specimen"}

                    </button>

                </div>

            </form>

        </div>

    `;

}

// SPECIMEN DETAILS
function renderSpecimenDetails(){
    const specimen=getAllSpecimens().find(
        item=>item.id === specimenState.selectedId
    );

    if(!specimen){
        return`
        <div class="ltp-form-panel">
         <p>Specimen record not found.</p>
         <button class="lts-back-btn" data-action="back"> ← Back</button>
        </div>
        `;
    }

    const patient=getPatientById(specimen.patientId);

    const patientName=patient
    ?getPatientName(patient):specimen.patient||"Unlinked patient.";

    const details=[
        ["Specimen ID",specimen.id],
        ["Patient Name",patientName],
        ["Patient ID",specimen.patientId||"Legacy record"],
        ["Specimen Type",specimen.type||"Not recorded"],
        ["Requested Test",specimen.test||"Not recorded"],
        ["Department",specimen.department||"Not recorded"],
        ["Collection Date",formatDate(specimen.collectionDate)],
        ["Collection Time",specimen.collectionTime||specimen.time||"Not recorded"],
        ["Collected By",specimen.collectedBy||"Not recorded"],
        ["Status",specimen.status||"Registered"],
        ["Remarks",specimen.remarks||"No remarks"]

    ];

    return`
    <div class="lts-form-panel">
     <div class="lts-form-heading">
      <div>
       <h2>Specimen Details</h2>
       <p>Full specimen record information</p>
      </div>

      <button class="lts-back-btn" data-action="back"> ←Back</buton>

    </div>

    <div class="lts-details-grid">
     ${details.map(([label,value])=>`
        <div class="lts-detail-item">
        <span>${escapeHTML(label)}</span>
        <strong>${escapeHTML(value)}</strong>
        </div>
        `).join("")}
      </div>
    </div>
   `;
}



// ========================================
// MAIN PAGE RENDERER
// ========================================

function renderPageContent() {

    if (
        specimenState.mode === "form" ||
        specimenState.mode === "edit"
    ) {
        return renderSpecimenForm();
    }

    if (specimenState.mode === "view") {
        return renderSpecimenDetails();
    }

    const specimens = getAllSpecimens();

    return `

        <div class="lts-page">

            <div class="lts-welcome">

                <div>
                    <h2>Specimen Management</h2>
                    <p>Register, track and manage laboratory specimens</p>
                </div>

                <button class="lts-add-btn" data-action="add">
                    ✜ Register Specimen
                </button>

            </div>


            ${renderStatistics(specimens)}


            <div class="lts-table-panel">

                <div class="lts-table-heading">

                    <div>
                        <h3>Specimen Register</h3>
                        <p>View and manage all laboratory specimens.</p>
                    </div>

                    <input
                        type="search"
                        id="lts-search"
                        placeholder="Search specimen, patient or test..."
                        value="${escapeHTML(specimenState.search)}"
                    >

                </div>


                <div class="lts-table-wrapper">

                    <table class="lts-table">

                        <thead>
                            <tr>
                                <th>Specimen ID</th>
                                <th>Patient</th>
                                <th>Specimen Type</th>
                                <th>Test</th>
                                <th>Department</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="lts-table-body">
                            ${renderSpecimenTable()}
                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    `;

}


// ========================================
// FORM SUBMISSION
// ========================================

function handleSpecimenSubmit(form) {

    const formData = new FormData(form);

    const patientId = formData.get("patientId");

    const patient = getPatients().find(
        item => item.id === patientId
    );

    if (!patient) {
        showNotification(
            "Please select a valid registered patient.",
            "error"
        );
        return;
    }

    const collectionDate = formData.get("collectionDate");

    if (collectionDate > new Date().toISOString().split("T")[0]) {
        showNotification(
            "Collection date cannot be in the future.",
            "error"
        );
        return;
    }

    // Retrieve all specimens, including legacy records
    const specimens = getAllSpecimens();

    const specimenData = {

        patientId,

        type: formData.get("type"),

        test: formData.get("test").trim(),

        department: formData.get("department"),

        collectionDate,

        collectionTime: formData.get("collectionTime"),

        collectedBy: formData.get("collectedBy").trim(),

        status: formData.get("status"),

        remarks: formData.get("remarks").trim()

    };


    // UPDATE EXISTING SPECIMEN

    if (specimenState.mode === "edit") {

        const index = specimens.findIndex(
            item => item.id === specimenState.selectedId
        );

        if (index === -1) {
            showNotification("Specimen record not found.", "error");
            return;
        }

        specimens[index] = {
            ...specimens[index],
            ...specimenData
        };

        if (!saveSpecimens(specimens)) {
            showNotification("Unable to update specimen.", "error");
            return;
        }

        showNotification("Specimen updated successfully.");

    }


    // REGISTER NEW SPECIMEN

    else {

        const newSpecimen = {

            id: generateSpecimenId(),

            ...specimenData,

            registeredAt: new Date().toISOString()

        };

        specimens.push(newSpecimen);

        if (!saveSpecimens(specimens)) {
            showNotification("Unable to register specimen.", "error");
            return;
        }

        showNotification("Specimen registered successfully.");

    }

    specimenState.mode = "list";
    specimenState.selectedId = null;
    specimenState.search = "";

    renderSpecimens();

}



// ========================================
// SPECIMEN ACTION HANDLER
// ========================================

function handleSpecimenAction(action, id = null) {

    switch (action) {

        case "add":

            specimenState.mode = "form";
            specimenState.selectedId = null;

            break;


        case "view":

            specimenState.mode = "view";
            specimenState.selectedId = id;

            break;


        case "edit":

            specimenState.mode = "edit";
            specimenState.selectedId = id;

            break;


        case "back":

            specimenState.mode = "list";
            specimenState.selectedId = null;

            break;


        case "delete": {

            const confirmed = window.confirm(
                "Are you sure you want to delete this specimen record?"
            );

            if (!confirmed) return;

            const specimens = getAllSpecimens();

            const updatedSpecimens = specimens.filter(
                item => item.id !== id
            );

            if (updatedSpecimens.length === specimens.length) {
                showNotification("Specimen not found.", "error");
                return;
            }

            if (!saveSpecimens(updatedSpecimens)) {
                showNotification("Unable to delete specimen.", "error");
                return;
            }

            showNotification("Specimen deleted successfully.");

            specimenState.mode = "list";
            specimenState.selectedId = null;

            break;

        }

        default:

            console.warn("LabTrack: Unknown specimen action:", action);

            return;

    }

    renderSpecimens();

}

// ========================================
// EVENT LISTENERS
// ========================================

function bindSpecimenEvents(container) {

    container.onclick = event => {

        const button = event.target.closest("[data-action]");

        if (!button || !container.contains(button)) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        handleSpecimenAction(action, id);

    };


    // FORM SUBMISSION

    container.onsubmit = event => {

        if (event.target.id !== "lts-specimen-form") return;

        event.preventDefault();

        handleSpecimenSubmit(event.target);

    };


    // LIVE SEARCH

    container.oninput = event => {

        if (event.target.id !== "lts-search") return;

        specimenState.search = event.target.value;

        const tableBody = container.querySelector("#lts-table-body");

        if (tableBody) {
            tableBody.innerHTML = renderSpecimenTable();
        }

    };

}


// ========================================
// EXPORTED RENDER FUNCTION
// ========================================

export function renderSpecimens() {

    const container = document.getElementById("page-content");

    if (!container) {

        console.error("LabTrack: Page content container not found.");

        return;

    }

    container.innerHTML = renderPageContent();

    bindSpecimenEvents(container);

}



