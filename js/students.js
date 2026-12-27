
import {
    getData, saveData, showToast, escapeHTML, emptyRow
} from "./storage.js";

export function renderStudents(container) {

    let students = getData("uems_students");
    let editingUSN = null;

    container.innerHTML = `
        <div class="form-card">
            <h2 id="studentFormTitle">Register New Student</h2>

            <form id="studentForm">

                <div class="form-grid">

                    <div class="form-group">
                        <label>USN *</label>
                        <input id="usn"
                            required
                            maxlength="10"
                            minlength="10"
                            pattern="1[A-Za-z]{2}[0-9]{2}[A-Za-z]{2}[0-9]{3}"
                            placeholder="Example: 1AZ25CS039"
                            style="text-transform:uppercase">
                    </div>

                    <div class="form-group">
                        <label>Student Name *</label>
                        <input id="name"
                            required
                            maxlength="80"
                            placeholder="Enter student name">
                    </div>

                    <div class="form-group">
                        <label>Department *</label>
                        <select id="department" required>
                            <option value="">Select Department</option>
                            <option value="CSE">Computer Science</option>
                            <option value="ISE">Information Science</option>
                            <option value="ECE">Electronics</option>
                            <option value="EEE">Electrical</option>
                            <option value="ME">Mechanical</option>
                            <option value="CV">Civil</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Semester *</label>
                        <select id="semester" required>
                            <option value="">Select Semester</option>
                            ${[1,2,3,4,5,6,7,8].map(n =>
                                `<option value="${n}">${n}</option>`
                            ).join("")}
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Email Address *</label>
                        <input id="email"
                            type="email"
                            required
                            maxlength="100"
                            placeholder="example@gmail.com">
                    </div>

                    <div class="form-group">
                        <label>Phone Number *</label>
                        <input id="phone"
                            type="tel"
                            required
                            maxlength="15"
                            placeholder="10-digit mobile number">
                    </div>

                </div>

                <div class="form-actions">
                    <button class="btn" type="submit" id="studentSave">
                        Register Student
                    </button>

                    <button class="btn btn-secondary hidden"
                        type="button" id="studentCancel">
                        Cancel
                    </button>
                </div>

            </form>
        </div>

        <div class="table-card">
            <div class="table-toolbar">
                <h2>Registered Students</h2>

                <input class="search-box"
                    id="studentSearch"
                    placeholder="Search USN or name">
            </div>

            <div class="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>USN</th>
                            <th>Name</th>
                            <th>Department</th>
                            <th>Semester</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="studentTable"></tbody>
                </table>
            </div>
        </div>
    `;

    const form = container.querySelector("#studentForm");
    const table = container.querySelector("#studentTable");

    function display(list = students) {

        table.innerHTML = list.length ? list.map(s => `
            <tr>
                <td>${escapeHTML(s.usn)}</td>
                <td>${escapeHTML(s.name)}</td>
                <td>${escapeHTML(s.department)}</td>
                <td>${escapeHTML(s.semester)}</td>
                <td>${escapeHTML(s.email)}</td>
                <td>${escapeHTML(s.phone)}</td>

                <td>
                    <button class="btn btn-small btn-success"
                        data-edit="${escapeHTML(s.usn)}">
                        Edit
                    </button>

                    <button class="btn btn-small btn-danger"
                        data-delete="${escapeHTML(s.usn)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("") : emptyRow(7);
    }

    function resetForm() {

        form.reset();
        editingUSN = null;

        container.querySelector("#usn").disabled = false;

        container.querySelector("#studentFormTitle").textContent =
            "Register New Student";

        container.querySelector("#studentSave").textContent =
            "Register Student";

        container.querySelector("#studentCancel").classList.add("hidden");
    }

    form.addEventListener("submit", event => {

        event.preventDefault();

        const student = {
            usn: container.querySelector("#usn").value.trim().toUpperCase(),
            name: container.querySelector("#name").value.trim(),
            department: container.querySelector("#department").value,
            semester: container.querySelector("#semester").value,
            email: container.querySelector("#email").value.trim().toLowerCase(),
            phone: container.querySelector("#phone").value.trim()
        };

        // USN validation
        const usnPattern = /^1[A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/;

        if (!usnPattern.test(student.usn)) {
            showToast("Invalid USN. Enter a valid 10-character USN.");
            return;
        }

        // Indian mobile number validation
        const normalizedPhone = student.phone.replace(/[\s-]/g, "");
        const phonePattern = /^(?:\+91)?[6-9][0-9]{9}$/;

        if (!phonePattern.test(normalizedPhone)) {
            showToast("Enter a valid 10-digit Indian mobile number.");
            return;
        }

        // Email validation
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        if (!emailPattern.test(student.email)) {
            showToast("Enter a valid email address.");
            return;
        }

        // Duplicate USN validation
        const duplicate = students.some(s =>
            s.usn === student.usn &&
            s.usn !== editingUSN
        );

        if (duplicate) {
            showToast("This USN is already registered.");
            return;
        }

        if (editingUSN) {

            students = students.map(s =>
                s.usn === editingUSN ? student : s
            );

            showToast("Student updated successfully.");

        } else {

            students.push(student);
            showToast("Student registered successfully.");
        }

        saveData("uems_students", students);

        display();
        resetForm();
    });

    table.addEventListener("click", event => {

        const editUSN = event.target.dataset.edit;
        const deleteUSN = event.target.dataset.delete;

        if (editUSN) {

            const s = students.find(x => x.usn === editUSN);

            if (!s) return;

            editingUSN = editUSN;

            container.querySelector("#usn").value = s.usn;
            container.querySelector("#usn").disabled = true;

            container.querySelector("#name").value = s.name;
            container.querySelector("#department").value = s.department;
            container.querySelector("#semester").value = s.semester;
            container.querySelector("#email").value = s.email;
            container.querySelector("#phone").value = s.phone;

            container.querySelector("#studentFormTitle").textContent =
                "Edit Student";

            container.querySelector("#studentSave").textContent =
                "Update Student";

            container.querySelector("#studentCancel").classList.remove("hidden");

            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (deleteUSN) {

            if (!confirm("Delete this student?")) return;

            students = students.filter(s => s.usn !== deleteUSN);

            const allocations = getData("uems_allocations")
                .filter(a => a.usn !== deleteUSN);

            const marks = getData("uems_marks")
                .filter(m => m.usn !== deleteUSN);

            saveData("uems_students", students);
            saveData("uems_allocations", allocations);
            saveData("uems_marks", marks);

            if (editingUSN === deleteUSN) {
                resetForm();
            }

            display();
            showToast("Student deleted successfully.");
        }
    });

    container.querySelector("#studentCancel")
        .addEventListener("click", resetForm);

    container.querySelector("#studentSearch")
        .addEventListener("input", event => {

            const q = event.target.value.toLowerCase();

            display(students.filter(s =>
                s.usn.toLowerCase().includes(q) ||
                s.name.toLowerCase().includes(q)
            ));
        });

    display();
}
