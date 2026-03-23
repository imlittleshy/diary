// script.js

// DOM Elements
const currentMonthYear = document.getElementById('currentMonthYear');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const calendarGrid = document.getElementById('calendar');
const inspirationInput = document.getElementById('inspirationInput');
const selectedDateDisplay = document.getElementById('selectedDateDisplay');
const inspirationDetailModal = document.getElementById('inspirationDetailModal');
const detailContent = document.getElementById('detailContent');
const closeModalBtn = document.getElementById('closeModal');

// State Variables
let currentDate = new Date(); // Tracks the currently displayed month/year
let selectedDate = new Date(); // Tracks the user-selected date
let inspirations = {}; // Stores all inspiration data

// Utility Functions
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay(); // 0 for Sunday, 6 for Saturday
const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const parseDate = (dateString) => {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const loadInspirations = () => {
    const storedInspirations = localStorage.getItem('inspirations');
    if (storedInspirations) {
        inspirations = JSON.parse(storedInspirations);
    } else {
        inspirations = {};
    }
};

const saveInspirations = () => {
    localStorage.setItem('inspirations', JSON.stringify(inspirations));
};

// Render Calendar
const renderCalendar = (year, month) => {
    calendarGrid.innerHTML = `
        <div class="font-bold text-gray-600 py-2">日</div>
        <div class="font-bold text-gray-600 py-2">一</div>
        <div class="font-bold text-gray-600 py-2">二</div>
        <div class="font-bold text-gray-600 py-2">三</div>
        <div class="font-bold text-gray-600 py-2">四</div>
        <div class="font-bold text-gray-600 py-2">五</div>
        <div class="font-bold text-gray-600 py-2">六</div>
    `; // Clear previous days and re-add day headers

    currentMonthYear.textContent = `${year}年 ${month + 1}月`;

    const today = new Date();
    const todayFormatted = formatDate(today);
    const selectedDateFormatted = formatDate(selectedDate);

    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    // Fill in leading blank days from previous month
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = 0; i < firstDay; i++) {
        const day = prevMonthDays - firstDay + i + 1;
        const date = new Date(year, month - 1, day);
        const cell = createDayCell(date, 'other-month', false);
        calendarGrid.appendChild(cell);
    }

    // Fill in current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateFormatted = formatDate(date);
        let classes = ['current-month'];

        if (dateFormatted === todayFormatted) {
            classes.push('today');
        }
        if (dateFormatted === selectedDateFormatted) {
            classes.push('selected');
        }

        const cell = createDayCell(date, classes.join(' '), true);
        calendarGrid.appendChild(cell);
    }

    // Fill in trailing blank days from next month
    const totalCells = firstDay + daysInMonth;
    const remainingCells = 42 - totalCells; // Ensure 6 rows in calendar grid
    for (let i = 1; i <= remainingCells; i++) {
        const date = new Date(year, month + 1, i);
        const cell = createDayCell(date, 'other-month', false);
        calendarGrid.appendChild(cell);
    }
};

const createDayCell = (date, classNames, isClickable) => {
    const cell = document.createElement('div');
    cell.className = `calendar-cell ${classNames} p-2 rounded-lg relative overflow-hidden`;
    cell.dataset.date = formatDate(date);

    const dayNumber = document.createElement('span');
    dayNumber.className = 'day-number';
    dayNumber.textContent = date.getDate();
    cell.appendChild(dayNumber);

    const dateFormatted = formatDate(date);
    const dayInspirations = inspirations[dateFormatted] || [];

    if (dayInspirations.length > 0) {
        const starsContainer = document.createElement('div');
        starsContainer.className = 'inspiration-stars mt-auto';

        // Display up to 10 stars
        for (let i = 0; i < Math.min(dayInspirations.length, 10); i++) {
            const star = document.createElement('span');
            star.className = 'star-icon';
            star.dataset.index = i; // Store index to retrieve specific inspiration
            star.title = '点击查看灵感';
            star.addEventListener('click', (event) => handleStarClick(event, dateFormatted, i));
            starsContainer.appendChild(star);
        }
        cell.appendChild(starsContainer);
    }

    if (isClickable) {
        cell.addEventListener('click', () => handleDayClick(date));
    }

    return cell;
};

// Event Handlers
const handlePrevMonth = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar(currentDate.getFullYear(), currentDate.getMonth());
};

const handleNextMonth = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar(currentDate.getFullYear(), currentDate.getMonth());
};

const handleDayClick = (date) => {
    selectedDate = date;
    updateSelectedDateDisplay();
    renderCalendar(currentDate.getFullYear(), currentDate.getMonth()); // Re-render to update selected style
    loadInspirationForSelectedDate();
};

const updateSelectedDateDisplay = () => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    selectedDateDisplay.textContent = selectedDate.toLocaleDateString('zh-CN', options);
};

const loadInspirationForSelectedDate = () => {
    const dateFormatted = formatDate(selectedDate);
    // Currently, we only support adding new inspiration. When a date is selected, the input box is cleared.
    // If we wanted to edit existing inspirations, we would load the first one into the input box here.
    inspirationInput.value = ''; // Clear input for new inspiration
};

const handleInspirationInput = (event) => {
    if (event.key === 'Enter' && inspirationInput.value.trim() !== '') {
        event.preventDefault(); // Prevent new line
        const dateFormatted = formatDate(selectedDate);
        if (!inspirations[dateFormatted]) {
            inspirations[dateFormatted] = [];
        }
        // Only add if less than 10 inspirations already
        if (inspirations[dateFormatted].length < 10) {
            inspirations[dateFormatted].push(inspirationInput.value.trim());
            saveInspirations();
            inspirationInput.value = ''; // Clear input after saving
            renderCalendar(currentDate.getFullYear(), currentDate.getMonth()); // Re-render to show new star
        } else {
            alert('每个日期最多只能记录10条灵感！');
            inspirationInput.value = ''; // Clear input even if not saved
        }
    }
};

const handleStarClick = (event, dateFormatted, index) => {
    event.stopPropagation(); // Prevent day click event from firing
    const dayInspirations = inspirations[dateFormatted];
    if (dayInspirations && dayInspirations[index]) {
        detailContent.textContent = dayInspirations[index];
        inspirationDetailModal.classList.remove('hidden');
    }
};

const handleCloseModal = () => {
    inspirationDetailModal.classList.add('hidden');
};

// Initialization
const init = () => {
    loadInspirations();
    updateSelectedDateDisplay(); // Set initial display for selected date
    renderCalendar(currentDate.getFullYear(), currentDate.getMonth());

    // Event Listeners
    prevMonthBtn.addEventListener('click', handlePrevMonth);
    nextMonthBtn.addEventListener('click', handleNextMonth);
    inspirationInput.addEventListener('keydown', handleInspirationInput);
    closeModalBtn.addEventListener('click', handleCloseModal);
    inspirationDetailModal.addEventListener('click', (event) => {
        if (event.target === inspirationDetailModal) {
            handleCloseModal();
        }
    });
};

// Run initialization
init();
