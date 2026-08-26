/* ==========================================
   LOGIN
========================================== */

const loggedIn =
    localStorage.getItem("echoLoggedIn");

if (loggedIn !== "true") {
    window.location.href = "login.html";
}


const user =
    JSON.parse(
        localStorage.getItem("echoUser")
    );

if (!user) {
    window.location.href = "login.html";
}


/* ==========================================
   USER
========================================== */

document.getElementById("userName").textContent =
    user.name;

document.getElementById("topUserInitial").textContent =
    user.name.charAt(0).toUpperCase();


document.getElementById("profileInitial").textContent =
    user.name.charAt(0).toUpperCase();


/* ==========================================
   VARIABLES
========================================== */

let selectedPriority = "medium";

let editingTaskId = null;


/* ==========================================
   DATE
========================================== */

function getToday() {

    const date = new Date();

    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            date.getDate()
        ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function displayCurrentDate() {

    const date = new Date();

    document.getElementById(
        "currentDate"
    ).textContent =

        date.toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
}


displayCurrentDate();


/* ==========================================
   TASK STORAGE
========================================== */

function getTasks() {

    const allTasks =
        JSON.parse(
            localStorage.getItem("echoTasks")
        ) || [];


    return allTasks.filter(
        task =>
            task.userEmail === user.email
    );
}


function saveTasks(tasks) {

    const allTasks =
        JSON.parse(
            localStorage.getItem("echoTasks")
        ) || [];


    const otherUsers =
        allTasks.filter(
            task =>
                task.userEmail !== user.email
        );


    localStorage.setItem(
        "echoTasks",
        JSON.stringify([
            ...otherUsers,
            ...tasks
        ])
    );
}


/* ==========================================
   OPEN EDITOR
========================================== */

function openTaskEditor(task = null) {

    document
        .getElementById("taskModal")
        .classList.add("show");


    if (task) {

        editingTaskId =
            task.id;

        document.getElementById(
            "editorTitle"
        ).textContent =
            "Edit Task";


        document.getElementById(
            "taskTitle"
        ).value =
            task.title;


        document.getElementById(
            "taskDescription"
        ).value =
            task.description;


        document.getElementById(
            "taskDate"
        ).value =
            task.date;


        document.getElementById(
            "taskTime"
        ).value =
            task.time;


        document.getElementById(
            "taskCategory"
        ).value =
            task.category;


        document.getElementById(
            "taskImportant"
        ).checked =
            task.important;


        selectPriority(
            task.priority
        );

    } else {

        editingTaskId = null;

        document.getElementById(
            "editorTitle"
        ).textContent =
            "New Task";


        document.getElementById(
            "taskTitle"
        ).value = "";


        document.getElementById(
            "taskDescription"
        ).value = "";


        document.getElementById(
            "taskDate"
        ).value =
            getToday();


        document.getElementById(
            "taskTime"
        ).value = "";


        document.getElementById(
            "taskCategory"
        ).value =
            "personal";


        document.getElementById(
            "taskImportant"
        ).checked =
            false;


        selectPriority(
            "medium"
        );
    }
}


/* ==========================================
   CLOSE EDITOR
========================================== */

function closeTaskEditor() {

    document
        .getElementById("taskModal")
        .classList.remove("show");

    editingTaskId = null;
}


/* ==========================================
   PRIORITY
========================================== */

function selectPriority(priority) {

    selectedPriority =
        priority;


    document
        .querySelectorAll(
            ".priority-btn"
        )
        .forEach(button => {

            button.classList.remove(
                "active"
            );


            if (
                button.dataset.priority ===
                priority
            ) {

                button.classList.add(
                    "active"
                );
            }

        });
}


/* ==========================================
   SAVE TASK
========================================== */

function saveTask() {

    const title =
        document.getElementById(
            "taskTitle"
        ).value.trim();


    const description =
        document.getElementById(
            "taskDescription"
        ).value.trim();


    const date =
        document.getElementById(
            "taskDate"
        ).value;


    const time =
        document.getElementById(
            "taskTime"
        ).value;


    const category =
        document.getElementById(
            "taskCategory"
        ).value;


    const important =
        document.getElementById(
            "taskImportant"
        ).checked;


    if (!title) {

        alert(
            "Please enter a task."
        );

        return;
    }


    if (!date) {

        alert(
            "Please select a due date."
        );

        return;
    }


    let tasks =
        getTasks();


    /* EDIT */

    if (editingTaskId) {

        tasks =
            tasks.map(task => {

                if (
                    task.id ===
                    editingTaskId
                ) {

                    return {

                        ...task,

                        title,

                        description,

                        date,

                        time,

                        category,

                        priority:
                            selectedPriority,

                        important,

                        updatedAt:
                            new Date()
                                .toISOString()

                    };
                }


                return task;

            });

    }


    /* NEW */

    else {

        const newTask = {

            id:
                Date.now().toString(),

            userEmail:
                user.email,

            title,

            description,

            date,

            time,

            category,

            priority:
                selectedPriority,

            important,

            completed:
                false,

            createdAt:
                new Date()
                    .toISOString()

        };


        tasks.unshift(
            newTask
        );
    }


    saveTasks(tasks);


    closeTaskEditor();


    /*
        IMPORTANT:
        Update immediately.
    */

    renderTasks();


    showMessage(
        editingTaskId
            ? "✓ Task updated"
            : "✓ Task added"
    );
}


/* ==========================================
   COMPLETE TASK
========================================== */

function toggleTask(id) {

    let tasks =
        getTasks();


    tasks =
        tasks.map(task => {

            if (
                task.id === id
            ) {

                return {

                    ...task,

                    completed:
                        !task.completed,

                    completedAt:
                        !task.completed
                            ? new Date()
                                .toISOString()
                            : null

                };
            }


            return task;

        });


    saveTasks(tasks);


    renderTasks();
}


/* ==========================================
   DELETE
========================================== */

function deleteTask(id) {

    if (
        !confirm(
            "Delete this task?"
        )
    ) {

        return;
    }


    let tasks =
        getTasks();


    tasks =
        tasks.filter(
            task =>
                task.id !== id
        );


    saveTasks(tasks);


    renderTasks();


    showMessage(
        "Task deleted"
    );
}


/* ==========================================
   EDIT
========================================== */

function editTask(id) {

    const task =
        getTasks().find(
            task =>
                task.id === id
        );


    if (!task) {
        return;
    }


    openTaskEditor(task);
}


/* ==========================================
   RENDER
========================================== */

function renderTasks() {

    let tasks =
        getTasks();


    const search =
        document
            .getElementById(
                "searchInput"
            )
            .value
            .toLowerCase();


    const filter =
        document
            .getElementById(
                "filterSelect"
            )
            .value;


    const priorityFilter =
        document
            .getElementById(
                "priorityFilter"
            )
            .value;


    /* SEARCH */

    tasks =
        tasks.filter(task => {

            return (

                task.title
                    .toLowerCase()
                    .includes(search)

                ||

                task.description
                    .toLowerCase()
                    .includes(search)

            );

        });


    /* FILTER */

    if (
        filter === "today"
    ) {

        tasks =
            tasks.filter(
                task =>
                    task.date ===
                    getToday()
            );
    }


    if (
        filter === "pending"
    ) {

        tasks =
            tasks.filter(
                task =>
                    !task.completed
            );
    }


    if (
        filter === "completed"
    ) {

        tasks =
            tasks.filter(
                task =>
                    task.completed
            );
    }


    if (
        filter === "important"
    ) {

        tasks =
            tasks.filter(
                task =>
                    task.important
            );
    }


    /* PRIORITY */

    if (
        priorityFilter !== "all"
    ) {

        tasks =
            tasks.filter(
                task =>
                    task.priority ===
                    priorityFilter
            );
    }


    /* SORT */

    tasks.sort((a, b) => {

        if (
            a.completed !==
            b.completed
        ) {

            return a.completed
                ? 1
                : -1;
        }


        if (
            a.important !==
            b.important
        ) {

            return a.important
                ? -1
                : 1;
        }


        return (
            new Date(
                a.date +
                "T" +
                (
                    a.time ||
                    "23:59"
                )
            )

            -

            new Date(
                b.date +
                "T" +
                (
                    b.time ||
                    "23:59"
                )
            )
        );

    });


    const today =
        tasks.filter(
            task =>
                task.date ===
                getToday()
        );


    const upcoming =
        tasks.filter(
            task =>
                task.date >
                getToday()
        );


    const todayList =
        document.getElementById(
            "todayTasksList"
        );


    const upcomingList =
        document.getElementById(
            "upcomingTasksList"
        );


    todayList.innerHTML = "";


    upcomingList.innerHTML = "";


    today.forEach(task => {

        todayList.innerHTML +=
            createTaskCard(task);

    });


    upcoming.forEach(task => {

        upcomingList.innerHTML +=
            createTaskCard(task);

    });


    /*
        Counts
    */

    document.getElementById(
        "todayTaskCount"
    ).textContent =
        today.length;


    /*
        Statistics use ALL tasks,
        not filtered tasks.
    */

    updateStatistics();


    /*
        Empty state
    */

    const empty =
        document.getElementById(
            "emptyState"
        );


    if (
        today.length === 0 &&
        upcoming.length === 0
    ) {

        empty.style.display =
            "block";

    } else {

        empty.style.display =
            "none";
    }
}


/* ==========================================
   STATISTICS
========================================== */

function updateStatistics() {

    const tasks =
        getTasks();


    const total =
        tasks.length;


    const completed =
        tasks.filter(
            task =>
                task.completed
        ).length;


    const pending =
        total -
        completed;


    const important =
        tasks.filter(
            task =>
                task.important &&
                !task.completed
        ).length;


    document.getElementById(
        "totalTasks"
    ).textContent =
        total;


    document.getElementById(
        "pendingTasks"
    ).textContent =
        pending;


    document.getElementById(
        "completedTasks"
    ).textContent =
        completed;


    document.getElementById(
        "importantTasks"
    ).textContent =
        important;
}


/* ==========================================
   TASK CARD
========================================== */

function createTaskCard(task) {

    const date =
        new Date(
            task.date +
            "T00:00:00"
        );


    const formattedDate =
        date.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short"
            }
        );


    const priorityNames = {

        high: "🔴 High",

        medium: "🟡 Medium",

        low: "🟢 Low"

    };


    return `

        <article
            class="task-card
            ${task.completed
                ? "completed"
                : ""}"
        >

            <button
                class="task-checkbox"
                onclick="
                    toggleTask(
                        '${task.id}'
                    )
                "
            >

                ${
                    task.completed
                        ? "✓"
                        : ""
                }

            </button>


            <div class="task-info">

                <div class="task-title">

                    ${
                        task.important
                            ? `
                                <span
                                    class="important-star"
                                >
                                    ⭐
                                </span>
                              `
                            : ""
                    }

                    ${escapeHTML(
                        task.title
                    )}

                </div>


                ${
                    task.description
                        ? `
                            <div
                                class="task-description"
                            >
                                ${escapeHTML(
                                    task.description
                                )}
                            </div>
                          `
                        : ""
                }


                <div class="task-meta">

                    <span>
                        📅 ${formattedDate}
                    </span>


                    ${
                        task.time
                            ? `
                                <span>
                                    ⏰ ${task.time}
                                </span>
                              `
                            : ""
                    }


                    <span
                        class="category-tag"
                    >
                        ${task.category}
                    </span>


                    <span
                        class="
                            priority-tag
                            priority-${task.priority}
                        "
                    >
                        ${priorityNames[
                            task.priority
                        ]}
                    </span>

                </div>

            </div>


            <div class="task-actions">

                <button
                    onclick="
                        editTask(
                            '${task.id}'
                        )
                    "
                    title="Edit"
                >
                    ✏️
                </button>


                <button
                    onclick="
                        deleteTask(
                            '${task.id}'
                        )
                    "
                    title="Delete"
                >
                    🗑️
                </button>

            </div>

        </article>

    `;
}


/* ==========================================
   TODAY
========================================== */

function goToday() {

    document.getElementById(
        "filterSelect"
    ).value = "today";


    renderTasks();
}


/* ==========================================
   SEARCH
========================================== */

document
    .getElementById(
        "searchInput"
    )
    .addEventListener(
        "input",
        renderTasks
    );


document
    .getElementById(
        "filterSelect"
    )
    .addEventListener(
        "change",
        renderTasks
    );


document
    .getElementById(
        "priorityFilter"
    )
    .addEventListener(
        "change",
        renderTasks
    );


/* ==========================================
   ESCAPE HTML
========================================== */

function escapeHTML(text) {

    return text

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


/* ==========================================
   MESSAGE
========================================== */

function showMessage(text) {

    const message =
        document.createElement(
            "div"
        );


    message.textContent = text;


    Object.assign(
        message.style,
        {

            position: "fixed",

            bottom: "25px",

            right: "25px",

            background: "#29372c",

            color: "white",

            padding: "12px 18px",

            borderRadius: "10px",

            fontSize: "12px",

            zIndex: "9999",

            boxShadow:
                "0 10px 30px rgba(0,0,0,0.15)"

        }
    );


    document.body.appendChild(
        message
    );


    setTimeout(() => {

        message.style.opacity =
            "0";

        message.style.transition =
            "opacity 0.3s";


        setTimeout(() => {

            message.remove();

        }, 300);

    }, 1500);
}


/* ==========================================
   INITIAL LOAD
========================================== */

document.getElementById(
    "taskDate"
).value = getToday();


renderTasks();
const addTaskButton =
    document.getElementById("addTaskButton");

if (addTaskButton) {

    addTaskButton.addEventListener("click", function () {

        openTaskEditor();

    });

}