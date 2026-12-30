// Student Attendance System - beginner-friendly JavaScript
// Data is saved in localStorage so it stays after refreshing the page.

const studentForm = document.getElementById("studentForm");
const studentName = document.getElementById("studentName");
const rollNumber = document.getElementById("rollNumber");
const formMessage = document.getElementById("formMessage");
const attendanceTable = document.getElementById("attendanceTable");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

// A simple key keeps all student records in this browser.
const storageKey = "studentAttendanceData";
let students = JSON.parse(localStorage.getItem(storageKey)) || [];

// Use today's date as a key, so each day has its own attendance status.
const todayKey = new Date().toISOString().slice(0, 10);
document.getElementById("todayDate").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "2-digit", month: "short", year: "numeric"
});

// Save the current student array in browser storage.
function saveStudents() {
  localStorage.setItem(storageKey, JSON.stringify(students));
}

// Calculate attendance percentage from saved daily records.
function getAttendancePercentage(student) {
  const records = Object.values(student.attendance || {});
  if (records.length === 0) return 0;
  const attended = records.filter(status => status === "present" || status === "late").length;
  return Math.round((attended / records.length) * 100);
}

// Get today's status for a student.
function getTodayStatus(student) {
  return student.attendance?.[todayKey] || "unmarked";
}

// Add a new student from the form.
studentForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = studentName.value.trim();
  const roll = rollNumber.value.trim();

  if (!name || !roll) {
    formMessage.textContent = "Please enter a name and roll number.";
    formMessage.className = "form-message error";
    return;
  }

  const rollExists = students.some(student => student.roll.toLowerCase() === roll.toLowerCase());
  if (rollExists) {
    formMessage.textContent = "This roll number already exists.";
    formMessage.className = "form-message error";
    return;
  }

  students.push({ id: Date.now(), name, roll, attendance: {} });
  saveStudents();
  studentForm.reset();
  formMessage.textContent = `${name} was added successfully.`;
  formMessage.className = "form-message";
  render();
});

// Mark a student's attendance for today.
function markAttendance(id, status) {
  const student = students.find(item => item.id === id);
  if (!student) return;
  student.attendance ||= {};
  student.attendance[todayKey] = status;
  saveStudents();
  render();
}

// Remove a student after a simple confirmation.
function deleteStudent(id) {
  const student = students.find(item => item.id === id);
  if (!student || !confirm(`Remove ${student.name}?`)) return;
  students = students.filter(item => item.id !== id);
  saveStudents();
  render();
}

// Update the four summary values at the top.
function updateSummary() {
  document.getElementById("totalStudents").textContent = students.length;
  document.getElementById("presentToday").textContent = students.filter(student => getTodayStatus(student) === "present").length;
  document.getElementById("absentToday").textContent = students.filter(student => getTodayStatus(student) === "absent").length;
  document.getElementById("lateToday").textContent = students.filter(student => getTodayStatus(student) === "late").length;
}

// Render the table using the current search and status filter.
function render() {
  updateSummary();
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  const visibleStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchText) || student.roll.toLowerCase().includes(searchText);
    const matchesStatus = selectedStatus === "all" || getTodayStatus(student) === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  attendanceTable.innerHTML = "";
  emptyState.classList.toggle("show", visibleStudents.length === 0);

  visibleStudents.forEach(student => {
    const todayStatus = getTodayStatus(student);
    const percentage = getAttendancePercentage(student);
    const initial = student.name.charAt(0).toUpperCase();
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><div class="student-name"><span class="avatar">${initial}</span><span><strong>${student.name}</strong><small>Student</small></span></div></td>
      <td>${student.roll}</td>
      <td><div class="status-buttons">
        <button class="status-button ${todayStatus === "present" ? "active present" : ""}" onclick="markAttendance(${student.id}, 'present')">P</button>
        <button class="status-button ${todayStatus === "absent" ? "active absent" : ""}" onclick="markAttendance(${student.id}, 'absent')">A</button>
        <button class="status-button ${todayStatus === "late" ? "active late" : ""}" onclick="markAttendance(${student.id}, 'late')">L</button>
      </div></td>
      <td><div class="percentage"><span>${percentage}%</span><span class="percentage-bar"><i style="width:${percentage}%"></i></span></div></td>
      <td><button class="delete-button" onclick="deleteStudent(${student.id})" aria-label="Delete ${student.name}">×</button></td>
    `;
    attendanceTable.appendChild(row);
  });
}

searchInput.addEventListener("input", render);
statusFilter.addEventListener("change", render);
render();
