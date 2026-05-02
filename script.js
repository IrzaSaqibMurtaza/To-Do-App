
const input = document.querySelector("input")
const add = document.querySelector(".addBtn")
const noTasks = document.querySelector(".no-tasks")
const tasks = document.querySelector(".tasks")
const count = document.querySelector(".items-count")
const tasksBox = document.querySelector(".tasks-box")

let tasksArr = []

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasksArr));
}

function loadTasks() {
    const data = localStorage.getItem("tasks");
   
    try {
        tasksArr = data ? JSON.parse(data) : [];
    } catch {
        console.error("Failed to parse data :")
        tasksArr = [];
    }
}

let currentFilter = "all";

const colors = ['#FAF28F', '#F68B81', '#71C1ED', '#ABCE80']

function hide(list) {
    noTasks.hidden = list.length !== 0;
}

function updateItemsCount() {
    const tasksLeft = tasksArr.filter((t) => t.done === false).length;
    count.textContent = `${tasksLeft} task${tasksLeft === 1 ? "" : "s"} left`;
}

function renderTasks(list) {
    tasks.innerHTML = "";

    list.forEach(tObj => {
        const task = document.createElement("li");
        task.classList.add("task")

        const checkbox = document.createElement("input")
        checkbox.type = "checkbox"

        const text = document.createElement("span")
        text.textContent = tObj.text

        const edit = document.createElement("button")
        const icon = document.createElement("img")
        icon.src = "img/compose.png"
        icon.alt = "editIcon"
        edit.append(icon)
        edit.classList.add("edit")

        edit.addEventListener("click", () => {
            if (task.querySelector("input[type='text']")) return;

            const editInput = document.createElement("input");
            editInput.style.flex = 1
            editInput.style.background = tObj.color
            editInput.type = "text";
            editInput.value = tObj.text
            text.replaceWith(editInput)

            editInput.focus();

            function save() {
                if (editInput.value.trim() === "") {
                    editInput.replaceWith(text);
                    return;
                }

                tObj.text = editInput.value;
                saveTasks();
                text.textContent = tObj.text
                editInput.replaceWith(text)
            }

            editInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") { save() };
            })

            editInput.addEventListener("blur", save)
        })

        const deleteBtn = document.createElement("button")
        deleteBtn.textContent = "x"
        deleteBtn.classList.add("delete")

        deleteBtn.addEventListener("click", () => {
            tasksArr = tasksArr.filter(task => task.id !== tObj.id);
            saveTasks();
            applyFilter();
        })

        task.append(checkbox, text, edit, deleteBtn);

        tasks.append(task);
        task.style.backgroundColor = tObj.color;

        checkbox.addEventListener("change", () => {
            tObj.done = checkbox.checked;
            saveTasks();
            applyFilter();
            updateItemsCount();
            text.style.textDecoration = checkbox.checked ? "line-through" : "none";
        })

        checkbox.checked = tObj.done;
        text.style.textDecoration = checkbox.checked ? "line-through" : "none";
    });

    updateItemsCount();
    hide(list);

}

function addTask() {
    if (input.value.trim() === "") return;

    const taskObj = {
        id: Date.now(),
        text: input.value,
        done: false,
        color: colors[Math.floor(Math.random() * colors.length)]
    };

    tasksArr.push(taskObj);
    saveTasks();
    applyFilter();
    input.value = "";
    tasksBox.scrollTop = tasksBox.scrollHeight;
}

add.addEventListener("click", addTask)

input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") { addTask() }
})

const all = document.querySelector(".All")
const toDo = document.querySelector(".ToDo")
const done = document.querySelector(".Done")

function setActive(filter) {
    [all, toDo, done].forEach((f) => f.classList.remove("active"));
    filter.classList.add("active");
}

function applyFilter() {
    switch (currentFilter) {
        case "toDo":
            renderTasks(tasksArr.filter((td) => td.done === false));
            break;
        case "done":
            renderTasks(tasksArr.filter((td) => td.done === true));
            break;
        default:
            renderTasks(tasksArr);
    }
}

all.classList.add("active")

all.addEventListener("click", () => {
    currentFilter = "all";
    setActive(all);
    applyFilter();
})

toDo.addEventListener("click", () => {
    currentFilter = "toDo";
    setActive(toDo);
    applyFilter();
})

done.addEventListener("click", () => {
    currentFilter = "done";
    setActive(done);
    applyFilter();
})

const clear = document.querySelector(".clear");

clear.addEventListener("click", () => {
    tasksArr = tasksArr.filter(deleted => deleted.done === false);
    saveTasks();
    applyFilter();
})

loadTasks();
applyFilter();
