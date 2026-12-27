
import { renderDashboard } from "./dashboard.js";
import { renderStudents } from "./students.js";
import { renderSubjects } from "./subjects.js";
import { renderAllocation } from "./allocation.js";
import { renderMarks } from "./marks.js";
import { renderResults } from "./results.js";
import { renderReports } from "./reports.js";

import { initializeSampleData } from "./storage.js";

// Initialize sample data before loading the dashboard
initializeSampleData();

const content = document.getElementById("appContent");
const pageTitle = document.getElementById("pageTitle");

const modules = {
    dashboard: {
        title: "Dashboard",
        render: renderDashboard
    },

    students: {
        title: "Student Management",
        render: renderStudents
    },

    subjects: {
        title: "Subject Management",
        render: renderSubjects
    },

    allocation: {
        title: "Subject Allocation",
        render: renderAllocation
    },

    marks: {
        title: "Marks Entry",
        render: renderMarks
    },

    results: {
        title: "Student Results",
        render: renderResults
    },

    reports: {
        title: "Academic Reports",
        render: renderReports
    }
};

function openPage(page) {

    const selected = modules[page];

    if (!selected) return;

    pageTitle.textContent = selected.title;

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === page
        );
    });

    selected.render(content);
}

document.getElementById("navigation").addEventListener("click", event => {

    const button = event.target.closest(".nav-link");

    if (!button) return;

    openPage(button.dataset.page);
});

openPage("dashboard");
