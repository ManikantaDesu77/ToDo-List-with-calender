let taskData = {}; 
let viewDate = new Date(); 
let activeDateStr = "";    
let currentFilter = "all"; 

const businessHours = ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const systemToday = new Date();
systemToday.setHours(0, 0, 0, 0);

function buildCalendar() {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    document.getElementById('monthYearDisplay').innerText = `${months[month]} ${year}`;
    
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = "";
    
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    for (let i = 0; i < firstDayIndex; i++) {
        grid.appendChild(document.createElement('div'));
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayCell = document.createElement('div');
        dayCell.className = 'cal-day';
        dayCell.innerText = day;
        
        const cellDateObj = new Date(year, month, day);
        
        const dayOfWeek = cellDateObj.getDay();
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            dayCell.classList.add('weekend');
        }

        if (cellDateObj < systemToday) {
            dayCell.classList.add('past-date');
        } else {
            if (dateString === activeDateStr) dayCell.classList.add('active');
            if (taskData[dateString] && taskData[dateString].length > 0) dayCell.classList.add('has-task');
            
            dayCell.onclick = () => {
                activeDateStr = dateString;
                buildCalendar(); 
                updateHeader(year, month, day);
                buildTimeline();
                document.getElementById('taskEntryBox').style.opacity = "1";
                document.getElementById('taskInput').disabled = false;
            };
        }
        grid.appendChild(dayCell);
    }
}

function updateHeader(year, month, day) {
    const d = new Date(year, month, day);
    document.getElementById('selectedDateText').innerText = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    
    const dayOfWeek = d.getDay();
    const badge = document.getElementById('dayTypeBadge');
    
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        badge.innerText = "Weekend";
        badge.style.backgroundColor = "var(--oppty-orange)";
    } else {
        badge.innerText = "Weekday";
        badge.style.backgroundColor = "var(--oppty-teal)";
    }
}

function buildTimeline() {
    const timeline = document.getElementById('hourlyTimeline');
    timeline.innerHTML = "";
    
    let dailyTasks = taskData[activeDateStr] || [];
    
    businessHours.forEach(timeVal => {
        const hourNum = parseInt(timeVal.split(':')[0]);
        const displayLabel = hourNum > 12 ? `${hourNum - 12} PM` : (hourNum === 12 ? `12 PM` : `${hourNum} AM`);
        
        const row = document.createElement('div');
        row.className = 'hour-row';
        
        let matchedTasks = dailyTasks.filter(t => t.time === timeVal);
        
        if (currentFilter === 'pending') {
            matchedTasks = matchedTasks.filter(t => !t.done);
        } else if (currentFilter === 'completed') {
            matchedTasks = matchedTasks.filter(t => t.done);
        }
        
        let taskHTML = "";
        matchedTasks.forEach(task => {
            const doneClass = task.done ? 'done' : '';
            taskHTML += `
                <div class="task-item ${doneClass}">
                    <span>${task.text}</span>
                    <div class="task-actions">
                        <button class="btn-check" onclick="toggleStatus('${task.id}')">✔</button>
                        <button class="btn-edit" onclick="editTask('${task.id}')">✎</button>
                        <button class="btn-del" onclick="removeTask('${task.id}')">✖</button>
                    </div>
                </div>
            `;
        });
        
        row.innerHTML = `
            <div class="time-label">${displayLabel}</div>
            <div class="task-dropzone">${taskHTML}</div>
        `;
        timeline.appendChild(row);
    });
}

document.getElementById('addTaskBtn').addEventListener('click', () => {
    if (!activeDateStr) return alert("Select a valid date on the calendar first.");
    
    const input = document.getElementById('taskInput');
    const time = document.getElementById('timeSelect').value;
    
    if (input.value.trim() === "") return;
    
    const newTask = {
        id: Date.now().toString(),
        text: input.value.trim(),
        time: time,
        done: false
    };
    
    if (!taskData[activeDateStr]) taskData[activeDateStr] = [];
    taskData[activeDateStr].push(newTask);
    
    input.value = ""; 
    buildCalendar();
    buildTimeline();
});

window.toggleStatus = (id) => {
    const task = taskData[activeDateStr].find(t => t.id === id);
    if (task) { task.done = !task.done; buildTimeline(); }
};

window.editTask = (id) => {
    const task = taskData[activeDateStr].find(t => t.id === id);
    if (task) {
        const updatedText = prompt("Edit Task:", task.text);
        if (updatedText !== null && updatedText.trim() !== "") {
            task.text = updatedText.trim();
            buildTimeline();
        }
    }
};

window.removeTask = (id) => {
    taskData[activeDateStr] = taskData[activeDateStr].filter(t => t.id !== id);
    buildCalendar(); buildTimeline();
};

window.setFilter = (filterType) => {
    currentFilter = filterType;
    document.getElementById('filterAll').classList.remove('active');
    document.getElementById('filterPending').classList.remove('active');
    document.getElementById('filterCompleted').classList.remove('active');
    
    if (filterType === 'all') document.getElementById('filterAll').classList.add('active');
    if (filterType === 'pending') document.getElementById('filterPending').classList.add('active');
    if (filterType === 'completed') document.getElementById('filterCompleted').classList.add('active');
    
    buildTimeline(); 
};

document.getElementById('prevMonth').onclick = () => { viewDate.setMonth(viewDate.getMonth() - 1); buildCalendar(); };
document.getElementById('nextMonth').onclick = () => { viewDate.setMonth(viewDate.getMonth() + 1); buildCalendar(); };

activeDateStr = `${systemToday.getFullYear()}-${String(systemToday.getMonth() + 1).padStart(2, '0')}-${String(systemToday.getDate()).padStart(2, '0')}`;

buildCalendar();
updateHeader(systemToday.getFullYear(), systemToday.getMonth(), systemToday.getDate());
buildTimeline();