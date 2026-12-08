// ======================================
// 1. GET HTML ELEMENTS
// ======================================
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const notesInput = document.getElementById("notesInput");
const searchInput = document.getElementById("searchInput");
const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const emptyMessage = document.getElementById("emptyMessage");
const progressRing = document.getElementById("progressRing");
const progressPercent = document.getElementById("progressPercent");
const dailyQuote = document.getElementById("dailyQuote");
const quoteAuthor = document.getElementById("quoteAuthor");
const editModal = document.getElementById("editModal");
const editTaskName = document.getElementById("editTaskName");
const editCategory = document.getElementById("editCategory");
const editPriority = document.getElementById("editPriority");
const editDueDate = document.getElementById("editDueDate");
const editNotes = document.getElementById("editNotes");
const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const themeToggle = document.getElementById("themeToggle");

// Habit elements
const habitNameInput = document.getElementById("habitNameInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const emptyHabitMessage = document.getElementById("emptyHabitMessage");
const habitDateLabel = document.getElementById("habitDateLabel");
const habitDayPicker = document.getElementById("habitDayPicker");
const habitEditModal = document.getElementById("habitEditModal");
const editHabitName = document.getElementById("editHabitName");
const editHabitDayPicker = document.getElementById("editHabitDayPicker");
const saveHabitEditBtn = document.getElementById("saveHabitEditBtn");
const cancelHabitEditBtn = document.getElementById("cancelHabitEditBtn");

let tasks = JSON.parse(localStorage.getItem("dailyDoTasks")) || [];
let habits = JSON.parse(localStorage.getItem("dailyDoHabits")) || [];
let taskCompletionLog = JSON.parse(localStorage.getItem("dailyDoTaskLog")) || [];
let currentFilter = "all";
let editingTaskId = null;
let editingHabitId = null;

// ======================================
// 2. DATE HELPERS
// ======================================
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
    });
}

function getWeekStart(date = new Date()) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    return start;
}

function dateToKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function getWeekDates() {
    const start = getWeekStart();
    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        return dateToKey(date);
    });
}

// ======================================
// 3. SAVE DATA
// ======================================
function saveTasks() {
    localStorage.setItem("dailyDoTasks", JSON.stringify(tasks));
}

function saveHabits() {
    localStorage.setItem("dailyDoHabits", JSON.stringify(habits));
}

function saveTaskLog() {
    localStorage.setItem("dailyDoTaskLog", JSON.stringify(taskCompletionLog));
}

// ======================================
// 4. DARK MODE
// ======================================
function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    localStorage.setItem("dailyDoTheme", isDark ? "dark" : "light");
}

applyTheme(localStorage.getItem("dailyDoTheme") === "dark");
themeToggle.addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("dark-mode"));
});

// ======================================
// 5. DAILY QUOTES
// ======================================
const quotes = [
    { text: "Small steps every day lead to big results.", author: "Daily Reminder" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "You don't have to be perfect. You just have to begin.", author: "Daily Reminder" },
    { text: "Progress, not perfection.", author: "Daily Reminder" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Dream big. Start small. Act now.", author: "Robin Sharma" },
    { text: "Your future is created by what you do today.", author: "Robert Kiyosaki" },
    { text: "A little progress each day adds up to big results.", author: "Daily Reminder" },
    { text: "Stay patient and trust your journey.", author: "Daily Reminder" },
    { text: "Focus on being better than you were yesterday.", author: "Daily Reminder" },
    { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
    { text: "One day or day one. You decide.", author: "Daily Reminder" }
];

function displayDailyQuote() {
    const today = new Date();
    const dayNumber = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
    const quote = quotes[dayNumber % quotes.length];
    dailyQuote.textContent = quote.text;
    quoteAuthor.textContent = "- " + quote.author;
}

// ======================================
// 6. TASK MANAGEMENT
// ======================================
function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name: taskText,
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dueDateInput.value,
        notes: notesInput.value.trim(),
        completed: false
    });

    taskInput.value = "";
    dueDateInput.value = "";
    notesInput.value = "";
    saveTasks();
    renderTasks();
}

function openEditModal(task) {
    editingTaskId = task.id;
    editTaskName.value = task.name;
    editCategory.value = task.category;
    editPriority.value = task.priority;
    editDueDate.value = task.dueDate || "";
    editNotes.value = task.notes || "";
    editModal.style.display = "flex";
}

function closeEditModal() {
    editModal.style.display = "none";
    editingTaskId = null;
}

function saveEditedTask() {
    const newName = editTaskName.value.trim();
    if (!newName) {
        alert("Task name cannot be empty!");
        return;
    }
    const task = tasks.find(item => item.id === editingTaskId);
    if (!task) return closeEditModal();

    task.name = newName;
    task.category = editCategory.value;
    task.priority = editPriority.value;
    task.dueDate = editDueDate.value;
    task.notes = editNotes.value.trim();
    saveTasks();
    closeEditModal();
    renderTasks();
}

function logTaskCompletion(taskId) {
    const today = getTodayDate();
    const alreadyLogged = taskCompletionLog.some(entry => entry.taskId === taskId && entry.date === today);
    if (!alreadyLogged) {
        taskCompletionLog.push({ taskId, date: today });
        saveTaskLog();
    }
}

function renderTasks() {
    taskList.innerHTML = "";
    const searchText = searchInput.value.toLowerCase();

    const visibleTasks = tasks.filter(task => {
        const matchesSearch = task.name.toLowerCase().includes(searchText) ||
            (task.notes || "").toLowerCase().includes(searchText);
        const matchesFilter = currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "today" && task.dueDate === getTodayDate());
        return matchesSearch && matchesFilter;
    });

    if (visibleTasks.length === 0) {
        emptyMessage.textContent = tasks.length === 0
            ? "No tasks yet. Add your first task! 🌷"
            : searchText !== ""
                ? "No matching tasks found. Try another search!"
                : "No tasks in this category!";
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }

    visibleTasks.forEach(task => {
        const li = document.createElement("li");
        if (task.completed) li.classList.add("completed");

        const details = document.createElement("div");
        details.classList.add("task-details");

        const name = document.createElement("span");
        name.textContent = task.name;
        details.appendChild(name);

        if (task.notes && task.notes.trim()) {
            const notes = document.createElement("p");
            notes.classList.add("task-notes");
            notes.textContent = task.notes;
            details.appendChild(notes);
        }

        const category = document.createElement("small");
        category.textContent = task.category;
        category.classList.add("category-label");

        const priority = document.createElement("small");
        priority.textContent = task.priority + " Priority";
        priority.classList.add("priority-label", task.priority.toLowerCase());

        const dateLabel = document.createElement("small");
        dateLabel.classList.add("due-date-label");
        if (!task.dueDate) {
            dateLabel.textContent = "No due date";
            dateLabel.classList.add("no-due-date");
        } else {
            const today = getTodayDate();
            const formattedDate = formatDate(task.dueDate);
            if (task.completed) {
                dateLabel.textContent = "✓ Completed · Due: " + formattedDate;
                dateLabel.classList.add("date-completed");
            } else if (task.dueDate < today) {
                dateLabel.textContent = "Overdue · " + formattedDate;
                dateLabel.classList.add("overdue");
            } else if (task.dueDate === today) {
                dateLabel.textContent = "Due today! · " + formattedDate;
                dateLabel.classList.add("due-today");
            } else {
                dateLabel.textContent = "Upcoming · " + formattedDate;
                dateLabel.classList.add("upcoming");
            }
        }

        const completeBtn = document.createElement("button");
        completeBtn.textContent = "✓";
        completeBtn.title = task.completed ? "Mark as pending" : "Complete task";
        completeBtn.addEventListener("click", () => {
            task.completed = !task.completed;
            if (task.completed) logTaskCompletion(task.id);
            saveTasks();
            renderTasks();
            renderInsights();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => openEditModal(task));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            renderTasks();
            renderInsights();
        });

        details.append(category, priority, dateLabel);
        li.append(details, completeBtn, editBtn, deleteBtn);
        taskList.appendChild(li);
    });
    updateCounts();
}

function updateCounts() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    progressPercent.textContent = percentage + "%";
    progressRing.style.setProperty("--progress", percentage + "%");
}

// ======================================
// 7. HABIT TRACKER
// ======================================
function selectedDays(container) {
    return Array.from(container.querySelectorAll('input[type="checkbox"]:checked'))
        .map(input => Number(input.value));
}

function addHabit() {
    const name = habitNameInput.value.trim();
    const days = selectedDays(habitDayPicker);
    if (!name) {
        alert("Please enter a habit name!");
        return;
    }
    if (days.length === 0) {
        alert("Please choose at least one day for this habit!");
        return;
    }
    habits.push({ id: Date.now(), name, days, completions: [] });
    habitNameInput.value = "";
    habitDayPicker.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.checked = Number(input.value) >= 1 && Number(input.value) <= 5;
    });
    saveHabits();
    renderHabits();
    renderInsights();
}

function renderHabits() {
    habitList.innerHTML = "";
    const today = getTodayDate();
    const weekday = new Date().getDay();
    habitDateLabel.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long", day: "numeric", month: "short"
    });

    const todaysHabits = habits.filter(habit => (habit.days || []).includes(weekday));
    emptyHabitMessage.style.display = todaysHabits.length === 0 ? "block" : "none";

    todaysHabits.forEach(habit => {
        const done = (habit.completions || []).includes(today);
        const card = document.createElement("div");
        card.className = "habit-item" + (done ? " habit-done" : "");

        const info = document.createElement("div");
        info.className = "habit-info";
        const title = document.createElement("strong");
        title.textContent = habit.name;
        const status = document.createElement("small");
        status.textContent = done ? "Completed today ✨" : "A little progress counts";
        info.append(title, status);

        const actions = document.createElement("div");
        actions.className = "habit-actions";
        const checkButton = document.createElement("button");
        checkButton.className = "habit-check";
        checkButton.textContent = done ? "✓ Done" : "Mark done";
        checkButton.setAttribute("aria-pressed", String(done));
        checkButton.addEventListener("click", () => {
            habit.completions = habit.completions || [];
            if (habit.completions.includes(today)) {
                habit.completions = habit.completions.filter(date => date !== today);
            } else {
                habit.completions.push(today);
            }
            saveHabits();
            renderHabits();
            renderInsights();
        });

        const editButton = document.createElement("button");
        editButton.className = "habit-edit";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => openHabitEdit(habit));

        const deleteButton = document.createElement("button");
        deleteButton.className = "habit-delete";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            habits = habits.filter(item => item.id !== habit.id);
            saveHabits();
            renderHabits();
            renderInsights();
        });

        actions.append(checkButton, editButton, deleteButton);
        card.append(info, actions);
        habitList.appendChild(card);
    });
}

function openHabitEdit(habit) {
    editingHabitId = habit.id;
    editHabitName.value = habit.name;
    editHabitDayPicker.querySelectorAll('input[type="checkbox"]').forEach(input => {
        input.checked = (habit.days || []).includes(Number(input.value));
    });
    habitEditModal.style.display = "flex";
}

function closeHabitEdit() {
    habitEditModal.style.display = "none";
    editingHabitId = null;
}

function saveHabitEdit() {
    const name = editHabitName.value.trim();
    const days = selectedDays(editHabitDayPicker);
    if (!name) return alert("Habit name cannot be empty!");
    if (days.length === 0) return alert("Choose at least one day!");
    const habit = habits.find(item => item.id === editingHabitId);
    if (!habit) return closeHabitEdit();
    habit.name = name;
    habit.days = days;
    saveHabits();
    closeHabitEdit();
    renderHabits();
    renderInsights();
}

// ======================================
// 8. STREAK AND WEEKLY SUMMARY
// ======================================
function getActivityDates() {
    const taskDates = taskCompletionLog.map(entry => entry.date);
    const habitDates = habits.flatMap(habit => habit.completions || []);
    return [...new Set([...taskDates, ...habitDates])].sort();
}

function calculateStreak() {
    const dates = getActivityDates();
    const dateSet = new Set(dates);
    const today = new Date();
    const todayKey = getTodayDate();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = dateToKey(yesterday);

    let cursor;
    if (dateSet.has(todayKey)) cursor = new Date(today);
    else if (dateSet.has(yesterdayKey)) cursor = yesterday;
    else return { current: 0, best: calculateBestStreak(dates) };

    let current = 0;
    while (dateSet.has(dateToKey(cursor))) {
        current++;
        cursor.setDate(cursor.getDate() - 1);
    }
    return { current, best: calculateBestStreak(dates) };
}

function calculateBestStreak(dates) {
    if (dates.length === 0) return 0;
    const dateSet = new Set(dates);
    let best = 0;
    dates.forEach(dateString => {
        const previous = new Date(dateString + "T00:00:00");
        previous.setDate(previous.getDate() - 1);
        if (dateSet.has(dateToKey(previous))) return;
        let run = 0;
        const cursor = new Date(dateString + "T00:00:00");
        while (dateSet.has(dateToKey(cursor))) {
            run++;
            cursor.setDate(cursor.getDate() + 1);
        }
        best = Math.max(best, run);
    });
    return best;
}

function renderInsights() {
    const streak = calculateStreak();
    document.getElementById("currentStreak").textContent = streak.current;
    document.getElementById("bestStreak").textContent = streak.best + (streak.best === 1 ? " day" : " days");
    document.getElementById("streakMessage").textContent = streak.current > 0
        ? "You're showing up consistently. Keep it going! ✨"
        : "Complete a task or habit today to start your streak.";

    const weekDates = getWeekDates();
    const weekStart = new Date(weekDates[0] + "T00:00:00");
    const weekEnd = new Date(weekDates[6] + "T00:00:00");
    document.getElementById("weekRange").textContent =
        formatDate(weekDates[0]) + " - " + formatDate(weekDates[6]);

    const weeklyTaskCount = taskCompletionLog.filter(entry => weekDates.includes(entry.date)).length;
    const weeklyHabitCount = habits.reduce((total, habit) => {
        return total + (habit.completions || []).filter(date => weekDates.includes(date)).length;
    }, 0);

    let scheduledHabitCount = 0;
    habits.forEach(habit => {
        (habit.days || []).forEach(day => {
            weekDates.forEach(dateString => {
                const date = new Date(dateString + "T00:00:00");
                if (date.getDay() === day && dateString <= getTodayDate()) scheduledHabitCount++;
            });
        });
    });

    const weeklyPercent = scheduledHabitCount === 0
        ? 0
        : Math.min(100, Math.round((weeklyHabitCount / scheduledHabitCount) * 100));

    document.getElementById("weeklyTasks").textContent = weeklyTaskCount;
    document.getElementById("weeklyHabits").textContent = weeklyHabitCount;
    document.getElementById("weeklyPercent").textContent = weeklyPercent + "%";
    document.getElementById("weeklyProgressBar").style.width = weeklyPercent + "%";
    document.getElementById("weeklyNote").textContent = scheduledHabitCount === 0
        ? "Add habits to see your weekly consistency."
        : "You've checked in on " + weeklyHabitCount + " of " + scheduledHabitCount + " scheduled habit days so far.";
}

// ======================================
// 9. EVENT LISTENERS
// ======================================
addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addTask();
});
saveEditBtn.addEventListener("click", saveEditedTask);
cancelEditBtn.addEventListener("click", closeEditModal);
editModal.addEventListener("click", event => {
    if (event.target === editModal) closeEditModal();
});

searchInput.addEventListener("input", renderTasks);
filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
    renderInsights();
});

addHabitBtn.addEventListener("click", addHabit);
habitNameInput.addEventListener("keydown", event => {
    if (event.key === "Enter") addHabit();
});
saveHabitEditBtn.addEventListener("click", saveHabitEdit);
cancelHabitEditBtn.addEventListener("click", closeHabitEdit);
habitEditModal.addEventListener("click", event => {
    if (event.target === habitEditModal) closeHabitEdit();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        if (editModal.style.display === "flex") closeEditModal();
        if (habitEditModal.style.display === "flex") closeHabitEdit();
    }
});

// ======================================
// 10. INITIAL DISPLAY
// ======================================
displayDailyQuote();
renderTasks();
renderHabits();
renderInsights();

// DYNAMIC GREETING
function updateGreeting() {
    const greetingElement = document.querySelector(".welcome h2");
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
        greetingElement.textContent = "Good Morning! ☀️";
    } 
    else if (hour >= 12 && hour < 17) {
        greetingElement.textContent = "Good Afternoon! 🌸";
    } 
    else {
        greetingElement.textContent = "Good Evening! 🌙";
    }
}

updateGreeting();
