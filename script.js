const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");

const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");

const notification = document.getElementById("notification");
const loading = document.getElementById("loading");

const darkModeBtn = document.getElementById("darkModeBtn");
const exportBtn = document.getElementById("exportBtn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


// RENDER TASKS
function renderTasks(filteredTasks = tasks) {
  taskList.innerHTML = "";

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.add("task-item");

    if (task.completed) {
      li.classList.add("completed");
    }

    li.innerHTML = `
      <div class="task-left">
        <span class="task-text">${task.text}</span>

        <span class="category ${task.category}">
          ${task.category}
        </span>

        <span class="priority ${task.priority}">
          ${task.priority} Priority
        </span>
      </div>

      <div class="task-buttons">
        <button class="complete-btn">
          ${task.completed ? "Undo" : "Complete"}
        </button>

        <button class="edit-btn">Edit</button>

        <button class="delete-btn">Delete</button>
      </div>
    `;

    // COMPLETE TASK
    li.querySelector(".complete-btn").addEventListener("click", () => {
      task.completed = !task.completed;

      saveTasks();
      renderTasks();
      updateCounter();

      showNotification("Task updated!");
    });

    // DELETE TASK
    li.querySelector(".delete-btn").addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id);

      saveTasks();
      renderTasks();
      updateCounter();

      showNotification("Task deleted!");
    });

    // EDIT TASK
    li.querySelector(".edit-btn").addEventListener("click", () => {
      const newText = prompt("Edit task:", task.text);

      if (newText !== null && newText.trim() !== "") {
        task.text = newText;

        saveTasks();
        renderTasks();

        showNotification("Task edited!");
      }
    });

    taskList.appendChild(li);
  });
}


// ADD TASK
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  loading.style.display = "block";

  setTimeout(() => {
    const newTask = {
      id: Date.now(),
      text: taskInput.value,
      category: categorySelect.value,
      priority: prioritySelect.value,
      completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();
    updateCounter();

    taskForm.reset();

    loading.style.display = "none";

    showNotification("Task added!");
  }, 500);
});


// UPDATE COUNTER
function updateCounter() {
  totalTasks.textContent = tasks.length;

  const completed = tasks.filter(task => task.completed).length;

  completedTasks.textContent = completed;

  pendingTasks.textContent = tasks.length - completed;
}


// SAVE TASKS
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}


// NOTIFICATIONS
function showNotification(message) {
  notification.textContent = message;

  setTimeout(() => {
    notification.textContent = "";
  }, 2000);
}


// SEARCH TASKS
searchInput.addEventListener("input", debounce(() => {
  const searchValue = searchInput.value.toLowerCase();

  const filtered = tasks.filter(task =>
    task.text.toLowerCase().includes(searchValue)
  );

  renderTasks(filtered);
}, 300));


// FILTER CATEGORY
filterCategory.addEventListener("change", () => {
  const category = filterCategory.value;

  if (category === "All") {
    renderTasks();
    return;
  }

  const filtered = tasks.filter(task =>
    task.category === category
  );

  renderTasks(filtered);
});


// DEBOUNCE FUNCTION
function debounce(callback, delay) {
  let timeout;

  return (...args) => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}


// DARK MODE
darkModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
});


// EXPORT TASKS
exportBtn.addEventListener("click", () => {
  const dataStr = JSON.stringify(tasks, null, 2);

  const blob = new Blob([dataStr], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");

  a.href = url;
  a.download = "tasks.json";

  a.click();

  URL.revokeObjectURL(url);
});


// INITIAL RENDER
renderTasks();
updateCounter();