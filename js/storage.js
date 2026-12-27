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
    // Seed each module independently. Existing non-empty user data is preserved.
    const sampleStudents = [
        { usn: "1AZ25CS039", name: "Arjun Kumar", department: "CSE", semester: "3", email: "arjun@example.com", phone: "9876500001" },
        { usn: "1AY25CS063", name: "Priya Sharma", department: "CSE", semester: "3", email: "priya@example.com", phone: "9876500002" },
        { usn: "1AY25EC060", name: "Rahul Verma", department: "ECE", semester: "3", email: "rahul@example.com", phone: "9876500003" },
        { usn: "1AZ25IS042", name: "Sneha Rao", department: "ISE", semester: "3", email: "sneha@example.com", phone: "9876500004" }
    ];

    if (localStorage.getItem("uems_students") === null) {
        saveData("uems_students", sampleStudents);
    }

    const students = getData("uems_students");
    const sampleUSNs = new Set(sampleStudents.map(student => student.usn));

    // Semester 3 subjects based on the user's stated course list.
    const sampleSubjects = [
        { code: "1BMATCS301", name: "Probability, Distributions and Statistics", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS302", name: "Object Oriented Programming with Java", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS303", name: "Digital Design and Computer Organization", semester: "3", credits: 4, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS304", name: "Operating Systems", semester: "3", credits: 3, internalMax: 50, universityMax: 50, passMarks: 40 },
        { code: "1BCS305", name: "Data Structures and Applications", semester: "3", credits: 3, internalMax: 50, universityMax: 50, passMarks: 40 }
    ];

    let subjects = getData("uems_subjects");
    if (localStorage.getItem("uems_subjects") === null || subjects.length === 0) {
        subjects = [...sampleSubjects];
    } else {
        // Preserve user-created subjects while ensuring the demo curriculum exists.
        sampleSubjects.forEach(sample => {
            if (!subjects.some(subject => subject.code === sample.code)) {
                subjects.push(sample);
            }
        });
    }
    saveData("uems_subjects", subjects);

    const sampleSubjectCodes = new Set(sampleSubjects.map(subject => subject.code));

    // Add allocations for the preloaded students if this module has no records yet.
    let allocations = getData("uems_allocations");
    if (localStorage.getItem("uems_allocations") === null || allocations.length === 0) {
        allocations = [];
        students
            .filter(student => sampleUSNs.has(student.usn))
            .forEach(student => {
                subjects
                    .filter(subject => sampleSubjectCodes.has(subject.code) &&
                        Number(subject.semester) === Number(student.semester))
                    .forEach(subject => allocations.push({
                        usn: student.usn,
                        subjectCode: subject.code,
                        semester: student.semester
                    }));
            });
        saveData("uems_allocations", allocations);
    }

    // Seed marks for the preloaded students only. Values stay within each subject's limits.
    let marks = getData("uems_marks");
    if (localStorage.getItem("uems_marks") === null || marks.length === 0) {
        const sampleMarks = {
            "1AZ25CS039": [[44, 42], [46, 43], [41, 40], [43, 44], [45, 42]],
            "1AY25CS063": [[47, 45], [48, 46], [46, 44], [45, 47], [48, 45]],
            "1AY25EC060": [[18, 17], [42, 40], [39, 41], [40, 42], [38, 40]],
            "1AZ25IS042": [[40, 42], [43, 45], [44, 43], [42, 41], [45, 46]]
        };

        marks = [];
        students
            .filter(student => sampleUSNs.has(student.usn))
            .forEach(student => {
                const studentAllocations = allocations.filter(a => a.usn === student.usn);
                studentAllocations.forEach(allocation => {
                    const subjectIndex = sampleSubjects.findIndex(s => s.code === allocation.subjectCode);
                    const values = sampleMarks[student.usn]?.[subjectIndex];
                    const subject = subjects.find(s => s.code === allocation.subjectCode);
                    if (!values || !subject) return;

                    marks.push({
                        usn: student.usn,
                        subjectCode: subject.code,
                        internal: Math.min(values[0], Number(subject.internalMax)),
                        university: Math.min(values[1], Number(subject.universityMax))
                    });
                });
            });
        saveData("uems_marks", marks);
    }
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
