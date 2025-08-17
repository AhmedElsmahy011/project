(function () {
    const state = {
        viewDate: new Date(),
    };

    const calGrid = () => document.getElementById("calGrid");
    const monthLabel = () => document.getElementById("monthLabel");
    const modal = () => document.getElementById("modal");
    const modalTitle = () => document.getElementById("modalTitle");
    const modalBody = () => document.getElementById("modalBody");

    function formatYMD(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${ y } -${ m } -${ day }`;
    }

    function getMonthMatrix(date) {
        const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
        const startDay = firstOfMonth.getDay();
        const start = new Date(firstOfMonth);
        start.setDate(firstOfMonth.getDate() - startDay);

        const cells = [];
        for (let i = 0; i < 42; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            cells.push(d);
        }
        return cells;
    }

    function loadTasksByDate() {
        const raw = localStorage.getItem("tasks");
        const tasks = Array.isArray(JSON.parse(raw || "[]")) ? JSON.parse(raw || "[]") : [];
        const map = {};
        tasks.forEach(t => {
            if (!t || !t.date || !t.title) return;
            const key = t.date;
            (map[key] ||= []).push({
                id: t.id,
                title: t.title,
                desc: t.desc || "",
                date: t.date,
            });
        });
        return map;
    }

    function render() {
        const grid = calGrid();
        grid.innerHTML = "";

        const view = state.viewDate;
        const month = view.getMonth();
        const year = view.getFullYear();

     
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        monthLabel().textContent = `${ monthNames[month] } ${ year }`;

        const cells = getMonthMatrix(view);
        const todayStr = formatYMD(new Date());
        const tasksByDate = loadTasksByDate();

        cells.forEach(d => {
            const cell = document.createElement("div");
            cell.className = "day";
            if (d.getMonth() !== month) cell.classList.add("outside");
            if (formatYMD(d) === todayStr) cell.classList.add("today");

            const dateEl = document.createElement("div");
            dateEl.className = "date";
            dateEl.textContent = d.getDate();

            const eventsEl = document.createElement("div");
            eventsEl.className = "events";

            const key = formatYMD(d);
            const items = tasksByDate[key] || [];

            items.slice(0, 2).forEach(item => {
                const e = document.createElement("div");
                e.className = "event";
                e.title = item.title; 
                e.textContent = item.title;
                eventsEl.appendChild(e);
            });

            if (items.length > 2) {
                const more = document.createElement("div");
                more.className = "more";
                more.textContent =` +${ items.length - 2 } more`;
                eventsEl.appendChild(more);
            }

            cell.appendChild(dateEl);
            cell.appendChild(eventsEl);

            cell.addEventListener("click", () => openModalForDate(key, d, items));

            grid.appendChild(cell);
        });
    }

    function openModalForDate(key, dateObj, items) {
        modalTitle().textContent = `Tasks — ${ key }`;
        modalBody().innerHTML = "";

        if (!items || items.length === 0) {
            modalBody().innerHTML = "<p>No tasks for this day</P>"
        } else {
            const ul = document.createElement("ul");
            ul.className = "modal-list";
            items.forEach(item => {
                const li = document.createElement("li");
                li.className = "modal-item";
                li.innerHTML = `
          <div class="title">${item.title}</div>
          <div class="desc">${item.desc ? item.desc : ""}</div>
        `;
                ul.appendChild(li);
            });
            modalBody().appendChild(ul);
        }

        modal().classList.add("show");
        modal().setAttribute("aria-hidden", "false");
    }

    function closeModal() {
        modal().classList.remove("show");
        modal().setAttribute("aria-hidden", "true");
    }

    function go(deltaMonths) {
        const d = state.viewDate;
        state.viewDate = new Date(d.getFullYear(), d.getMonth() + deltaMonths, 1);
        render();
    }


    document.addEventListener("DOMContentLoaded", () => {
        document.getElementById("prevBtn").addEventListener("click", () => go(-1));
        document.getElementById("nextBtn").addEventListener("click", () => go(1));
        document.getElementById("closeModal").addEventListener("click", closeModal);
        modal().addEventListener("click", (e) => {
            if (e.target.classList.contains("modal-backdrop")) closeModal();
        });
        render();
    });
})();