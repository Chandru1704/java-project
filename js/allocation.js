
import {
    getData, saveData, showToast, escapeHTML, emptyRow
} from "./storage.js";

export function renderAllocation(container) {

    let allocations = getData("uems_allocations");
    const students = getData("uems_students");
    const subjects = getData("uems_subjects");

    container.innerHTML = `
        <div class="form-card">
            <h2>Allocate Subjects</h2>

            <form id="allocationForm">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Select Student *</label>
                        <select id="allocationStudent" required>
                            <option value="">Select Student</option>
                            ${students.map(s => `
                                <option value="${escapeHTML(s.usn)}">
                                    ${escapeHTML(s.usn)} - ${escapeHTML(s.name)}
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Select Subject *</label>
                        <select id="allocationSubject" required>
                            <option value="">Select Subject</option>
                            ${subjects.map(s => `
                                <option value="${escapeHTML(s.code)}">
                                    ${escapeHTML(s.code)} - ${escapeHTML(s.name)}
                                    (Semester ${escapeHTML(s.semester)})
                                </option>
                            `).join("")}
                        </select>
                    </div>

                </div>

                <div class="form-actions">
                    <button class="btn" type="submit">Allocate Subject</button>
                </div>
            </form>

            <p class="muted">
                Students can be allocated subjects belonging to their semester.
            </p>
        </div>

        <div class="table-card">
            <div class="table-toolbar">
                <h2>Allocated Subjects</h2>
                <input class="search-box" id="allocationSearch"
                    placeholder="Search student or subject">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>USN</th>
                            <th>Student Name</th>
                            <th>Subject Code</th>
                            <th>Subject Name</th>
                            <th>Semester</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="allocationTable"></tbody>
                </table>
            </div>
        </div>
    `;

    const table = container.querySelector("#allocationTable");

    function display(list = allocations) {

        table.innerHTML = list.length ? list.map(a => {
            const student = students.find(s => s.usn === a.usn);
            const subject = subjects.find(s => s.code === a.subjectCode);

            if (!student || !subject) return "";

            return `
                <tr>
                    <td>${escapeHTML(student.usn)}</td>
                    <td>${escapeHTML(student.name)}</td>
                    <td>${escapeHTML(subject.code)}</td>
                    <td>${escapeHTML(subject.name)}</td>
                    <td>${escapeHTML(subject.semester)}</td>
                    <td>
                        <button class="btn btn-small btn-danger"
                            data-remove="${escapeHTML(a.usn)}|${escapeHTML(a.subjectCode)}">
                            Remove
                        </button>
                    </td>
                </tr>
            `;
        }).join("") : emptyRow(6);
    }

    container.querySelector("#allocationForm").addEventListener("submit", event => {
        event.preventDefault();

        const usn = container.querySelector("#allocationStudent").value;
        const subjectCode = container.querySelector("#allocationSubject").value;

        const student = students.find(s => s.usn === usn);
        const subject = subjects.find(s => s.code === subjectCode);

        if (!student || !subject) {
            showToast("Select a valid student and subject.");
            return;
        }

        if (Number(student.semester) !== Number(subject.semester)) {
            showToast("Subject semester does not match student semester.");
            return;
        }

        if (allocations.some(a =>
            a.usn === usn && a.subjectCode === subjectCode
        )) {
            showToast("This subject is already allocated.");
            return;
        }

        allocations.push({
            usn,
            subjectCode,
            semester: student.semester
        });

        saveData("uems_allocations", allocations);
        display();

        event.target.reset();
        showToast("Subject allocated successfully.");
    });

    table.addEventListener("click", event => {
        const value = event.target.dataset.remove;
        if (!value) return;

        const [usn, subjectCode] = value.split("|");

        if (!confirm("Remove this subject allocation?")) return;

        allocations = allocations.filter(a =>
            !(a.usn === usn && a.subjectCode === subjectCode)
        );

        let marks = getData("uems_marks");
        marks = marks.filter(m =>
            !(m.usn === usn && m.subjectCode === subjectCode)
        );

        saveData("uems_allocations", allocations);
        saveData("uems_marks", marks);

        display();
        showToast("Allocation removed.");
    });

    container.querySelector("#allocationSearch").addEventListener("input", event => {
        const q = event.target.value.toLowerCase();

        display(allocations.filter(a => {
            const student = students.find(s => s.usn === a.usn);
            const subject = subjects.find(s => s.code === a.subjectCode);

            return student && subject &&
                (student.usn.toLowerCase().includes(q) ||
                 student.name.toLowerCase().includes(q) ||
                 subject.code.toLowerCase().includes(q) ||
                 subject.name.toLowerCase().includes(q));
        }));
    });

    display();
}
