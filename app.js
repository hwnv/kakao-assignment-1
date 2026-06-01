/**
 * app.js — Todo 앱 메인 로직
 * 상태(todos, selectedDate, currentFilter, weekMonday)를 기반으로
 * DOM을 렌더링하는 단방향 흐름으로 동작한다.
 */

// ── 앱 상태 ──────────────────────────────────────

let todos         = [];                        // 전체 Todo 데이터 배열
let nextId        = 1;                         // 고유 ID 카운터
let currentFilter = 'all';                     // 현재 필터 ('all' | 'active' | 'completed')
let selectedDate  = getToday();                // 현재 선택된 날짜 — getToday()는 하단에 선언
let weekMonday    = getWeekMonday(new Date()); // 주간 뷰에 표시 중인 주의 월요일

const STORAGE_KEY = 'todo-app-data';

// ── DOM 요소 참조 ─────────────────────────────────

const todoInput    = document.getElementById('todo-input');
const addBtn       = document.getElementById('add-btn');
const todoList     = document.getElementById('todo-list');
const errorMessage = document.getElementById('error-message');
const emptyMessage = document.getElementById('empty-message');
const todoStats    = document.getElementById('todo-stats');
const filterTabsEl = document.getElementById('filter-tabs');
// const prevDateBtn  = document.getElementById('prev-date-btn');
// const nextDateBtn  = document.getElementById('next-date-btn');
// const dateTextEl   = document.getElementById('date-text');
// const todayBadgeEl = document.getElementById('today-badge');
const prevWeekBtn  = document.getElementById('prev-week-btn');
const nextWeekBtn  = document.getElementById('next-week-btn');
const weekDaysEl   = document.getElementById('week-days');
const weekRangeEl  = document.getElementById('week-range');

// ── 이벤트 리스너 ─────────────────────────────────

addBtn.addEventListener('click', addTodo);

// isComposing 체크로 한글 조합 중 Enter 이중 실행 방지
todoInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.isComposing) addTodo();
});

todoInput.addEventListener('input', function () {
  if (todoInput.value.trim()) clearInputError();
});

// 일간 날짜 이동 버튼
// prevDateBtn.addEventListener('click', function () { moveDate(-1); });
// nextDateBtn.addEventListener('click', function () { moveDate(+1); });

// 주간 뷰 이전 / 다음 주 버튼
prevWeekBtn.addEventListener('click', function () { moveWeek(-1); });
nextWeekBtn.addEventListener('click', function () { moveWeek(+1); });

// 주간 뷰 날짜 셀 클릭 — 이벤트 위임
weekDaysEl.addEventListener('click', function (e) {
  const cell = e.target.closest('.day-cell');
  if (!cell) return;
  selectDate(cell.dataset.date);
});

// 필터 탭 클릭 — 이벤트 위임
filterTabsEl.addEventListener('click', function (e) {
  const tab = e.target.closest('.filter-tab');
  if (!tab) return;
  setFilter(tab.dataset.filter);
});

// ── 날짜 네비게이션 (일간) ────────────────────────

/**
 * 선택된 날짜를 direction일만큼 이동한다.
 * 새 날짜가 현재 주간 뷰 밖이면 weekMonday도 해당 주로 이동한다.
 * @param {number} direction - +1(다음 날) 또는 -1(이전 날)
 */
// function moveDate(direction) {
//   const [year, month, day] = selectedDate.split('-').map(Number);
//   const date = new Date(year, month - 1, day);
//   date.setDate(date.getDate() + direction);
//   selectedDate = toDateKey(date);

//   // 새 날짜가 현재 주간 뷰 범위를 벗어나면 주간 뷰도 이동
//   if (!getWeekDates().includes(selectedDate)) {
//     weekMonday = getWeekMonday(date);
//   }

//   updateDateDisplay();
//   renderWeekView();
//   renderTodos();
// }

/** 날짜 텍스트와 오늘 배지를 selectedDate 기준으로 갱신한다. */
// function updateDateDisplay() {
//   dateTextEl.textContent = formatDateDisplay(selectedDate);
//   todayBadgeEl.classList.toggle('hidden', selectedDate !== getToday());
// }

// ── 날짜 네비게이션 (주간) ────────────────────────

/**
 * 주간 뷰를 direction 주만큼 이동한다. selectedDate는 변경하지 않는다.
 * @param {number} direction - +1(다음 주) 또는 -1(이전 주)
 */
function moveWeek(direction) {
  const newMonday = new Date(weekMonday);
  newMonday.setDate(newMonday.getDate() + direction * 7);
  weekMonday = newMonday;
  renderWeekView();
}

/**
 * 특정 날짜를 선택한다. 일간 네비게이터와 주간 뷰가 함께 갱신된다.
 * @param {string} dateStr - 'YYYY-MM-DD'
 */
function selectDate(dateStr) {
  selectedDate = dateStr;
  // updateDateDisplay();
  renderWeekView();
  renderTodos();
}

/**
 * Date 객체로부터 해당 주의 월요일 Date를 반환한다.
 * 일요일(0)이면 -6, 나머지는 1 - getDay()를 더해 월요일로 이동한다.
 * @param {Date} date
 * @returns {Date}
 */
function getWeekMonday(date) {
  const d   = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  return d;
}

/**
 * weekMonday 기준으로 월~일 7일의 날짜 키 배열을 반환한다.
 * @returns {string[]} 'YYYY-MM-DD' 형식 7개
 */
function getWeekDates() {
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekMonday);
    d.setDate(weekMonday.getDate() + i);
    dates.push(toDateKey(d));
  }
  return dates;
}

/**
 * 특정 날짜의 Todo 개수를 반환한다.
 * @param {string} dateStr
 * @returns {number}
 */
function getTodoCountForDate(dateStr) {
  return todos.filter(function (t) { return t.date === dateStr; }).length;
}

/**
 * 주간 뷰를 렌더링한다.
 * 주 범위 텍스트와 7개 날짜 셀(요일 / 날짜 / Todo 개수)을 그린다.
 */
function renderWeekView() {
  const weekDates = getWeekDates();
  const today     = getToday();
  const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];

  // 주 범위 레이블 업데이트
  weekRangeEl.textContent = formatWeekRange(weekDates[0], weekDates[6]);

  weekDaysEl.innerHTML = '';

  weekDates.forEach(function (dateStr, idx) {
    const [, , dayNum] = dateStr.split('-').map(Number);
    const count      = getTodoCountForDate(dateStr);
    const isToday    = dateStr === today;
    const isSelected = dateStr === selectedDate;
    const isSunday   = idx === 6;

    const classes = ['day-cell'];
    if (isToday)    classes.push('is-today');
    if (isSelected) classes.push('is-selected');
    if (isSunday)   classes.push('is-sunday');

    const btn = document.createElement('button');
    btn.className    = classes.join(' ');
    btn.dataset.date = dateStr;
    btn.innerHTML =
      `<span class="day-name">${DAY_NAMES[idx]}</span>` +
      `<span class="day-number">${dayNum}</span>` +
      // 개수가 0이면 빈 문자열로 공간만 유지
      `<span class="day-count">${count > 0 ? count : ''}</span>`;

    weekDaysEl.appendChild(btn);
  });
}

// ── 필터 ─────────────────────────────────────────

/**
 * 현재 필터를 변경하고 탭 활성 스타일을 갱신한 뒤 목록을 다시 렌더링한다.
 * @param {string} filter - 'all' | 'active' | 'completed'
 */
function setFilter(filter) {
  currentFilter = filter;
  filterTabsEl.querySelectorAll('.filter-tab').forEach(function (tab) {
    tab.classList.toggle('is-active', tab.dataset.filter === filter);
  });
  renderTodos();
}

/**
 * 선택된 날짜 내에서 현재 필터에 맞는 Todo 배열을 반환한다.
 * @returns {Array}
 */
function getFilteredTodos() {
  const dateTodos = todos.filter(function (t) { return t.date === selectedDate; });
  if (currentFilter === 'active')    return dateTodos.filter(function (t) { return !t.completed; });
  if (currentFilter === 'completed') return dateTodos.filter(function (t) { return t.completed; });
  return dateTodos;
}

/**
 * 현재 날짜·필터 조합에 맞는 빈 목록 안내 메시지를 반환한다.
 * @returns {string}
 */
function getEmptyMessage() {
  if (currentFilter === 'active')    return '진행 중인 할 일이 없어요.';
  if (currentFilter === 'completed') return '완료된 할 일이 없어요.';
  return selectedDate === getToday()
    ? '오늘은 할 일이 없어요. 추가해보세요!'
    : '이 날짜에 할 일이 없어요.';
}

// ── CRUD 함수 ─────────────────────────────────────

/**
 * 입력창의 텍스트와 현재 선택된 날짜로 새 Todo를 추가한다.
 */
function addTodo() {
  const text = todoInput.value.trim();
  if (!text) {
    showInputError();
    todoInput.focus();
    return;
  }

  todos.push({
    id: nextId++,
    text: text,
    completed: false,
    date: selectedDate, // 선택된 날짜와 함께 저장
  });

  todoInput.value = '';
  clearInputError();
  saveTodos();
  renderWeekView(); // Todo 개수가 늘었으므로 주간 뷰 갱신
  renderTodos();
}

/**
 * 특정 Todo의 완료 상태를 반전시킨다.
 * @param {number} id
 */
function toggleComplete(id) {
  todos = todos.map(function (todo) {
    return todo.id === id ? { ...todo, completed: !todo.completed } : todo;
  });
  saveTodos();
  renderTodos();
}

/**
 * 특정 Todo를 삭제한다.
 * @param {number} id
 */
function deleteTodo(id) {
  todos = todos.filter(function (todo) { return todo.id !== id; });
  saveTodos();
  renderWeekView(); // Todo 개수가 줄었으므로 주간 뷰 갱신
  renderTodos();
}

/**
 * 특정 Todo를 편집 모드로 전환한다.
 * 텍스트 span을 input으로 교체하고 버튼을 저장/취소로 바꾼다.
 * @param {number} id
 */
function enterEditMode(id) {
  const item = document.querySelector('[data-id="' + id + '"]');
  const todo = todos.find(function (t) { return t.id === id; });
  if (!item || !todo) return;

  const textEl        = item.querySelector('.todo-text');
  const actionButtons = item.querySelector('.action-buttons');

  const editInput = document.createElement('input');
  editInput.type      = 'text';
  editInput.className = 'edit-input';
  editInput.value     = todo.text;
  editInput.maxLength = 100;
  textEl.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  actionButtons.innerHTML =
    `<button class="btn-action btn-save"   onclick="saveEdit(${id})">저장</button>` +
    `<button class="btn-action btn-cancel" onclick="cancelEdit()">취소</button>`;

  // 키보드 단축키
  editInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter'  && !e.isComposing) saveEdit(id);
    if (e.key === 'Escape') cancelEdit();
  });
}

/**
 * 편집 내용을 저장한다. 빈 값이면 저장하지 않는다.
 * @param {number} id
 */
function saveEdit(id) {
  const item      = document.querySelector('[data-id="' + id + '"]');
  const editInput = item && item.querySelector('.edit-input');
  if (!editInput) return;

  const newText = editInput.value.trim();
  if (!newText) { editInput.focus(); return; }

  todos = todos.map(function (todo) {
    return todo.id === id ? { ...todo, text: newText } : todo;
  });
  saveTodos();
  renderTodos();
}

/** 편집을 취소하고 원래 상태로 복원한다. */
function cancelEdit() {
  renderTodos();
}

// ── 렌더링 ────────────────────────────────────────

/**
 * 선택된 날짜 + 현재 필터에 맞는 Todo를 DOM에 렌더링한다.
 */
function renderTodos() {
  todoList.innerHTML = '';

  const filtered = getFilteredTodos();
  emptyMessage.textContent = getEmptyMessage();
  emptyMessage.classList.toggle('hidden', filtered.length > 0);

  filtered.forEach(function (todo) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const completeBtnText  = todo.completed ? '미완료' : '완료';
    const completeBtnClass = 'btn-action btn-complete' + (todo.completed ? ' is-completed' : '');

    li.innerHTML =
      `<span class="todo-text">${escapeHtml(todo.text)}</span>` +
      `<div class="action-buttons">` +
        `<button class="btn-action btn-edit"   onclick="enterEditMode(${todo.id})">수정</button>` +
        `<button class="${completeBtnClass}"    onclick="toggleComplete(${todo.id})">${completeBtnText}</button>` +
        `<button class="btn-action btn-delete" onclick="deleteTodo(${todo.id})">삭제</button>` +
      `</div>`;

    todoList.appendChild(li);
  });

  updateStats();
}

/**
 * 선택된 날짜 기준의 전체/완료 통계를 업데이트한다.
 */
function updateStats() {
  const dateTodos = todos.filter(function (t) { return t.date === selectedDate; });
  const total     = dateTodos.length;
  const completed = dateTodos.filter(function (t) { return t.completed; }).length;

  if (total === 0) { todoStats.innerHTML = ''; return; }

  todoStats.innerHTML =
    `전체 <span class="stat-badge">${total}</span>` +
    `완료 <span class="stat-badge">${completed}</span>`;
}

// ── 로컬스토리지 ──────────────────────────────────

/** 현재 todos와 nextId를 로컬스토리지에 저장한다. */
function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ todos: todos, nextId: nextId }));
}

/**
 * 로컬스토리지에서 데이터를 불러와 todos와 nextId를 복원한다.
 * 데이터가 없거나 손상된 경우 초기 상태를 유지한다.
 */
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    todos  = data.todos  || [];
    nextId = data.nextId || 1;
  } catch (e) {
    todos  = [];
    nextId = 1;
  }
}

// ── 유틸리티 ──────────────────────────────────────

/** 오늘 날짜를 YYYY-MM-DD 형식으로 반환한다. */
function getToday() {
  return toDateKey(new Date());
}

/**
 * Date 객체를 YYYY-MM-DD 형식 문자열로 변환한다.
 * toISOString()은 UTC 기준이므로 로컬 시간 기준으로 직접 계산한다.
 * @param {Date} date
 * @returns {string}
 */
function toDateKey(date) {
  const year  = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day   = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * YYYY-MM-DD 형식을 한국어 날짜 표기로 변환한다.
 * @param {string} dateStr
 * @returns {string} 예: '2026년 5월 30일 토요일'
 */
// function formatDateDisplay(dateStr) {
//   const [year, month, day] = dateStr.split('-').map(Number);
//   const date     = new Date(year, month - 1, day);
//   const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
//   return `${year}년 ${month}월 ${day}일 ${dayNames[date.getDay()]}요일`;
// }

/**
 * 주 범위를 한국어로 포맷한다.
 * 같은 달이면 "5월 25일 – 31일", 다른 달이면 "5월 26일 – 6월 1일" 형식.
 * @param {string} mondayStr - 'YYYY-MM-DD'
 * @param {string} sundayStr - 'YYYY-MM-DD'
 * @returns {string}
 */
function formatWeekRange(mondayStr, sundayStr) {
  const [, mm, md] = mondayStr.split('-').map(Number);
  const [, sm, sd] = sundayStr.split('-').map(Number);
  if (mm === sm) return `${mm}월 ${md}일 – ${sd}일`;
  return `${mm}월 ${md}일 – ${sm}월 ${sd}일`;
}

/** 빈 입력값 에러 UI를 표시한다. */
function showInputError() {
  errorMessage.classList.remove('hidden');
  todoInput.classList.add('input-error');
}

/** 에러 UI를 초기화한다. */
function clearInputError() {
  errorMessage.classList.add('hidden');
  todoInput.classList.remove('input-error');
}

/**
 * XSS 방지를 위해 HTML 특수문자를 이스케이프한다.
 * @param {string} text
 * @returns {string}
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// ── 초기화 ────────────────────────────────────────

// 저장된 데이터 복원 → 날짜 표시 → 주간 뷰 → Todo 목록 순으로 초기화
loadTodos();
// updateDateDisplay();
renderWeekView();
renderTodos();
