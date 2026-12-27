
export function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

export function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

export function initializeSampleData() {
    // Demo mode: restore the same clean sample dataset whenever the site loads.
    // This prevents records from a previous browser session from remaining visible.
    const students = [
        { usn: "1AZ25CS039", name: "Arjun Kumar", department: "CSE", semester: "3", email: "arjun@example.com", phone: "9876500001" },
        { usn: "1AY25CS063", name: "Priya Sharma", department: "CSE", semester: "3", email: "priya@example.com", phone: "9876500002" },
        { usn: "1AY25EC060", name: "Rahul Verma", department: "ECE", semester: "3", email: "rahul@example.com", phone: "9876500003" },
        { usn: "1AZ25IS042", name: "Sneha Rao", department: "ISE", semester: "3", email: "sneha@example.com", phone: "9876500004" }
    ];

    const subjects = [
        { code: "1BMATCS301", name: "Probability, Distributions and Statistics", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS302", name: "Object Oriented Programming with Java", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS303", name: "Digital Design and Computer Organization", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS304", name: "Operating Systems", semester: "3", credits: 3, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS305", name: "Data Structures and Applications", semester: "3", credits: 3, internalMax: 50, universityMax: 50, passMarks: 40 }
    ];

    const markPairs = {
        "1AZ25CS039": [[44, 42], [46, 43], [41, 40], [43, 44], [45, 42]],
        "1AY25CS063": [[47, 45], [48, 46], [46, 44], [45, 47], [48, 45]],
        "1AY25EC060": [[18, 17], [42, 40], [39, 41], [40, 42], [38, 40]],
        "1AZ25IS042": [[40, 42], [43, 45], [44, 43], [42, 41], [45, 46]]
    };

    const allocations = [];
    const marks = [];
    students.forEach(student => {
        subjects.filter(subject => subject.semester === student.semester).forEach((subject, index) => {
            allocations.push({ usn: student.usn, subjectCode: subject.code, semester: student.semester });
            const [internal, university] = markPairs[student.usn][index];
            marks.push({ usn: student.usn, subjectCode: subject.code, internal, university });
        });
    });

    // Replace the previous demo state on every full page load.
    saveData("uems_students", students);
    saveData("uems_subjects", subjects);
    saveData("uems_allocations", allocations);
    saveData("uems_marks", marks);
}

export function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

export function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

export function emptyRow(columns, message = "No records found") {
    return `<tr><td colspan="${columns}" class="empty-state">${escapeHTML(message)}</td></tr>`;
}

export function getGrade(percentage) {
    if (percentage >= 90) return "O";
    if (percentage >= 80) return "A+";
    if (percentage >= 70) return "A";
    if (percentage >= 60) return "B+";
    if (percentage >= 50) return "B";
    if (percentage >= 40) return "C";
    return "F";
}

export function getResult(marks, passMarks) {
    return marks >= passMarks ? "PASS" : "FAIL";
}

export function formatNumber(number) {
    return Number(number).toFixed(2).replace(/\.00$/, "");
}
