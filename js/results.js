
import {
    getData, escapeHTML, emptyRow, getGrade, formatNumber
} from "./storage.js";

export function calculateStudentResult(usn) {

    const students = getData("uems_students");
    const subjects = getData("uems_subjects");
    const allocations = getData("uems_allocations");
    const marks = getData("uems_marks");

    const student = students.find(s => s.usn === usn);

    if (!student) return null;

    const allocated = allocations.filter(a => a.usn === usn);

    const records = allocated.map(a => {

        const subject = subjects.find(s => s.code === a.subjectCode);
        const mark = marks.find(m =>
            m.usn === usn && m.subjectCode === a.subjectCode
        );

        if (!subject || !mark) {
            return {
                subject,
                mark: null,
                status: "PENDING"
            };
        }

        const total = Number(mark.internal) + Number(mark.university);
        const maximum = subject.internalMax + subject.universityMax;

        const percentage = maximum > 0 ? total / maximum * 100 : 0;

        return {
            subject,
            mark,
            total,
            maximum,
            percentage,
            grade: getGrade(percentage),
            status: total >= subject.passMarks ? "PASS" : "FAIL"
        };
    }).filter(r => r.subject);

    const completed = records.length > 0 &&
        records.every(r => r.mark !== null);

    const total = records.reduce((sum, r) => sum + (r.total || 0), 0);
    const maximum = records.reduce((sum, r) => sum + (r.maximum || 0), 0);

    const percentage = maximum > 0 ? total / maximum * 100 : 0;

    const passed = records.filter(r => r.status === "PASS").length;
    const failed = records.filter(r => r.status === "FAIL").length;

    return {
        student,
        records,
        completed,
        total,
        maximum,
        percentage,
        grade: getGrade(percentage),
        passed,
        failed,
        result: !completed ? "PENDING" : failed > 0 ? "FAIL" : "PASS"
    };
}

export function renderResults(container) {

    const students = getData("uems_students");

    container.innerHTML = `
        <div class="form-card">
            <h2>Student Result Processing</h2>

            <div class="form-group">
                <label>Select Student</label>
                <select id="resultStudent">
                    <option value="">Select Student</option>
                    ${students.map(s => `
                        <option value="${escapeHTML(s.usn)}">
                            ${escapeHTML(s.usn)} - ${escapeHTML(s.name)}
                        </option>
                    `).join("")}
                </select>
            </div>
        </div>

        <div id="resultOutput"></div>
    `;

    const select = container.querySelector("#resultStudent");
    const output = container.querySelector("#resultOutput");

    function showSelectedResult() {

        if (!select.value) {
            output.innerHTML = "";
            return;
        }

        const result = calculateStudentResult(select.value);

        if (!result) return;

        const s = result.student;

        output.innerHTML = `
            <div class="panel">
                <h2>Student Result</h2>

                <div class="two-column">
                    <div>
                        <p><strong>USN:</strong> ${escapeHTML(s.usn)}</p>
                        <p><strong>Name:</strong> ${escapeHTML(s.name)}</p>
                        <p><strong>Department:</strong> ${escapeHTML(s.department)}</p>
                    </div>
                    <div>
                        <p><strong>Semester:</strong> ${escapeHTML(s.semester)}</p>
                        <p><strong>Total Marks:</strong>
                            ${formatNumber(result.total)} / ${formatNumber(result.maximum)}
                        </p>
                        <p><strong>Percentage:</strong>
                            ${formatNumber(result.percentage)}%
                        </p>
                        <p><strong>Grade:</strong> ${result.completed ? result.grade : "-"}</p>
                        <p><strong>Result:</strong>
                            <span class="badge ${
                                result.result === "PASS" ? "badge-pass" :
                                result.result === "FAIL" ? "badge-fail" : "badge-pending"
                            }">${result.result}</span>
                        </p>
                    </div>
                </div>
            </div>

            <div class="table-card">
                <h2>Subject-wise Result</h2>

                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Subject Code</th>
                                <th>Subject Name</th>
                                <th>Internal</th>
                                <th>University</th>
                                <th>Total</th>
                                <th>Percentage</th>
                                <th>Grade</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${result.records.length ? result.records.map(r => `
                                <tr>
                                    <td>${escapeHTML(r.subject.code)}</td>
                                    <td>${escapeHTML(r.subject.name)}</td>
                                    <td>${r.mark ? r.mark.internal : "-"}</td>
                                    <td>${r.mark ? r.mark.university : "-"}</td>
                                    <td>${r.mark ? r.total : "-"}</td>
                                    <td>${r.mark ? formatNumber(r.percentage) + "%" : "-"}</td>
                                    <td>${r.mark ? r.grade : "-"}</td>
                                    <td>
                                        <span class="badge ${
                                            r.status === "PASS" ? "badge-pass" :
                                            r.status === "FAIL" ? "badge-fail" : "badge-pending"
                                        }">${r.status}</span>
                                    </td>
                                </tr>
                            `).join("") : emptyRow(8, "No subjects allocated.")}
                        </tbody>
                    </table>
                </div>

                <div class="form-actions">
                    <button class="btn" id="printResult">Print Result</button>
                </div>
            </div>
        `;

        output.querySelector("#printResult").addEventListener("click", () => {
            window.print();
        });
    }

    select.addEventListener("change", showSelectedResult);

    // Show the first available student's result immediately on opening this module.
    if (students.length > 0) {
        select.value = students[0].usn;
        showSelectedResult();
    }
}
