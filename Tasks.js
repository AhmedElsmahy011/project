document.addEventListener("DOMContentLoaded", loadTasks);

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

taskForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const date = document.getElementById("taskDate").value;
    const desc = document.getElementById("taskDesc").value.trim();

    if (!title || !date) {
        alert("Please fill in all required fields.");
        return;
    }

    const task = { id: Date.now(), title, date, desc };
    saveTask(task);
    addTaskToDOM(task);
    taskForm.reset();
});

function saveTask(task) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.forEach(task => addTaskToDOM(task));
}

function addTaskToDOM(task) {
    const li = document.createElement("li");
    li.classList.add("task-item");
    li.innerHTML = `
        <div class="task-info">
            <strong>${task.title}</strong> <br>
            <small>${task.date}</small> <br>
            <p>${task.desc || ""}</p>
        </div>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(${task.id})">Edit</button>
            <button class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
        </div>
    `;
    taskList.appendChild(li);
}

function deleteTask(id) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(task => task.id !== id);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    taskList.innerHTML = "";
    loadTasks();
}

function editTask(id) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const task = tasks.find(t => t.id === id);
    if (task) {
        document.getElementById("taskTitle").value = task.title;
        document.getElementById("taskDate").value = task.date;
        document.getElementById("taskDesc").value = task.desc;
        deleteTask(id);
    }
}