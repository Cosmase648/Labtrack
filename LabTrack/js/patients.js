// ========================================
// LABTRACK - PATIENT MANAGEMENT MODULE
// ========================================

import {
    getPatients,
    savePatients,
    generatePatientId
} from "./data.js";


// ========================================
// MODULE STATE
// ========================================

const patientState = {
    mode: "list",
    selectedId: null,
    search: ""
};


// ========================================
// HELPER FUNCTIONS
// ========================================

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


function calculateAge(dateOfBirth) {
    if (!dateOfBirth) return "";

    const birthDate = new Date(`${dateOfBirth}T00:00:00`);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
        today.getMonth() - birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (
            monthDifference === 0 &&
            today.getDate() < birthDate.getDate()
        )
    ) {
        age--;
    }

    return age;
}


function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function getPatientName(patient) {
    return patient.fullName ||
        `${patient.firstName || ""} ${patient.lastName || ""}`.trim();
}


function getSelectedPatient() {
    return getPatients().find(
        patient => patient.id === patientState.selectedId
    );
}


// ========================================
// NOTIFICATION SYSTEM
// ========================================

function showNotification(message, type = "success") {

    let notification = document.getElementById("ltp-notification");

    if (!notification) {

        notification = document.createElement("div");
        notification.id = "ltp-notification";

        document.body.appendChild(notification);
    }

    notification.className = `ltp-notification ltp-${type}`;
    notification.textContent = message;

    notification.classList.add("ltp-notification-visible");

    clearTimeout(notification.timer);

    notification.timer = setTimeout(() => {
        notification.classList.remove("ltp-notification-visible");
    }, 3000);
}


// ========================================
// PATIENT LIST
// ========================================

function renderPatientList() {

    const content = document.getElementById("page-content");

    const allPatients = getPatients();

    const search = patientState.search.trim().toLowerCase();

    const filteredPatients = allPatients.filter(patient => {

        const searchableText = [
            patient.id,
            getPatientName(patient),
            patient.phone,
            patient.email
        ].join(" ").toLowerCase();

        return searchableText.includes(search);
    });


    content.innerHTML = `
        <div class="ltp-page">

            <!-- TOOLBAR -->

            <div class="ltp-toolbar">

                <div class="ltp-toolbar-copy">
                    <h2>Patient Records</h2>
                    <p>Register, view and manage patient information.</p>
                </div>

                <button
                    type="button"
                    class="ltp-primary-btn"
                    data-action="add"
                >
                    + Register New Patient
                </button>

            </div>


            <!-- SUMMARY CARDS -->

            <div class="ltp-summary-grid">

                <div class="ltp-summary-card">
                    <span>Total Registered Patients</span>
                    <strong>${allPatients.length}</strong>
                </div>

                <div class="ltp-summary-card">
                    <span>Male Patients</span>
                    <strong>
                        ${allPatients.filter(p => p.sex === "Male").length}
                    </strong>
                </div>

                <div class="ltp-summary-card">
                    <span>Female Patients</span>
                    <strong>
                        ${allPatients.filter(p => p.sex === "Female").length}
                    </strong>
                </div>

            </div>


            <!-- PATIENT RECORDS TABLE -->

            <div class="ltp-panel">

                <div class="ltp-panel-header">

                    <h3>Registered Patients</h3>

                    <input
                        type="search"
                        class="ltp-search"
                        id="ltp-patient-search"
                        placeholder="Search by name, patient ID or phone..."
                        value="${escapeHTML(patientState.search)}"
                    >

                </div>


                ${
                    filteredPatients.length > 0

                    ? `

                        <div class="ltp-table-wrap">

                            <table class="ltp-table">

                                <thead>
                                    <tr>
                                        <th>Patient ID</th>
                                        <th>Patient Name</th>
                                        <th>Sex / Age</th>
                                        <th>Phone Number</th>
                                        <th>Date Registered</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>


                                <tbody>

                                    ${filteredPatients.map(patient => `

                                        <tr>

                                            <td>
                                                <span class="ltp-patient-id">
                                                    ${escapeHTML(patient.id)}
                                                </span>
                                            </td>


                                            <td>

                                                <span class="ltp-patient-name">
                                                    ${escapeHTML(getPatientName(patient))}
                                                </span>

                                                <span class="ltp-patient-sub">
                                                    ${escapeHTML(patient.email || "No email provided")}
                                                </span>

                                            </td>


                                            <td>
                                                ${escapeHTML(patient.sex || "-")}
                                                /
                                                ${escapeHTML(patient.age ?? "-")} yrs
                                            </td>


                                            <td>
                                                ${escapeHTML(patient.phone || "-")}
                                            </td>


                                            <td>
                                                ${formatDate(patient.registeredAt)}
                                            </td>


                                            <td>

                                                <div class="ltp-row-actions">

                                                    <button
                                                        type="button"
                                                        class="ltp-action-btn"
                                                        data-action="view"
                                                        data-id="${escapeHTML(patient.id)}"
                                                    >
                                                        View
                                                    </button>


                                                    <button
                                                        type="button"
                                                        class="ltp-action-btn"
                                                        data-action="edit"
                                                        data-id="${escapeHTML(patient.id)}"
                                                    >
                                                        Edit
                                                    </button>


                                                    <button
                                                        type="button"
                                                        class="ltp-action-btn ltp-action-delete"
                                                        data-action="delete"
                                                        data-id="${escapeHTML(patient.id)}"
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    `).join("")}

                                </tbody>

                            </table>

                        </div>

                    `

                    : `

                        <div class="ltp-empty">

                            <div class="ltp-empty-icon">♙</div>

                            <h3>
                                ${
                                    search
                                        ? "No matching patients found"
                                        : "No patient records yet"
                                }
                            </h3>

                            <p>
                                ${
                                    search
                                        ? "Try another name, patient ID or phone number."
                                        : "Register your first patient to get started."
                                }
                            </p>

                        </div>

                    `
                }

            </div>

        </div>
    `;
}


// ========================================
// PATIENT REGISTRATION / EDIT FORM
// ========================================

function renderPatientForm() {

    const content = document.getElementById("page-content");

    const isEditing = patientState.mode === "edit";

    const patient = isEditing ? getSelectedPatient() : null;


    if (isEditing && !patient) {

        patientState.mode = "list";

        renderPatientList();

        return;
    }


    const today = new Date().toISOString().slice(0, 10);


    content.innerHTML = `

        <div class="ltp-page">


            <!-- FORM TOOLBAR -->

            <div class="ltp-toolbar">

                <div class="ltp-toolbar-copy">

                    <h2>
                        ${isEditing ? "Edit Patient Record" : "Register New Patient"}
                    </h2>

                    <p>
                        ${
                            isEditing
                                ? "Update the patient's registration information."
                                : "Enter the patient's details to create a new record."
                        }
                    </p>

                </div>


                <button
                    type="button"
                    class="ltp-secondary-btn"
                    data-action="back"
                >
                    ← Back to Patients
                </button>

            </div>


            <!-- REGISTRATION FORM -->

            <div class="ltp-panel ltp-form-panel">


                <div class="ltp-form-heading">

                    <h2>Patient Information</h2>

                    <p>
                        Fields marked with
                        <span class="ltp-required">*</span>
                        are required.
                    </p>

                </div>


                <form id="ltp-patient-form" novalidate>


                    <div class="ltp-form-grid">


                        <!-- FIRST NAME -->

                        <div class="ltp-field">

                            <label for="ltp-first-name">
                                First Name <span>*</span>
                            </label>

                            <input
                                id="ltp-first-name"
                                class="ltp-form-control"
                                type="text"
                                name="firstName"
                                placeholder="Enter first name"
                                value="${escapeHTML(patient?.firstName || "")}"
                                maxlength="60"
                                required
                            >

                        </div>


                        <!-- LAST NAME -->

                        <div class="ltp-field">

                            <label for="ltp-last-name">
                                Last Name <span>*</span>
                            </label>

                            <input
                                id="ltp-last-name"
                                class="ltp-form-control"
                                type="text"
                                name="lastName"
                                placeholder="Enter last name"
                                value="${escapeHTML(patient?.lastName || "")}"
                                maxlength="60"
                                required
                            >

                        </div>


                        <!-- SEX -->

                        <div class="ltp-field">

                            <label for="ltp-sex">
                                Sex <span>*</span>
                            </label>

                            <select
                                id="ltp-sex"
                                class="ltp-form-control"
                                name="sex"
                                required
                            >

                                <option value="">Select sex</option>

                                <option
                                    value="Male"
                                    ${patient?.sex === "Male" ? "selected" : ""}
                                >
                                    Male
                                </option>

                                <option
                                    value="Female"
                                    ${patient?.sex === "Female" ? "selected" : ""}
                                >
                                    Female
                                </option>

                                <option
                                    value="Other"
                                    ${patient?.sex === "Other" ? "selected" : ""}
                                >
                                    Other
                                </option>

                            </select>

                        </div>


                        <!-- DATE OF BIRTH -->

                        <div class="ltp-field">

                            <label for="ltp-dob">
                                Date of Birth <span>*</span>
                            </label>

                            <input
                                id="ltp-dob"
                                class="ltp-form-control"
                                type="date"
                                name="dob"
                                max="${today}"
                                value="${escapeHTML(patient?.dob || "")}"
                                required
                            >

                            <span class="ltp-form-note">
                                Patient age will be calculated automatically.
                            </span>

                        </div>


                        <!-- PHONE NUMBER -->

                        <div class="ltp-field">

                            <label for="ltp-phone">
                                Phone Number <span>*</span>
                            </label>

                            <input
                                id="ltp-phone"
                                class="ltp-form-control"
                                type="tel"
                                name="phone"
                                placeholder="e.g. 0712345678"
                                value="${escapeHTML(patient?.phone || "")}"
                                maxlength="20"
                                required
                            >

                        </div>


                        <!-- EMAIL -->

                        <div class="ltp-field">

                            <label for="ltp-email">
                                Email Address
                            </label>

                            <input
                                id="ltp-email"
                                class="ltp-form-control"
                                type="email"
                                name="email"
                                placeholder="example@email.com"
                                value="${escapeHTML(patient?.email || "")}"
                                maxlength="100"
                            >

                        </div>


                        <!-- RESIDENCE -->

                        <div class="ltp-field ltp-field-full">

                            <label for="ltp-residence">
                                Residence / Address
                            </label>

                            <input
                                id="ltp-residence"
                                class="ltp-form-control"
                                type="text"
                                name="residence"
                                placeholder="Enter patient's residence"
                                value="${escapeHTML(patient?.residence || "")}"
                                maxlength="150"
                            >

                        </div>


                        <!-- NEXT OF KIN -->

                        <div class="ltp-field ltp-field-full">

                            <label for="ltp-next-of-kin">
                                Next of Kin
                            </label>

                            <input
                                id="ltp-next-of-kin"
                                class="ltp-form-control"
                                type="text"
                                name="nextOfKin"
                                placeholder="Enter next of kin name and contact"
                                value="${escapeHTML(patient?.nextOfKin || "")}"
                                maxlength="150"
                            >

                        </div>


                    </div>


                    <!-- FORM ACTIONS -->

                    <div class="ltp-form-actions">

                        <button
                            type="button"
                            class="ltp-secondary-btn"
                            data-action="back"
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            class="ltp-primary-btn"
                        >
                            ${isEditing ? "Save Changes" : "Register Patient"}
                        </button>

                    </div>


                </form>

            </div>

        </div>

    `;
}


// ========================================
// PATIENT DETAILS
// ========================================

function renderPatientDetails() {

    const content = document.getElementById("page-content");

    const patient = getSelectedPatient();


    if (!patient) {

        patientState.mode = "list";

        renderPatientList();

        return;
    }


    const details = [

        ["Patient ID", patient.id, "ltp-detail-id"],

        ["Full Name", getPatientName(patient)],

        ["Sex", patient.sex],

        ["Age", `${patient.age ?? "-"} years`],

        ["Date of Birth", formatDate(patient.dob)],

        ["Phone Number", patient.phone],

        ["Email Address", patient.email],

        ["Residence / Address", patient.residence],

        ["Next of Kin", patient.nextOfKin],

        ["Date Registered", formatDate(patient.registeredAt)],

        ["Last Updated", formatDate(patient.updatedAt)]

    ];


    content.innerHTML = `

        <div class="ltp-page">


            <!-- DETAILS TOOLBAR -->

            <div class="ltp-toolbar">

                <div class="ltp-toolbar-copy">

                    <h2>Patient Details</h2>

                    <p>
                        Complete registration information for this patient.
                    </p>

                </div>


                <button
                    type="button"
                    class="ltp-secondary-btn"
                    data-action="back"
                >
                    ← Back to Patients
                </button>

            </div>


            <!-- PATIENT INFORMATION -->

            <div class="ltp-panel">


                <div class="ltp-panel-header">

                    <h3>Patient Information</h3>

                    <span class="ltp-patient-id">
                        ${escapeHTML(patient.id)}
                    </span>

                </div>


                <div class="ltp-details-grid">

                    ${details.map(([label, value, extraClass = ""]) => `

                        <div class="ltp-detail-item">

                            <span>${escapeHTML(label)}</span>

                            <strong class="${extraClass}">
                                ${escapeHTML(value || "Not provided")}
                            </strong>

                        </div>

                    `).join("")}

                </div>


                <!-- DETAILS ACTIONS -->

                <div class="ltp-details-actions">

                    <button
                        type="button"
                        class="ltp-primary-btn"
                        data-action="edit"
                        data-id="${escapeHTML(patient.id)}"
                    >
                        Edit Patient
                    </button>


                    <button
                        type="button"
                        class="ltp-secondary-btn"
                        data-action="delete"
                        data-id="${escapeHTML(patient.id)}"
                    >
                        Delete Patient
                    </button>

                </div>


            </div>

        </div>

    `;
}


// ========================================
// FORM SUBMISSION
// ========================================

function handlePatientSubmit(event) {

    if (event.target.id !== "ltp-patient-form") return;

    event.preventDefault();


    const form = event.target;

    const formData = new FormData(form);


    const firstName = String(formData.get("firstName") || "").trim();

    const lastName = String(formData.get("lastName") || "").trim();

    const sex = String(formData.get("sex") || "").trim();

    const dob = String(formData.get("dob") || "").trim();

    const phone = String(formData.get("phone") || "").trim();

    const email = String(formData.get("email") || "").trim();

    const residence = String(formData.get("residence") || "").trim();

    const nextOfKin = String(formData.get("nextOfKin") || "").trim();


    // REQUIRED FIELD VALIDATION

    if (!firstName || !lastName || !sex || !dob || !phone) {

        showNotification(
            "Please complete all required fields.",
            "error"
        );

        return;
    }


    // DATE OF BIRTH VALIDATION

    const birthDate = new Date(`${dob}T00:00:00`);

    const today = new Date();

    today.setHours(23, 59, 59, 999);


    if (
        Number.isNaN(birthDate.getTime()) ||
        birthDate > today
    ) {

        showNotification(
            "Please enter a valid date of birth.",
            "error"
        );

        return;
    }


    // PHONE VALIDATION

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {

        showNotification(
            "Please enter a valid phone number.",
            "error"
        );

        return;
    }


    // EMAIL VALIDATION

    if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

        showNotification(
            "Please enter a valid email address.",
            "error"
        );

        return;
    }


    const patients = getPatients();

    const now = new Date().toISOString();

    const fullName = `${firstName} ${lastName}`.trim();

    const age = calculateAge(dob);


    // UPDATE EXISTING PATIENT

    if (patientState.mode === "edit") {

        const patientIndex = patients.findIndex(
            patient => patient.id === patientState.selectedId
        );


        if (patientIndex === -1) {

            showNotification(
                "Patient record could not be found.",
                "error"
            );

            return;
        }


        const existingPatient = patients[patientIndex];


        patients[patientIndex] = {

            ...existingPatient,

            firstName,
            lastName,
            fullName,
            sex,
            dob,
            age,
            phone,
            email,
            residence,
            nextOfKin,

            updatedAt: now

        };


        if (!savePatients(patients)) {

            showNotification(
                "Unable to save changes. Check browser storage.",
                "error"
            );

            return;
        }


        patientState.mode = "list";

        patientState.selectedId = null;


        renderPatientList();

        showNotification("Patient record updated successfully.");

        return;
    }


    // CREATE NEW PATIENT

    const newPatient = {

        id: generatePatientId(),

        firstName,
        lastName,
        fullName,
        sex,
        dob,
        age,
        phone,
        email,
        residence,
        nextOfKin,

        registeredAt: now,

        updatedAt: now

    };


    patients.unshift(newPatient);


    if (!savePatients(patients)) {

        showNotification(
            "Unable to save patient. Check browser storage.",
            "error"
        );

        return;
    }


    patientState.mode = "list";

    patientState.selectedId = null;

    patientState.search = "";


    renderPatientList();

    showNotification(
        `Patient registered successfully. ID: ${newPatient.id}`
    );

}


// ========================================
// PATIENT ACTIONS
// ========================================

function handlePatientAction(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;


    const action = button.dataset.action;

    const patientId = button.dataset.id;


    // ADD PATIENT

    if (action === "add") {

        patientState.mode = "add";

        patientState.selectedId = null;

        renderPatientForm();

        return;
    }


    // BACK TO PATIENT LIST

    if (action === "back") {

        patientState.mode = "list";

        patientState.selectedId = null;

        renderPatientList();

        return;
    }


    // VIEW PATIENT

    if (action === "view") {

        patientState.mode = "details";

        patientState.selectedId = patientId;

        renderPatientDetails();

        return;
    }


    // EDIT PATIENT

    if (action === "edit") {

        patientState.mode = "edit";

        patientState.selectedId = patientId;

        renderPatientForm();

        return;
    }


    // DELETE PATIENT

    if (action === "delete") {

        const patient = getPatients().find(
            item => item.id === patientId
        );


        if (!patient) {

            showNotification(
                "Patient record could not be found.",
                "error"
            );

            return;
        }


        const confirmed = window.confirm(

            `Are you sure you want to delete the patient record for
            ${getPatientName(patient)} (${patient.id})?
            This action cannot be undone.`

        );


        if (!confirmed) return;


        const updatedPatients = getPatients().filter(
            item => item.id !== patientId
        );


        if (!savePatients(updatedPatients)) {

            showNotification(
                "Unable to delete patient record.",
                "error"
            );

            return;
        }


        patientState.mode = "list";

        patientState.selectedId = null;


        renderPatientList();

        showNotification("Patient record deleted successfully.");

    }

}


// ========================================
// PATIENT SEARCH
// ========================================

function handlePatientSearch(event) {

    if (event.target.id !== "ltp-patient-search") return;


    const cursorPosition = event.target.selectionStart;

    patientState.search = event.target.value;


    renderPatientList();


    const searchInput = document.getElementById("ltp-patient-search");

    if (!searchInput) return;


    searchInput.focus();


    if (typeof cursorPosition === "number") {

        searchInput.setSelectionRange(
            cursorPosition,
            cursorPosition
        );

    }

}


// ========================================
// MODULE INITIALIZATION
// ========================================

export function renderPatients() {

    const content = document.getElementById("page-content");


    if (!content) {

        console.error(
            "LabTrack: Patient page container not found."
        );

        return;
    }


    // DELEGATED EVENT LISTENERS

    content.onclick = handlePatientAction;

    content.onsubmit = handlePatientSubmit;

    content.oninput = handlePatientSearch;


    // RENDER CURRENT PAGE

    if (
        patientState.mode === "add" ||
        patientState.mode === "edit"
    ) {

        renderPatientForm();

    } else if (patientState.mode === "details") {

        renderPatientDetails();

    } else {

        renderPatientList();

    }

}