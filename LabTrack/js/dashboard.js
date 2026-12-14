
// ============================================
// LABTRACK — PREMIUM DASHBOARD MODULE
// ============================================

import { labData } from "./data.js";

export function renderDashboard() {
    const content = document.getElementById("page-content");

    if (!content) {
        console.error("LabTrack: Dashboard container not found.");
        return;
    }

    const stats = labData.statistics;
    const specimens = labData.specimens || [];
    const requests = labData.requests || [];
    const departments = labData.departments || [];

    const currentDate = new Date().toLocaleDateString("en-KE", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const escapeHTML = value => String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]
    );

    const statusClass = status =>
        String(status || "registered")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

    // STATISTICS

    const statCards = [
        {
            label: "Total Patients",
            value: stats.patients,
            detail: "Registered patient records",
            icon: "♙",
            color: "blue",
            trend: "PATIENTS"
        },
        {
            label: "Active Specimens",
            value: stats.specimens,
            detail: "Specimens in today's workflow",
            icon: "⚗",
            color: "teal",
            trend: "IN PROGRESS"
        },
        {
            label: "Completed Tests",
            value: stats.completed,
            detail: "Successfully processed tests",
            icon: "✓",
            color: "purple",
            trend: "COMPLETED"
        },
        {
            label: "Pending Tests",
            value: stats.pending,
            detail: "Awaiting laboratory completion",
            icon: "◷",
            color: "orange",
            trend: "PENDING"
        }
    ];

    const statisticsHTML = statCards.map((card, index) => `
        <article class="stat-card stat-${card.color}">
            <div class="stat-card-top">
                <div class="stat-icon">${card.icon}</div>
                <span class="stat-trend">${card.trend}</span>
            </div>

            <div class="stat-card-body">
                <p class="stat-label">${card.label}</p>
                <h3 class="stat-value">${escapeHTML(card.value)}</h3>
                <p class="stat-description">${card.detail}</p>
            </div>

            <div class="stat-card-decoration"></div>
        </article>
    `).join("");

    // SPECIMEN TABLE

    const specimensHTML = specimens.slice(0, 6).map(specimen => `
        <tr>
            <td>
                <span class="table-id">${escapeHTML(specimen.id)}</span>
            </td>
            <td>
                <div class="table-primary">
                    ${escapeHTML(specimen.patient)}
                </div>
            </td>
            <td>
                <span class="table-test">${escapeHTML(specimen.test)}</span>
            </td>
            <td>
                <span class="table-secondary">
                    ${escapeHTML(specimen.department)}
                </span>
            </td>
            <td>
                <span class="status-badge status-${statusClass(specimen.status)}">
                    <span class="status-dot"></span>
                    ${escapeHTML(specimen.status)}
                </span>
            </td>
        </tr>
    `).join("");

    // DEPARTMENT WORKLOAD

    const departmentColors = [
        "workload-blue",
        "workload-teal",
        "workload-purple",
        "workload-orange",
        "workload-pink"
    ];

    const departmentsHTML = departments.map((department, index) => `
        <div class="department-item">
            <div class="department-info">
                <div class="department-name">
                    <span class="department-indicator ${departmentColors[index % departmentColors.length]}"></span>
                    <strong>${escapeHTML(department.name)}</strong>
                </div>
                <span>${escapeHTML(department.tests)} tests</span>
            </div>

            <div class="progress-track">
                <div
                    class="progress-fill ${departmentColors[index % departmentColors.length]}"
                    style="width:${Math.min(100, Math.max(0, Number(department.workload) || 0))}%"
                ></div>
            </div>
        </div>
    `).join("");

    // RECENT TEST REQUESTS

    const requestsHTML = requests.slice(0, 5).map(request => `
        <div class="request-item">
            <div class="request-icon">
                <span>▤</span>
            </div>

            <div class="request-details">
                <strong>${escapeHTML(request.test)}</strong>
                <span>
                    ${escapeHTML(request.patient)}
                    <span class="request-separator">·</span>
                    ${escapeHTML(request.id)}
                </span>
            </div>

            <span class="status-badge status-${statusClass(request.status)}">
                ${escapeHTML(request.status)}
            </span>
        </div>
    `).join("");

    // SPECIMEN WORKFLOW

    const workflowStatuses = [
        {
            label: "Registered",
            color: "workflow-purple",
            status: "Registered"
        },
        {
            label: "Received",
            color: "workflow-blue",
            status: "Received"
        },
        {
            label: "Processing",
            color: "workflow-orange",
            status: "Processing"
        },
        {
            label: "Completed",
            color: "workflow-green",
            status: "Completed"
        },
        {
            label: "Rejected",
            color: "workflow-red",
            status: "Rejected"
        }
    ];

    const workflowHTML = workflowStatuses.map(item => {
        const count = specimens.filter(
            specimen => specimen.status === item.status
        ).length;

        const percentage = specimens.length
            ? (count / specimens.length) * 100
            : 0;

        return `
            <div class="workflow-item">
                <div class="workflow-heading">
                    <div class="workflow-label">
                        <span class="workflow-dot ${item.color}"></span>
                        <strong>${item.label}</strong>
                    </div>
                    <span class="workflow-count">${count}</span>
                </div>

                <div class="workflow-track">
                    <div
                        class="workflow-fill ${item.color}"
                        style="width:${percentage}%"
                    ></div>
                </div>
            </div>
        `;
    }).join("");

    // EMPTY STATES

    const specimenContent = specimensHTML || `
        <tr>
            <td colspan="5" class="empty-state">
                No specimen records available.
            </td>
        </tr>
    `;

    const requestContent = requestsHTML || `
        <div class="empty-state">
            No test requests available.
        </div>
    `;

    const departmentContent = departmentsHTML || `
        <div class="empty-state">
            No departments available.
        </div>
    `;

    // RENDER DASHBOARD

    content.innerHTML = `
        <div class="dashboard">

            <!-- WELCOME SECTION -->

            <section class="dashboard-welcome">
                <div class="welcome-copy">
                    <div class="welcome-eyebrow">
                        <span class="welcome-eyebrow-dot"></span>
                        LABORATORY MANAGEMENT SYSTEM
                    </div>

                    <h2>
                        Laboratory <span>Overview</span>
                    </h2>

                    <p>
                        Here's what's happening across your laboratory today.
                    </p>
                </div>

                <div class="welcome-date">
                    <div class="date-icon">▦</div>
                    <div>
                        <span>TODAY</span>
                        <strong>${currentDate}</strong>
                    </div>
                </div>
            </section>

            <!-- STATISTICS -->

            <section class="stats-grid">
                ${statisticsHTML}
            </section>

            <!-- MAIN DASHBOARD GRID -->

            <section class="dashboard-grid">

                <!-- SPECIMEN TABLE -->

                <div class="content-card specimen-card">
                    <div class="card-header">
                        <div class="card-heading">
                            <span class="card-eyebrow">LABORATORY ACTIVITY</span>
                            <h3>Recent Specimens</h3>
                            <p>Latest specimen activity in the laboratory</p>
                        </div>

                        <a href="#" class="view-link" data-page="specimens">
                            View all <span>↗</span>
                        </a>
                    </div>

                    <div class="table-container">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>SPECIMEN ID</th>
                                    <th>PATIENT</th>
                                    <th>TEST</th>
                                    <th>DEPARTMENT</th>
                                    <th>STATUS</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${specimenContent}
                            </tbody>
                        </table>
                    </div>

                    <div class="card-footer">
                        <span>
                            Showing ${Math.min(specimens.length, 6)}
                            of ${specimens.length} specimen records
                        </span>

                        <a href="#" data-page="specimens">
                            Manage specimens →
                        </a>
                    </div>
                </div>

                <!-- DEPARTMENT WORKLOAD -->

                <div class="content-card department-card">
                    <div class="card-header">
                        <div class="card-heading">
                            <span class="card-eyebrow">WORKLOAD MONITOR</span>
                            <h3>Department Overview</h3>
                            <p>Current laboratory workload</p>
                        </div>

                        <div class="card-header-icon">⌘</div>
                    </div>

                    <div class="department-list">
                        ${departmentContent}
                    </div>

                    <div class="department-footer">
                        <span>Department performance</span>
                        <span class="live-indicator">
                            <span></span> LIVE DATA
                        </span>
                    </div>
                </div>
            </section>

            <!-- LOWER DASHBOARD GRID -->

            <section class="lower-grid">

                <!-- RECENT REQUESTS -->

                <div class="content-card requests-card">
                    <div class="card-header">
                        <div class="card-heading">
                            <span class="card-eyebrow">INVESTIGATION QUEUE</span>
                            <h3>Recent Test Requests</h3>
                            <p>Latest laboratory investigations</p>
                        </div>

                        <a href="#" class="view-link" data-page="requests">
                            View all <span>↗</span>
                        </a>
                    </div>

                    <div class="request-list">
                        ${requestContent}
                    </div>
                </div>

                <!-- SPECIMEN WORKFLOW -->

                <div class="content-card workflow-card">
                    <div class="card-header">
                        <div class="card-heading">
                            <span class="card-eyebrow">PROCESS MONITOR</span>
                            <h3>Specimen Workflow</h3>
                            <p>Distribution of specimen statuses</p>
                        </div>

                        <div class="card-header-icon">◉</div>
                    </div>

                    <div class="workflow-list">
                        ${workflowHTML}
                    </div>

                    <div class="workflow-footer">
                        <span>Total specimens tracked</span>
                        <strong>${specimens.length}</strong>
                    </div>
                </div>

            </section>

            <footer class="dashboard-footer">
                <span>LabTrack Laboratory Management System</span>
                <span>Designed for precision. Built for better laboratory workflows.</span>
            </footer>

        </div>
    `;
}
