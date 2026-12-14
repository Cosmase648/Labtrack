
// ============================================
// LABTRACK — MAIN APPLICATION CONTROLLER
// ============================================

import { renderDashboard } from "./dashboard.js";
import { renderPatients } from "./patients.js";
import { renderSpecimens } from "./specimens.js";




const LabTrack = {
    currentPage: "dashboard",

    pageTitles: {
        dashboard: "Dashboard",
        patients: "Patients",
        specimens: "Specimens",
        requests: "Test Requests",
        results: "Results & Reporting",
        departments: "Departments",
        settings: "Settings"
    },

    pageDescriptions: {
        dashboard: "Your laboratory at a glance.",
        patients: "Manage patient registrations and records.",
        specimens: "Track and manage laboratory specimens.",
        requests: "Manage laboratory test requests.",
        results: "Review, verify and report laboratory results.",
        departments: "Manage laboratory departments and services.",
        settings: "Configure your laboratory workspace."
    },

    init() {
        this.renderLayout();
        this.bindEvents();
        this.navigate("dashboard");

        console.log("LabTrack initialized successfully.");
    },

    renderLayout() {
        const app = document.getElementById("app");

        if (!app) {
            console.error("LabTrack: #app container was not found.");
            return;
        }

        app.innerHTML = `
            <div class="app-container">

                <!-- SIDEBAR -->

                <aside class="sidebar" id="sidebar">

                    <div class="brand">
                        <div class="brand-icon">🧬</div>

                        <div class="brand-text">
                            <h2>𝑳𝒂𝒃𝑻𝒓𝒂𝒄𝒌</h2>
                            <span>LABORATORY SYSTEM</span>
                        </div>
                    </div>

                    <nav class="sidebar-nav">

                        <p class="nav-label">WORKSPACE</p>

                        <a href="#dashboard"
                           class="nav-link"
                           data-page="dashboard">
                            <span>▦</span>
                            <span class="nav-text">Dashboard</span>
                        </a>

                        <a href="#patients"
                           class="nav-link"
                           data-page="patients">
                            <span>♙</span>
                            <span class="nav-text">Patients</span>
                        </a>

                        <a href="#specimens"
                           class="nav-link"
                           data-page="specimens">
                            <span>⚗</span>
                            <span class="nav-text">Specimens</span>
                        </a>

                        <a href="#requests"
                           class="nav-link"
                           data-page="requests">
                            <span>▤</span>
                            <span class="nav-text">Test Requests</span>
                        </a>

                        <a href="#results"
                           class="nav-link"
                           data-page="results">
                            <span>▧</span>
                            <span class="nav-text">Results & Reporting</span>
                        </a>

                        <p class="nav-label management-label">MANAGEMENT</p>

                        <a href="#departments"
                           class="nav-link"
                           data-page="departments">
                            <span>⌘</span>
                            <span class="nav-text">Departments</span>
                        </a>

                        <a href="#settings"
                           class="nav-link"
                           data-page="settings">
                            <span>⚙</span>
                            <span class="nav-text">Settings</span>
                        </a>

                    </nav>

                    <div class="sidebar-bottom">

                        <div class="sidebar-status">
                            <span class="sidebar-status-dot"></span>
                            <div>
                                <strong>System operational</strong>
                                <span>Laboratory workspace</span>
                            </div>
                        </div>

                        <div class="sidebar-footer">
                            <strong>LabTrack v1.0</strong>
                            <span>powered by 𝑶𝒎𝒘𝒂𝒎𝒊</span>
                        </div>

                    </div>
                </aside>

                <!-- MOBILE SIDEBAR BACKDROP -->

                <div class="sidebar-backdrop" id="sidebar-backdrop"></div>

                <!-- MAIN WORKSPACE -->

                <main class="main-content">

                    <header class="topbar">

                        <div class="topbar-left">

                            <button
                                id="menu-toggle"
                                class="menu-toggle"
                                type="button"
                                aria-label="Toggle navigation menu"
                                aria-expanded="false"
                                aria-controls="sidebar"
                            >☰</button>

                            <div class="page-heading">
                                <h1 id="page-title">Dashboard</h1>
                                <p id="page-subtitle">
                                    Your laboratory at a glance.
                                </p>
                            </div>

                        </div>

                        <div class="topbar-right">

                            <div class="topbar-system-status">
                                <span></span>
                                System Online
                            </div>

                            <div class="user-profile">

                                <div class="user-avatar">AM</div>

                                <div class="user-details">
                                    <strong>Lab Administrator</strong>
                                    <span>System Admin</span>
                                </div>

                                <span class="profile-chevron">⌄</span>

                            </div>

                        </div>

                    </header>

                    <section
                        id="page-content"
                        class="page-content"
                    ></section>

                </main>

            </div>
        `;
    },

    navigate(page) {
        if (!this.pageTitles[page]) {
            console.warn(`LabTrack: Unknown page "${page}".`);
            return;
        }

        this.currentPage = page;

        // UPDATE NAVIGATION

        document.querySelectorAll(".nav-link").forEach(link => {
            const isActive = link.dataset.page === page;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        // UPDATE PAGE HEADING

        const title = document.getElementById("page-title");
        const subtitle = document.getElementById("page-subtitle");
        const content = document.getElementById("page-content");

        title.textContent = this.pageTitles[page];
        subtitle.textContent = this.pageDescriptions[page];

        // RENDER SELECTED PAGE

       if(page==="dashboard"){
        renderDashboard();
       }else if(page==="patients"){
        renderPatients();
       }else if (page==="specimens"){
        renderSpecimens();
       }
        else{
        content.innerHTML=`
        <div class="module-placeholder">
          <div class="placeholder-icon">✧</div>
          <span class="placeholder-eyebrow">LABTRACK WORKSPACE</span>

          <h2>${this.pageTitles[page]}</h2>
          <p>${this.pageDescriptions[page]}</p>

          <div class="placeholder-status"> <span></span> Module pending implementation </div>

        </div>
        
        `;
       }

        this.closeSidebar();
    },

    openSidebar() {
        const sidebar = document.getElementById("sidebar");
        const backdrop = document.getElementById("sidebar-backdrop");
        const menuToggle = document.getElementById("menu-toggle");

        sidebar.classList.add("open");
        backdrop.classList.add("visible");

        menuToggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("sidebar-open");
    },

    closeSidebar() {
        const sidebar = document.getElementById("sidebar");
        const backdrop = document.getElementById("sidebar-backdrop");
        const menuToggle = document.getElementById("menu-toggle");

        if (!sidebar || !backdrop || !menuToggle) return;

        sidebar.classList.remove("open");
        backdrop.classList.remove("visible");

        menuToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("sidebar-open");
    },

    bindEvents() {

        // NAVIGATION

        document.addEventListener("click", event => {
            const link = event.target.closest("[data-page]");

            if (link) {
                event.preventDefault();
                this.navigate(link.dataset.page);
            }
        });

        // MOBILE MENU

        document.getElementById("menu-toggle")
            .addEventListener("click", () => {
                const sidebar = document.getElementById("sidebar");

                if (sidebar.classList.contains("open")) {
                    this.closeSidebar();
                } else {
                    this.openSidebar();
                }
            });

        // BACKDROP CLICK

        document.getElementById("sidebar-backdrop")
            .addEventListener("click", () => {
                this.closeSidebar();
            });

        // ESCAPE KEY

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                this.closeSidebar();
            }
        });

        // RESET MOBILE MENU WHEN RESIZING TO DESKTOP

        window.addEventListener("resize", () => {
            if (window.innerWidth > 768) {
                this.closeSidebar();
            }
        });
    }
};

// INITIALIZE APPLICATION

document.addEventListener("DOMContentLoaded", () => {
    LabTrack.init();
});
