
import { getData, escapeHTML } from "./storage.js";

export function renderDashboard(container) {

    const students = getData("uems_students");
    const subjects = getData("uems_subjects");
    const allocations = getData("uems_allocations");
    const marks = getData("uems_marks");

    const completed = students.filter(student => {

        const allocated = allocations.filter(a =>
            a.usn === student.usn
        );

        return allocated.length > 0 &&
            allocated.every(a => marks.some(m =>
                m.usn === a.usn &&
                m.subjectCode === a.subjectCode
            ));
    });

    let passed = 0;
    let failed = 0;

    completed.forEach(student => {

        const allocated = allocations.filter(a =>
            a.usn === student.usn
        );

        const hasFailed = allocated.some(a => {

            const mark = marks.find(m =>
                m.usn === a.usn &&
                m.subjectCode === a.subjectCode
            );

            const subject = subjects.find(s =>
                s.code === a.subjectCode
            );

            return !mark || !subject ||
                Number(mark.internal) + Number(mark.university)
                < subject.passMarks;
        });

        if (hasFailed) failed++;
        else passed++;
    });

    const recentStudents = [...students].slice(-5).reverse();

    container.innerHTML = `

        <div class="dashboard-cards">

            <div class="stat-card">
                <div class="stat-icon">♙</div>
                <p>Total Students</p>
                <h2>${students.length}</h2>
            </div>

            <div class="stat-card">
                <div class="stat-icon">▤</div>
                <p>Total Subjects</p>
                <h2>${subjects.length}</h2>
            </div>

            <div class="stat-card">
                <div class="stat-icon">✓</div>
                <p>Passed Students</p>
                <h2>${passed}</h2>
            </div>

            <div class="stat-card">
                <div class="stat-icon">✕</div>
                <p>Failed Students</p>
                <h2>${failed}</h2>
            </div>

        </div>

        <div class="welcome-card">
            <h2>Welcome to UEMS</h2>

            <p>
                Manage student registrations, subject allocations,
                examination marks, academic results and performance
                reports through the University Examination Portal.
            </p>
        </div>

        <div class="table-card">

            <div class="table-toolbar">
                <h2>Recently Registered Students</h2>
                <span class="muted">Latest 5 records</span>
            </div>

            <div class="table-wrapper">

                <table>
                    <thead>
                        <tr>
                            <th>USN</th>
                            <th>Student Name</th>
                            <th>Department</th>
                            <th>Semester</th>
                            <th>Email</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${recentStudents.length ? recentStudents.map(s => `
                            <tr>
                                <td>${escapeHTML(s.usn)}</td>
                                <td>${escapeHTML(s.name)}</td>
                                <td>${escapeHTML(s.department)}</td>
                                <td>${escapeHTML(s.semester)}</td>
                                <td>${escapeHTML(s.email)}</td>
                            </tr>
                        `).join("") : `
                            <tr>
                                <td colspan="5" class="empty-state">
                                    No students registered yet.
                                </td>
                            </tr>
                        `}

                    </tbody>
                </table>

            </div>

        </div>
    `;
}
