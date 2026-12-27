
import {
    getData, escapeHTML, emptyRow, formatNumber
} from "./storage.js";

import { calculateStudentResult } from "./results.js";

export function renderReports(container) {

    const students = getData("uems_students");
    const subjects = getData("uems_subjects");

    container.innerHTML = `
        <div class="form-card">
            <h2>Academic Reports</h2>

            <div class="form-group">
                <label>Select Report</label>
                <select id="reportType">
                    <option value="semester">Semester Summary</option>
                    <option value="failed">Failed Students</option>
                    <option value="subject">Subject-wise Performance</option>
                </select>
            </div>

            <div class="form-group" style="margin-top:15px">
                <label>Semester</label>
                <select id="reportSemester">
                    <option value="">All Semesters</option>
                    ${[1,2,3,4,5,6,7,8].map(n =>
                        `<option value="${n}">${n}</option>`
                    ).join("")}
                </select>
            </div>

            <div class="form-actions">
                <button class="btn" id="generateReport">
                    Generate Report
                </button>
                <button class="btn btn-secondary" id="printReport">
                    Print Report
                </button>
            </div>
        </div>

        <div id="reportOutput"></div>
    `;

    const output = container.querySelector("#reportOutput");

    function generate() {

        const type = container.querySelector("#reportType").value;
        const semester = container.querySelector("#reportSemester").value;

        const selectedStudents = students.filter(s =>
            !semester || s.semester === semester
        );

        if (type === "semester") {

            const results = selectedStudents.map(s =>
                calculateStudentResult(s.usn)
            ).filter(Boolean);

            const passed = results.filter(r => r.result === "PASS").length;
            const failed = results.filter(r => r.result === "FAIL").length;
            const pending = results.filter(r => r.result === "PENDING").length;

            output.innerHTML = `
                <div class="table-card">
                    <h2>Semester Summary</h2>

                    <div class="dashboard-cards">
                        <div class="stat-card">
                            <p>Total Students</p>
                            <h2>${results.length}</h2>
                        </div>
                        <div class="stat-card">
                            <p>Passed</p>
                            <h2>${passed}</h2>
                        </div>
                        <div class="stat-card">
                            <p>Failed</p>
                            <h2>${failed}</h2>
                        </div>
                        <div class="stat-card">
                            <p>Pending</p>
                            <h2>${pending}</h2>
                        </div>
                    </div>

                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>USN</th>
                                    <th>Name</th>
                                    <th>Semester</th>
                                    <th>Total</th>
                                    <th>Percentage</th>
                                    <th>Result</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${results.length ? results.map(r => `
                                    <tr>
                                        <td>${escapeHTML(r.student.usn)}</td>
                                        <td>${escapeHTML(r.student.name)}</td>
                                        <td>${escapeHTML(r.student.semester)}</td>
                                        <td>${formatNumber(r.total)} / ${formatNumber(r.maximum)}</td>
                                        <td>${r.completed ? formatNumber(r.percentage) + "%" : "-"}</td>
                                        <td>${r.result}</td>
                                    </tr>
                                `).join("") : emptyRow(6)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        if (type === "failed") {

            const failed = selectedStudents.map(s =>
                calculateStudentResult(s.usn)
            ).filter(r => r && r.result === "FAIL");

            output.innerHTML = `
                <div class="table-card">
                    <h2>Failed Students Report</h2>

                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>USN</th>
                                    <th>Name</th>
                                    <th>Department</th>
                                    <th>Semester</th>
                                    <th>Failed Subjects</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${failed.length ? failed.map(r => `
                                    <tr>
                                        <td>${escapeHTML(r.student.usn)}</td>
                                        <td>${escapeHTML(r.student.name)}</td>
                                        <td>${escapeHTML(r.student.department)}</td>
                                        <td>${escapeHTML(r.student.semester)}</td>
                                        <td>
                                            ${r.records.filter(x => x.status === "FAIL")
                                                .map(x => escapeHTML(x.subject.code)).join(", ")}
                                        </td>
                                    </tr>
                                `).join("") : emptyRow(5, "No failed students found.")}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }

        if (type === "subject") {

            const allocations = getData("uems_allocations");
            const marks = getData("uems_marks");

            const selectedSubjects = subjects.filter(s =>
                !semester || s.semester === semester
            );

            output.innerHTML = `
                <div class="table-card">
                    <h2>Subject-wise Performance</h2>

                    <div class="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Subject Code</th>
                                    <th>Subject Name</th>
                                    <th>Semester</th>
                                    <th>Allocated</th>
                                    <th>Marks Entered</th>
                                    <th>Passed</th>
                                    <th>Failed</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${selectedSubjects.length ? selectedSubjects.map(s => {
                                    const allocated = allocations.filter(a =>
                                        a.subjectCode === s.code
                                    );

                                    const entered = allocated.map(a =>
                                        marks.find(m =>
                                            m.usn === a.usn &&
                                            m.subjectCode === s.code
                                        )
                                    ).filter(Boolean);

                                    const passed = entered.filter(m =>
                                        Number(m.internal) + Number(m.university) >= s.passMarks
                                    ).length;

                                    return `
                                        <tr>
                                            <td>${escapeHTML(s.code)}</td>
                                            <td>${escapeHTML(s.name)}</td>
                                            <td>${escapeHTML(s.semester)}</td>
                                            <td>${allocated.length}</td>
                                            <td>${entered.length}</td>
                                            <td>${passed}</td>
                                            <td>${entered.length - passed}</td>
                                        </tr>
                                    `;
                                }).join("") : emptyRow(7)}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
        }
    }

    container.querySelector("#generateReport").addEventListener("click", generate);

    container.querySelector("#printReport").addEventListener("click", () => {
        if (!output.innerHTML.trim()) {
            generate();
        }
        window.print();
    });

    generate();
}
