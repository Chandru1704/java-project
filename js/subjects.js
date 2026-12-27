
import {
    getData, saveData, showToast, escapeHTML, emptyRow
} from "./storage.js";

export function renderSubjects(container) {

    let subjects = getData("uems_subjects");
    let editingCode = null;

    container.innerHTML = `
        <div class="form-card">
            <h2 id="subjectFormTitle">Add New Subject</h2>

            <form id="subjectForm">
                <div class="form-grid">

                    <div class="form-group">
                        <label>Subject Code *</label>
                        <input id="code" required maxlength="20"
                            placeholder="Example: 1BMAT301">
                    </div>

                    <div class="form-group">
                        <label>Subject Name *</label>
                        <input id="subjectName" required
                            placeholder="Enter subject name">
                    </div>

                    <div class="form-group">
                        <label>Semester *</label>
                        <select id="subjectSemester" required>
                            <option value="">Select Semester</option>
                            ${[1,2,3,4,5,6,7,8].map(n =>
                                `<option value="${n}">${n}</option>`
                            ).join("")}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Credits *</label>
                        <input id="credits" type="number"
                            min="1" max="10" required>
                    </div>

                    <div class="form-group">
                        <label>Internal Maximum Marks *</label>
                        <input id="internalMax" type="number"
                            min="1" required value="50">
                    </div>

                    <div class="form-group">
                        <label>University Exam Maximum Marks *</label>
                        <input id="universityMax" type="number"
                            min="1" required value="50">
                    </div>

                    <div class="form-group">
                        <label>Minimum Passing Marks *</label>
                        <input id="passMarks" type="number"
                            min="1" required value="40">
                    </div>

                </div>

                <div class="form-actions">
                    <button class="btn" type="submit" id="subjectSave">
                        Add Subject
                    </button>
                    <button class="btn btn-secondary hidden"
                        type="button" id="subjectCancel">Cancel</button>
                </div>
            </form>
        </div>

        <div class="table-card">
            <div class="table-toolbar">
                <h2>Subject List</h2>
                <input class="search-box" id="subjectSearch"
                    placeholder="Search subject">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Code</th>
                            <th>Subject Name</th>
                            <th>Semester</th>
                            <th>Credits</th>
                            <th>Maximum Marks</th>
                            <th>Pass Marks</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="subjectTable"></tbody>
                </table>
            </div>
        </div>
    `;

    const form = container.querySelector("#subjectForm");
    const table = container.querySelector("#subjectTable");

    function display(list = subjects) {
        table.innerHTML = list.length ? list.map(s => `
            <tr>
                <td>${escapeHTML(s.code)}</td>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.semester)}</td>
                <td>${escapeHTML(s.credits)}</td>
                <td>${Number(s.internalMax) + Number(s.universityMax)}</td>
                <td>${escapeHTML(s.passMarks)}</td>
                <td>
                    <button class="btn btn-small btn-success"
                        data-edit="${escapeHTML(s.code)}">Edit</button>
                    <button class="btn btn-small btn-danger"
                        data-delete="${escapeHTML(s.code)}">Delete</button>
                </td>
            </tr>
        `).join("") : emptyRow(7);
    }

    function resetForm() {
        form.reset();
        editingCode = null;

        container.querySelector("#internalMax").value = 50;
        container.querySelector("#universityMax").value = 50;
        container.querySelector("#passMarks").value = 40;

        container.querySelector("#code").disabled = false;
        container.querySelector("#subjectFormTitle").textContent = "Add New Subject";
        container.querySelector("#subjectSave").textContent = "Add Subject";
        container.querySelector("#subjectCancel").classList.add("hidden");
    }

    form.addEventListener("submit", event => {
        event.preventDefault();

        const subject = {
            code: container.querySelector("#code").value.trim().toUpperCase(),
            name: container.querySelector("#subjectName").value.trim(),
            semester: container.querySelector("#subjectSemester").value,
            credits: Number(container.querySelector("#credits").value),
            internalMax: Number(container.querySelector("#internalMax").value),
            universityMax: Number(container.querySelector("#universityMax").value),
            passMarks: Number(container.querySelector("#passMarks").value)
        };

        const maximum = subject.internalMax + subject.universityMax;

        if (subject.credits <= 0 || subject.internalMax <= 0 ||
            subject.universityMax <= 0 || subject.passMarks <= 0 ||
            subject.passMarks > maximum) {
            showToast("Enter valid marks and credit values.");
            return;
        }

        if (subjects.some(s =>
            s.code === subject.code && s.code !== editingCode
        )) {
            showToast("Subject code already exists.");
            return;
        }

        if (editingCode) {
            subjects = subjects.map(s =>
                s.code === editingCode ? subject : s
            );
            showToast("Subject updated.");
        } else {
            subjects.push(subject);
            showToast("Subject added successfully.");
        }

        saveData("uems_subjects", subjects);
        display();
        resetForm();
    });

    table.addEventListener("click", event => {

        const editCode = event.target.dataset.edit;
        const deleteCode = event.target.dataset.delete;

        if (editCode) {
            const s = subjects.find(x => x.code === editCode);
            if (!s) return;

            editingCode = editCode;

            container.querySelector("#code").value = s.code;
            container.querySelector("#code").disabled = true;
            container.querySelector("#subjectName").value = s.name;
            container.querySelector("#subjectSemester").value = s.semester;
            container.querySelector("#credits").value = s.credits;
            container.querySelector("#internalMax").value = s.internalMax;
            container.querySelector("#universityMax").value = s.universityMax;
            container.querySelector("#passMarks").value = s.passMarks;

            container.querySelector("#subjectFormTitle").textContent = "Edit Subject";
            container.querySelector("#subjectSave").textContent = "Update Subject";
            container.querySelector("#subjectCancel").classList.remove("hidden");
        }

        if (deleteCode) {
            const allocated = getData("uems_allocations")
                .some(a => a.subjectCode === deleteCode);

            if (allocated) {
                showToast("Remove subject allocations before deleting.");
                return;
            }

            if (!confirm("Delete this subject?")) return;

            subjects = subjects.filter(s => s.code !== deleteCode);
            saveData("uems_subjects", subjects);
            display();
            showToast("Subject deleted.");
        }
    });

    container.querySelector("#subjectCancel").addEventListener("click", resetForm);

    container.querySelector("#subjectSearch").addEventListener("input", event => {
        const q = event.target.value.toLowerCase();

        display(subjects.filter(s =>
            s.code.toLowerCase().includes(q) ||
            s.name.toLowerCase().includes(q)
        ));
    });

    display();
}
