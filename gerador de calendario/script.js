let selectedDate = null;
const events = [];

document.addEventListener("DOMContentLoaded", () => {
  const monthSelect = document.getElementById("monthSelect");
  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  months.forEach((m, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = m;
    monthSelect.appendChild(opt);
  });

  document.getElementById("generateBtn").addEventListener("click", renderCalendar);
  document.getElementById("exportBtn").addEventListener("click", exportICS);
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("saveEventBtn").addEventListener("click", saveEvent);

  monthSelect.value = new Date().getMonth();
  document.getElementById("yearInput").value = new Date().getFullYear();
  renderCalendar();
});

function renderCalendar() {
  const month = parseInt(document.getElementById("monthSelect").value);
  const year = parseInt(document.getElementById("yearInput").value);
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("day-cell");
    grid.appendChild(emptyCell);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("div");
    cell.classList.add("day-cell");
    const dayLabel = document.createElement("div");
    dayLabel.classList.add("day-number");
    dayLabel.textContent = day;
    cell.appendChild(dayLabel);

    const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dailyEvents = events.filter(e => e.date === dateKey);
    dailyEvents.forEach(e => {
      const p = document.createElement("div");
      p.classList.add("event-preview");
      p.textContent = e.title;
      cell.appendChild(p);
    });

    cell.addEventListener("click", () => openModal(dateKey));
    grid.appendChild(cell);
  }
}

function openModal(dateStr) {
  selectedDate = dateStr;
  document.getElementById("eventTitle").value = "";
  document.getElementById("eventDesc").value = "";
  document.getElementById("eventStartTime").value = "";
  document.getElementById("eventEndTime").value = "";
  document.getElementById("eventLocation").value = "";
  document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function saveEvent() {
  const title = document.getElementById("eventTitle").value;
  const desc = document.getElementById("eventDesc").value;
  const start = document.getElementById("eventStartTime").value;
  const end = document.getElementById("eventEndTime").value;
  const location = document.getElementById("eventLocation").value;

  if (!title || !start || !end) {
    alert("Preencha título, horário de início e fim.");
    return;
  }

  events.push({
    title,
    desc,
    start,
    end,
    location,
    date: selectedDate
  });

  closeModal();
  renderCalendar();
}

function exportICS() {
  let ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ICSExport//BR\n`;

  events.forEach(e => {
    const startDateTime = `${e.date}T${e.start.replace(":", "")}00`;
    const endDateTime = `${e.date}T${e.end.replace(":", "")}00`;

    ics += `BEGIN:VEVENT\n`;
    ics += `SUMMARY:${e.title}\n`;
    ics += `DTSTART:${startDateTime}\n`;
    ics += `DTEND:${endDateTime}\n`;
    if (e.desc) ics += `DESCRIPTION:${e.desc}\n`;
    if (e.location) ics += `LOCATION:${e.location}\n`;
    ics += `END:VEVENT\n`;
  });

  ics += `END:VCALENDAR`;

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "eventos.ics";
  a.click();
  URL.revokeObjectURL(url);
}
