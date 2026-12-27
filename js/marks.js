
import {
    getData, saveData, showToast, escapeHTML, emptyRow
} from "./storage.js";

export function renderMarks(container) {

    let marks = getData("uems_marks");
    const allocations = getData("uems_allocations");
    const students = getData("uems_students");
    const subjects = getData("uems_subjects");

    container.innerHTML = `
        <div class="form-card">
            <h2>Examination Marks Entry</h2>

            <form id="marksForm">

                <div class="form-grid">

                    <div class="form-group">
                        <label>Student *</label>
                        <select id="markStudent" required>
                            <option value="">Select Student</option>
                            ${students.map(s => `
                                <option value="${escapeHTML(s.usn)}">
                                    ${escapeHTML(s.usn)} - ${escapeHTML(s.name)}
                                </option>
                            `).join("")}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Allocated Subject *</label>
                        <select id="markSubject" required>
                            <option value="">Select Subject</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Internal Marks *</label>
                        <input type="number" id="internalMarks"
                            min="0" step="0.01" required>
                    </div>

                    <div class="form-group">
                        <label>University Exam Marks *</label>
                        <input type="number" id="universityMarks"
                            min="0" step="0.01" required>
                    </div>

                </div>

                <p class="muted" id="marksHint">
                    Select a student to view allocated subjects and maximum marks.
                </p>

                <div class="form-actions">
                    <button class="btn" type="submit">Save Marks</button>
                </div>
            </form>
        </div>

        <div class="table-card">
            <div class="table-toolbar">
                <h2>Marks Records</h2>
                <input class="search-box" id="marksSearch"
                    placeholder="Search student or subject">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>USN</th>
                            <th>Student</th>
                            <th>Subject</th>
                            <th>Internal</th>
                            <th>University</th>
                            <th>Total</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="marksTable"></tbody>
                </table>
            </div>
        </div>
    `;

    const studentSelect = container.querySelector("#markStudent");
    const subjectSelect = container.querySelector("#markSubject");
    const table = container.querySelector("#marksTable");

    function updateSubjects() {

        const usn = studentSelect.value;

        const allocated = allocations.filter(a => a.usn === usn);

        subjectSelect.innerHTML = `
            <option value="">Select Subject</option>
            ${allocated.map(a => {
                const subject = subjects.find(s => s.code === a.subjectCode);
                return subject ? `
                    <option value="${escapeHTML(subject.code)}">
                        ${escapeHTML(subject.code)} - ${escapeHTML(subject.name)}
                    </option>
                ` : "";
            }).join("")}
        `;

        container.querySelector("#marksHint").textContent =
            allocated.length
                ? "Select a subject to view its maximum marks."
                : "No subjects allocated to this student.";
    }

    function display(list = marks) {

        table.innerHTML = list.length ? list.map(m => {
            const student = students.find(s => s.usn === m.usn);
            const subject = subjects.find(s => s.code === m.subjectCode);

            if (!student || !subject) return "";

            return `
                <tr>
                    <td>${escapeHTML(m.usn)}</td>
                    <td>${escapeHTML(student.name)}</td>
                    <td>${escapeHTML(subject.code)}</td>
                    <td>${escapeHTML(m.internal)}</td>
                    <td>${escapeHTML(m.university)}</td>
                    <td>${Number(m.internal) + Number(m.university)}</td>
                    <td>
                        <button class="btn btn-small btn-danger"
                            data-delete="${escapeHTML(m.usn)}|${escapeHTML(m.subjectCode)}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join("") : emptyRow(7);
    }

    studentSelect.addEventListener("change", updateSubjects);

    subjectSelect.addEventListener("change", () => {

        const subject = subjects.find(s => s.code === subjectSelect.value);

        if (!subject) return;

        container.querySelector("#internalMarks").max = subject.internalMax;
        container.querySelector("#universityMarks").max = subject.universityMax;

        container.querySelector("#marksHint").textContent =
            `Maximum Internal: ${subject.internalMax} | ` +
            `Maximum University: ${subject.universityMax}`;
    });

    container.querySelector("#marksForm").addEventListener("submit", event => {
        event.preventDefault();

        const usn = studentSelect.value;
        const subjectCode = subjectSelect.value;

        const internal = Number(container.querySelector("#internalMarks").value);
        const university = Number(container.querySelector("#universityMarks").value);

        const subject = subjects.find(s => s.code === subjectCode);

        if (!subject || !allocations.some(a =>
            a.usn === usn && a.subjectCode === subjectCode
        )) {
            showToast("Select a valid allocated subject.");
            return;
        }

        if (!Number.isFinite(internal) || !Number.isFinite(university) ||
            internal < 0 || university < 0 ||
            internal > subject.internalMax ||
            university > subject.universityMax) {
            showToast("Marks exceed the allowed maximum.");
            return;
        }

        const existing = marks.find(m =>
            m.usn === usn && m.subjectCode === subjectCode
        );

        if (existing) {
            existing.internal = internal;
            existing.university = university;
            showToast("Marks updated successfully.");
        } else {
            marks.push({ usn, subjectCode, internal, university });
            showToast("Marks saved successfully.");
        }

        saveData("uems_marks", marks);
        display();
        event.target.reset();
        subjectSelect.innerHTML = '<option value="">Select Subject</option>';
        container.querySelector("#marksHint").textContent =
            "Select a student to view allocated subjects and maximum marks.";
    });

    table.addEventListener("click", event => {

        const value = event.target.dataset.delete;
        if (!value) return;

        const [usn, subjectCode] = value.split("|");

        if (!confirm("Delete this marks record?")) return;

        marks = marks.filter(m =>
            !(m.usn === usn && m.subjectCode === subjectCode)
        );

        saveData("uems_marks", marks);
        display();
        showToast("Marks record deleted.");
    });

    container.querySelector("#marksSearch").addEventListener("input", event => {
        const q = event.target.value.toLowerCase();

        display(marks.filter(m => {
            const student = students.find(s => s.usn === m.usn);
            const subject = subjects.find(s => s.code === m.subjectCode);

            return student && subject &&
                (student.usn.toLowerCase().includes(q) ||
                 student.name.toLowerCase().includes(q) ||
                 subject.code.toLowerCase().includes(q));
        }));
    });

    display();
}
