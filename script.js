//this is my script.js that contains all the JavaScript code for the student course manager application.
//  It handles state management, event binding, rendering, and persistence using localStorage.
//  The code is organized into sections for theme handling, bootstrapping, event binding, rendering different parts of the UI, and utility functions.
const STORAGE_KEY = "techskillup-course-tracker";

const initialState = {
    studentName: "TechSkillUp Student",
    studyGoal: "Complete every assignment before the deadline.",
    selectedCourseId: "course-1",
    filter: "all",
    searchTerm: "",
    courses: [
        {
            id: "course-1",
            title: "Frontend Foundations",
            instructor: "Amina Yusuf",
            schedule: "Mon / Wed 10:00 AM",
            status: "active",
            color: "#4f46e5",
            notes: "Focus on semantic HTML, responsive CSS, and DOM events.",
            tasks: [
                { id: "task-1", title: "Build the HTML skeleton", dueDate: "", priority: "high", description: "Create base layout using semantic elements.", completed: true },
                { id: "task-2", title: "Style with CSS variables", dueDate: "", priority: "medium", description: "Set up the design token system.", completed: false }
            ]
        }
    ]
};

let state = loadState();

//  DOM refs //
const el = {
    welcomeHeading:      document.querySelector("#welcomeHeading"),
    focusMessage:        document.querySelector("#focusMessage"),
    courseList:          document.querySelector("#courseList"),
    taskList:            document.querySelector("#taskList"),
    deadlineList:        document.querySelector("#deadlineList"),
    addCourseBtn:        document.querySelector("#addCourseBtn"),
    quickAddCourseBtn:   document.querySelector("#quickAddCourseBtn"),
    quickAddTaskBtn:     document.querySelector("#quickAddTaskBtn"),
    heroAddTaskBtn:      document.querySelector("#heroAddTaskBtn"),
    jumpToPlannerBtn:    document.querySelector("#jumpToPlannerBtn"),
    courseSearch:        document.querySelector("#courseSearch"),
    filterButtons:       document.querySelectorAll("[data-filter]"),
    navButtons:          document.querySelectorAll("[data-section-link]"),
    settingsForm:        document.querySelector("#settingsForm"),
    studentName:         document.querySelector("#studentName"),
    studyGoal:           document.querySelector("#studyGoal"),
    resetDataBtn:        document.querySelector("#resetDataBtn"),
    themeToggleBtn:      document.querySelector("#themeToggleBtn"),
    themeIcon:           document.querySelector("#themeIcon"),

    // Course detail
    editCourseBtn:       document.querySelector("#editCourseBtn"),
    addTaskBtn:          document.querySelector("#addTaskBtn"),
    deleteCourseBtn:     document.querySelector("#deleteCourseBtn"),
    detailTitle:         document.querySelector("#detailTitle"),
    detailInstructor:    document.querySelector("#detailInstructor"),
    detailSchedule:      document.querySelector("#detailSchedule"),
    detailProgressLabel: document.querySelector("#detailProgressLabel"),
    detailProgressBar:   document.querySelector("#detailProgressBar"),
    detailNotes:         document.querySelector("#detailNotes"),
    courseDetailEmpty:   document.querySelector("#courseDetailEmpty"),
    courseDetailContent: document.querySelector("#courseDetailContent"),

    // Stats
    statCourses:   document.querySelector("#statCourses"),
    statPending:   document.querySelector("#statPending"),
    statCompleted: document.querySelector("#statCompleted"),
    statProgress:  document.querySelector("#statProgress"),

    // Course modal
    courseModal:         document.querySelector("#courseModal"),
    courseModalTitle:    document.querySelector("#courseModalTitle"),
    courseForm:          document.querySelector("#courseForm"),
    courseId:            document.querySelector("#courseId"),
    courseTitle:         document.querySelector("#courseTitle"),
    courseInstructor:    document.querySelector("#courseInstructor"),
    courseSchedule:      document.querySelector("#courseSchedule"),
    courseStatus:        document.querySelector("#courseStatus"),
    courseColor:         document.querySelector("#courseColor"),
    courseNotes:         document.querySelector("#courseNotes"),
    closeCourseModalBtn: document.querySelector("#closeCourseModalBtn"),
    cancelCourseBtn:     document.querySelector("#cancelCourseBtn"),

    // Task modal
    taskModal:          document.querySelector("#taskModal"),
    taskModalTitle:     document.querySelector("#taskModalTitle"),
    taskForm:           document.querySelector("#taskForm"),
    taskId:             document.querySelector("#taskId"),
    taskCourseId:       document.querySelector("#taskCourseId"),
    taskTitle:          document.querySelector("#taskTitle"),
    taskDueDate:        document.querySelector("#taskDueDate"),
    taskPriority:       document.querySelector("#taskPriority"),
    taskDescription:    document.querySelector("#taskDescription"),
    closeTaskModalBtn:  document.querySelector("#closeTaskModalBtn"),
    cancelTaskBtn:      document.querySelector("#cancelTaskBtn"),

    // Templates
    courseCardTemplate:   document.querySelector("#courseCardTemplate"),
    taskItemTemplate:     document.querySelector("#taskItemTemplate"),
    deadlineItemTemplate: document.querySelector("#deadlineItemTemplate")
};

//  Theme  //
function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    el.themeIcon.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("theme", isDark ? "dark" : "light");
}

// Load saved theme preference
const savedTheme = localStorage.getItem("theme");
applyTheme(savedTheme === "dark");

el.themeToggleBtn.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark");
    applyTheme(isDark);
});

//  Boot  //
render();
bindEvents();

//  Events //
function bindEvents() {
    el.addCourseBtn.addEventListener("click",      () => openCourseModal());
    el.quickAddCourseBtn.addEventListener("click", () => openCourseModal());
    el.quickAddTaskBtn.addEventListener("click",   () => openTaskModal());
    el.heroAddTaskBtn.addEventListener("click",    () => openTaskModal());

    el.jumpToPlannerBtn.addEventListener("click", () => {
        document.querySelector("#planner")?.scrollIntoView({ behavior: "smooth" });
    });

    el.courseSearch.addEventListener("input", (e) => {
        state.searchTerm = e.target.value.trim().toLowerCase();
        render();
    });

    el.filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.filter = btn.dataset.filter;
            el.filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
            persistState();
            renderCourses();
        });
    });

    el.navButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            el.navButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
            document.querySelector("#" + btn.dataset.sectionLink)?.scrollIntoView({ behavior: "smooth" });
        });
    });

    el.editCourseBtn.addEventListener("click", () => {
        const course = state.courses.find((c) => c.id === state.selectedCourseId);
        if (course) openCourseModal(course);
    });

    el.addTaskBtn.addEventListener("click", () => openTaskModal());

    el.deleteCourseBtn.addEventListener("click", () => {
        if (!state.selectedCourseId) return;
        if (!confirm("Delete this course and all its tasks?")) return;
        state.courses = state.courses.filter((c) => c.id !== state.selectedCourseId);
        state.selectedCourseId = state.courses[0]?.id || null;
        persistState();
        render();
    });

    el.settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.studentName = el.studentName.value.trim();
        state.studyGoal   = el.studyGoal.value.trim();
        persistState();
        renderSummary();
    });

    el.resetDataBtn.addEventListener("click", () => {
        if (!confirm("Reset to demo data? This cannot be undone.")) return;
        state = structuredClone(initialState);
        persistState();
        render();
    });

    el.courseForm.addEventListener("submit", handleCourseSubmit);
    el.taskForm.addEventListener("submit", handleTaskSubmit);

    el.closeCourseModalBtn.addEventListener("click", () => el.courseModal.close());
    el.cancelCourseBtn.addEventListener("click",     () => el.courseModal.close());
    el.closeTaskModalBtn.addEventListener("click",   () => el.taskModal.close());
    el.cancelTaskBtn.addEventListener("click",       () => el.taskModal.close());

    el.courseModal.addEventListener("click", (e) => { if (e.target === el.courseModal) el.courseModal.close(); });
    el.taskModal.addEventListener("click",   (e) => { if (e.target === el.taskModal)   el.taskModal.close(); });
}

//  Render //
function render() {
    ensureSelectedCourse();
    renderSummary();
    renderSettings();
    renderCourses();
    renderSelectedCourse();
    renderDeadlines();
}

function ensureSelectedCourse() {
    if (!state.courses.length) { state.selectedCourseId = null; return; }
    const exists = state.courses.find((c) => c.id === state.selectedCourseId);
    if (!exists) state.selectedCourseId = state.courses[0].id;
}

//  Summary stats //
function renderSummary() {
    const allTasks  = state.courses.flatMap((c) => c.tasks);
    const pending   = allTasks.filter((t) => !t.completed).length;
    const completed = allTasks.filter((t) => t.completed).length;
    const avgProgress = state.courses.length
        ? Math.round(state.courses.reduce((sum, c) => sum + getCourseProgress(c), 0) / state.courses.length)
        : 0;

    el.statCourses.textContent   = state.courses.length;
    el.statPending.textContent   = pending;
    el.statCompleted.textContent = completed;
    el.statProgress.textContent  = avgProgress + "%";

    el.welcomeHeading.textContent = state.studentName
        ? `Welcome back, ${state.studentName.split(" ")[0]}`
        : "Welcome back";

    const selected = state.courses.find((c) => c.id === state.selectedCourseId);
    el.focusMessage.textContent = selected
        ? `${selected.title} — ${getCourseProgress(selected)}% complete · ${selected.tasks.filter((t) => !t.completed).length} tasks left`
        : "Select a course to see progress, tasks, and deadlines.";
}

//  Settings //
function renderSettings() {
    el.studentName.value = state.studentName || "";
    el.studyGoal.value   = state.studyGoal   || "";
}

//  Courses 
function renderCourses() {
    const filtered = state.courses.filter((c) => matchesCourseFilter(c) && matchesSearch(c));

    if (!filtered.length) {
        el.courseList.innerHTML = `<div class="empty-state is-visible"><div class="empty-icon">📭</div><h4>No matching courses</h4><p>Adjust your search or add a new course.</p></div>`;
        return;
    }

    const fragment = document.createDocumentFragment();

    filtered.forEach((course) => {
        const node     = el.courseCardTemplate.content.firstElementChild.cloneNode(true);
        const btn      = node.querySelector(".course-card-button");
        const progress = getCourseProgress(course);
        const colorEl  = node.querySelector(".course-card-color");

        node.classList.toggle("is-selected", course.id === state.selectedCourseId);
        colorEl.style.background = course.color || "var(--brand)";

        btn.addEventListener("click", () => {
            state.selectedCourseId = course.id;
            persistState();
            render();
        });

        node.querySelector(".course-name").textContent        = course.title;
        node.querySelector(".course-instructor").textContent  = course.instructor || "";
        node.querySelector(".course-schedule").textContent    = course.schedule   || "";
        node.querySelector(".mini-progress-fill").style.width = `${progress}%`;

        fragment.appendChild(node);
    });

    el.courseList.replaceChildren(fragment);
}

//  Course detail //
function renderSelectedCourse() {
    const course  = state.courses.find((c) => c.id === state.selectedCourseId);
    const isEmpty = !course;

    el.courseDetailEmpty.classList.toggle("is-visible", isEmpty);
    el.courseDetailContent.classList.toggle("is-visible", !isEmpty);
    el.editCourseBtn.disabled = isEmpty;

    if (!course) { el.detailTitle.textContent = "Choose a course"; return; }

    const progress = getCourseProgress(course);
    el.detailTitle.textContent         = course.title;
    el.detailInstructor.textContent    = course.instructor || "No instructor";
    el.detailSchedule.textContent      = course.schedule   || "No schedule";
    el.detailProgressLabel.textContent = progress + "%";
    el.detailProgressBar.style.width   = progress + "%";
    el.detailNotes.textContent         = course.notes || "";
    el.detailNotes.style.display       = course.notes ? "block" : "none";

    renderTasks(course);
}

//  Tasks //
function renderTasks(course) {
    if (!course.tasks.length) {
        el.taskList.innerHTML = `<div class="empty-state is-visible"><div class="empty-icon">✅</div><h4>No tasks yet</h4><p>Add an assignment to track your progress.</p></div>`;
        return;
    }

    const fragment = document.createDocumentFragment();

    course.tasks.forEach((task) => {
        const node = el.taskItemTemplate.content.firstElementChild.cloneNode(true);

        node.classList.toggle("is-complete", task.completed);

        const checkbox = node.querySelector(".task-checkbox");
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(course.id, task.id));

        node.querySelector(".task-title").textContent       = task.title;
        node.querySelector(".task-description").textContent = task.description || "";
        node.querySelector(".task-description").style.display = task.description ? "block" : "none";

        const dueEl = node.querySelector(".task-due");
        dueEl.textContent   = task.dueDate ? formatDate(task.dueDate) : "";
        dueEl.style.display = task.dueDate ? "inline" : "none";

        const badge = node.querySelector(".priority-badge");
        badge.textContent      = task.priority;
        badge.dataset.priority = task.priority;

        node.querySelector(".edit-task-btn").addEventListener("click",   () => openTaskModal(course.id, task));
        node.querySelector(".delete-task-btn").addEventListener("click", () => deleteTask(course.id, task.id));

        fragment.appendChild(node);
    });

    el.taskList.replaceChildren(fragment);
}

//  Deadlines //
function renderDeadlines() {
    const items = [];

    state.courses.forEach((course) => {
        course.tasks.forEach((task) => {
            if (task.dueDate && !task.completed) items.push({ task, course });
        });
    });

    items.sort((a, b) => new Date(a.task.dueDate) - new Date(b.task.dueDate));

    if (!items.length) {
        el.deadlineList.innerHTML = `<div class="empty-state is-visible"><div class="empty-icon">🗓</div><h4>No upcoming deadlines</h4><p>Tasks with due dates will appear here.</p></div>`;
        return;
    }

    const fragment = document.createDocumentFragment();

    items.slice(0, 8).forEach(({ task, course }) => {
        const node = el.deadlineItemTemplate.content.firstElementChild.cloneNode(true);
        node.querySelector(".deadline-dot").style.background   = course.color || "var(--brand)";
        node.querySelector(".deadline-task").textContent        = task.title;
        node.querySelector(".deadline-course").textContent      = course.title;
        node.querySelector(".deadline-date").textContent        = formatDate(task.dueDate);
        fragment.appendChild(node);
    });

    el.deadlineList.replaceChildren(fragment);
}

// Modals //
function openCourseModal(course = null) {
    el.courseModalTitle.textContent = course ? "Edit course" : "New course";
    el.courseId.value               = course?.id          || "";
    el.courseTitle.value            = course?.title       || "";
    el.courseInstructor.value       = course?.instructor  || "";
    el.courseSchedule.value         = course?.schedule    || "";
    el.courseStatus.value           = course?.status      || "active";
    el.courseColor.value            = course?.color       || "#4f46e5";
    el.courseNotes.value            = course?.notes       || "";
    el.courseModal.showModal();
    el.courseTitle.focus();
}

function openTaskModal(courseId = null, task = null) {
    const resolvedCourseId = courseId || state.selectedCourseId;
    if (!resolvedCourseId) { alert("Please select a course first."); return; }

    el.taskModalTitle.textContent   = task ? "Edit task" : "New task";
    el.taskId.value                 = task?.id          || "";
    el.taskCourseId.value           = resolvedCourseId;
    el.taskTitle.value              = task?.title       || "";
    el.taskDueDate.value            = task?.dueDate     || "";
    el.taskPriority.value           = task?.priority    || "medium";
    el.taskDescription.value        = task?.description || "";
    el.taskModal.showModal();
    el.taskTitle.focus();
}

 //Form handlers//
function handleCourseSubmit(e) {
    e.preventDefault();

    const courseId       = el.courseId.value || createId("course");
    const existingCourse = state.courses.find((c) => c.id === courseId);

    const nextCourse = {
        id:         courseId,
        title:      el.courseTitle.value.trim(),
        instructor: el.courseInstructor.value.trim(),
        schedule:   el.courseSchedule.value.trim(),
        status:     el.courseStatus.value,
        color:      el.courseColor.value,
        notes:      el.courseNotes.value.trim(),
        tasks:      existingCourse?.tasks || []
    };

    if (existingCourse) {
        Object.assign(existingCourse, nextCourse);
    } else {
        state.courses.unshift(nextCourse);
    }

    state.selectedCourseId = courseId;
    el.courseModal.close();
    persistState();
    render();
}

function handleTaskSubmit(e) {
    e.preventDefault();

    const course = state.courses.find((c) => c.id === el.taskCourseId.value);
    if (!course) return;

    const taskId       = el.taskId.value || createId("task");
    const existingTask = course.tasks.find((t) => t.id === taskId);

    const nextTask = {
        id:          taskId,
        title:       el.taskTitle.value.trim(),
        dueDate:     el.taskDueDate.value,
        priority:    el.taskPriority.value,
        description: el.taskDescription.value.trim(),
        completed:   existingTask?.completed || false
    };

    if (existingTask) {
        Object.assign(existingTask, nextTask);
    } else {
        course.tasks.push(nextTask);
    }

    state.selectedCourseId = course.id;
    el.taskModal.close();
    persistState();
    render();
}

function toggleTask(courseId, taskId) {
    const course = state.courses.find((c) => c.id === courseId);
    const task   = course?.tasks.find((t) => t.id === taskId);
    if (!task) return;
    task.completed = !task.completed;
    persistState();
    render();
}

function deleteTask(courseId, taskId) {
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return;
    course.tasks = course.tasks.filter((t) => t.id !== taskId);
    persistState();
    render();
}

// persistence and utils //
function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(initialState);
    try {
        return { ...structuredClone(initialState), ...JSON.parse(saved) };
    } catch {
        return structuredClone(initialState);
    }
}

function persistState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCourseProgress(course) {
    if (!course.tasks.length) return course.status === "completed" ? 100 : 0;
    const done = course.tasks.filter((t) => t.completed).length;
    return Math.round((done / course.tasks.length) * 100);
}

function matchesCourseFilter(course) {
    return state.filter === "all" || course.status === state.filter;
}

function matchesSearch(course) {
    if (!state.searchTerm) return true;
    const haystack = [
        course.title, course.instructor, course.schedule, course.notes,
        ...course.tasks.map((t) => `${t.title} ${t.description}`)
    ].join(" ").toLowerCase();
    return haystack.includes(state.searchTerm);
}

function createId(prefix) {
    return `${prefix}-${crypto.randomUUID()}`;
}

function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function populateCourseOptions() {
    // reserved for future use
}
