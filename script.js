console.log('script.js подключен');

// ===== Данные: род Байтөре — готовы =====
// parentId — id родителя; у родоначальника parentId: null
const PEOPLE = [
  { id: 1, name: 'Байтөре', born: 1872, parentId: null },
  { id: 2, name: 'Жанұзақ', born: 1898, parentId: 1 },
  { id: 3, name: 'Есенгелді', born: 1901, parentId: 1 },
  { id: 4, name: 'Тілеубай', born: 1925, parentId: 2 },
  { id: 5, name: 'Мұқан', born: 1928, parentId: 2 },
  { id: 6, name: 'Қали', born: 1930, parentId: 3 },
  { id: 7, name: 'Сейіт', born: 1950, parentId: 4 },
  { id: 8, name: 'Бибігүл', born: 1953, parentId: 4 },
  { id: 9, name: 'Ербол', born: 1955, parentId: 6 },
  { id: 10, name: 'Асқар', born: 1976, parentId: 7 },
  { id: 11, name: 'Гүлмира', born: 1979, parentId: 7 },
  { id: 12, name: 'Дәурен', born: 1981, parentId: 9 },
  { id: 13, name: 'Арман', born: 2001, parentId: 10 },
  { id: 14, name: 'Айдана', born: 2004, parentId: 10 },
  { id: 15, name: 'Ерлан', born: 2006, parentId: 12 },
  { id: 16, name: 'Әлия', born: 2025, parentId: 13 },
];
const ROOT_ID = 1; // родоначальник — Байтөре

// ===== Сломанные записи — понадобятся в шаге 3 =====
// А и Б ссылаются друг на друга, у В родителя с id 99 нет
const BROKEN = [
  { id: 90, name: 'Запись А', born: 1900, parentId: 91 },
  { id: 91, name: 'Запись Б', born: 1901, parentId: 90 },
  { id: 92, name: 'Запись В', born: 1902, parentId: 99 },
];

// ===== Помощники: найти человека и его детей — готово =====
function findPerson(id) {
  return PEOPLE.find((p) => p.id === id);
}

function childrenOf(id) {
  return PEOPLE.filter((p) => p.parentId === id);
}

// ===== Состояние =====
const state = { selectedId: 16 }; // выбрана Әлия

// ===== Элементы =====
const statsEl = document.querySelector('#stats');
const selectEl = document.querySelector('#person');
const cardEl = document.querySelector('#card');
const resultEl = document.querySelector('#result');
const pathEl = document.querySelector('#path');
const treeEl = document.querySelector('#tree');
const searchEl = document.querySelector('#search');
const logBody = document.querySelector('#log');
const toast = document.querySelector('#toast');

// ===== Действия кнопок: заполним по шагам =====
const ACTION_NAMES = {
  generation: 'Колено',
  ancestors: 'Цепочка предков',
  descendants: 'Потомки',
  check: 'Проверить данные',
  compare: 'Рекурсия и цикл',
  deepest: 'Самая длинная ветка',
  search: 'Найти',
};
const ACTIONS = {};

// ===== Вывод: карточка, результат, журнал, сообщение — готово =====
function fillSelect() {
  PEOPLE.forEach((p) => {
    const option = document.createElement('option');
    option.value = p.id;
    option.textContent = `${p.name} (${p.born})`;
    selectEl.append(option);
  });
  selectEl.value = state.selectedId;
}

function showCard() {
  const p = findPerson(state.selectedId);
  cardEl.textContent = `${p.name}, ${p.born} год`;
}

function showResult(text) {
  resultEl.textContent = text;
}

function addRow(cells) {
  const tr = document.createElement('tr');
  cells.forEach((text) => {
    const td = document.createElement('td');
    td.textContent = text;
    tr.append(td);
  });
  logBody.append(tr);
}

function markSelected() {
  for (const li of treeEl.querySelectorAll('li[data-id]')) {
    const id = Number(li.dataset.id);
    li.classList.toggle('is-selected', id === state.selectedId);
  }
}

let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  console.log('Сообщение:', text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2500);
}

// ===== Выбор человека: список и клик по древу — готово =====
function select(id) {
  state.selectedId = id;
  selectEl.value = id;
  pathEl.textContent = '';
  showCard();
  markSelected();
}

selectEl.addEventListener('change', () => {
  select(Number(selectEl.value));
});

treeEl.addEventListener('click', (event) => {
  const li = event.target.closest('li[data-id]');
  if (li !== null) {
    select(Number(li.dataset.id));
  }
});

// ===== Кнопки: действие — в data-action =====
document.querySelector('#app').addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (btn === null) {
    return;
  }
  const action = btn.dataset.action;
  const handler = ACTIONS[action];
  if (handler === undefined) {
    showToast(`«${ACTION_NAMES[action]}» пока не написано`);
    return;
  }
  handler();
});

// ===== Колено: сколько поколений до родоначальника =====
function generation(id) {
  const person = findPerson(id);

  if (person.parentId === null) {
    return 1;
  }

  return 1 + generation(person.parentId);
}

function showGeneration() {
  const person = findPerson(state.selectedId);
  const n = generation(person.id);

  showResult(`${person.name}: колено ${n}`);
  addRow(['колено', person.name, n, '—']);

  console.log(`generation(${person.id}) = ${n}`);
}
ACTIONS.generation = showGeneration;

// ===== Цепочка предков: от родоначальника до человека =====
function ancestors(id) {
  const person = findPerson(id);

  if (person.parentId === null) {
    return [person.name];
  }

  const chain = ancestors(person.parentId);

  chain.push(person.name);

  return chain;
}

function showAncestors() {
  const person = findPerson(state.selectedId);
  const chain = ancestors(person.id);

  pathEl.textContent = chain.join(' → ');

  showResult(`${person.name}: предков ${chain.length - 1}`);

  addRow(['предки', person.name, chain.length - 1, '—']);

  console.log(chain.join(' → '));
}

ACTIONS.ancestors = showAncestors;

// ===== Предохранитель: проверка данных =====
const MAX_DEPTH = 20;

function checkChain(list, id, depth) {
  if (depth > MAX_DEPTH) {
    return 'цикл';
  }

  const person = list.find((p) => p.id === id);

  if (person === undefined) {
    return 'нет родителя';
  }

  if (person.parentId === null) {
    return 'ок';
  }

  return checkChain(list, person.parentId, depth + 1);
}

function checkData() {
  const all = [...PEOPLE, ...BROKEN];
  let bad = 0;

  for (const person of all) {
    const result = checkChain(all, person.id, 1);

    if (result !== 'ок') {
      bad++;

      addRow(['проверка', person.name, result, '—']);

      console.log(`${person.name}: ${result}`);
    }
  }

  showResult(`Проверено записей: ${all.length}, с ошибкой: ${bad}`);
}
ACTIONS.check = checkData;

// ===== Потомки: дети, их дети и так далее =====
function countDescendants(id) {
  let total = 0;

  for (const child of childrenOf(id)) {
    total = total + 1 + countDescendants(child.id);
  }

  return total;
}

function showDescendants() {
  const person = findPerson(state.selectedId);
  const n = countDescendants(person.id);

  showResult(`${person.name}: потомков ${n}`);

  addRow(['потомки', person.name, n, '—']);

  console.log(`countDescendants(${person.id}) = ${n}`);
}

ACTIONS.descendants = showDescendants;

// ===== Древо: каждая ветка рисует свои ветки =====
function renderBranch(id) {
  const person = findPerson(id);
  const li = document.createElement('li');
  li.dataset.id = person.id;

  const span = document.createElement('span');
  span.className = 'name';
  span.textContent = `${person.name} (${person.born})`;
  li.append(span);

  const kids = childrenOf(id);

  if (kids.length > 0) {
    const ul = document.createElement('ul');

    for (const child of kids) {
      ul.append(renderBranch(child.id));
    }

    li.append(ul);
  }

  return li;
}

function renderTree() {
  treeEl.innerHTML = '';

  const ul = document.createElement('ul');
  ul.append(renderBranch(ROOT_ID));

  treeEl.append(ul);

  markSelected();

  console.log(`Древо нарисовано: ${PEOPLE.length} человек`);
}

// ===== Рекурсия и цикл: одно и то же колено =====
let calls = 0;

function generationCounted(id) {
  calls = calls + 1;

  const person = findPerson(id);

  if (person.parentId === null) {
    return 1;
  }

  return 1 + generationCounted(person.parentId);
}

function generationLoop(id) {
  let person = findPerson(id);
  let n = 1;

  while (person.parentId !== null) {
    person = findPerson(person.parentId);
    n = n + 1;
  }

  return n;
}

function compareWays() {
  calls = 0;

  const person = findPerson(state.selectedId);

  const recursiveResult = generationCounted(person.id);
  const recursiveCalls = calls;

  const loopResult = generationLoop(person.id);

  addRow([
    'рекурсия',
    person.name,
    recursiveResult,
    `${recursiveCalls} вызовов`
  ]);

  addRow([
    'цикл',
    person.name,
    loopResult,
    '1 вызов'
  ]);

  showResult(
    `${person.name}: рекурсия ${recursiveResult}, цикл ${loopResult}`
  );

  console.log(
    `рекурсия: ${recursiveResult}, вызовов ${recursiveCalls}; цикл: ${loopResult}`
  );
}

ACTIONS.compare = compareWays;

// ===== Общая практика: поиск по всему древу =====
function searchBranch(id, text, found) {
  const person = findPerson(id);

  if (person.name.toLowerCase().includes(text)) {
    found.push(person);
  }

  for (const child of childrenOf(id)) {
    searchBranch(child.id, text, found);
  }

  return found;
}

function runSearch() {
  const text = searchEl.value.trim().toLowerCase();

  if (text === '') {
    showToast('Введите часть имени');
    return;
  }

  const found = searchBranch(ROOT_ID, text, []);

  for (const li of treeEl.querySelectorAll('li[data-id]')) {
    const id = Number(li.dataset.id);
    const isFound = found.some((person) => person.id === id);

    li.classList.toggle('is-found', isFound);
  }

  showResult(`«${text}»: найдено ${found.length}`);

  for (const person of found) {
    console.log(ancestors(person.id).join(' → '));
  }
}

ACTIONS.search = runSearch;

// ===== Бонус: самая длинная ветка =====
function depthOf(id) {
  let best = 0;

  for (const child of childrenOf(id)) {
    best = Math.max(best, depthOf(child.id)); // самая глубокая ветка
  }

  return best + 1; // сам человек и самая длинная ветка под ним
}

function showDeepest() {
  const person = findPerson(state.selectedId);
  const n = depthOf(person.id);

  showResult(`${person.name}: колен в самой длинной ветке — ${n}`);

  addRow(['ветка', person.name, n, '—']);

  console.log(`depthOf(${person.id}) = ${n}`);
}

ACTIONS.deepest = showDeepest;

// ===== Запуск =====
statsEl.textContent = `Людей: ${PEOPLE.length}`;
fillSelect();
showCard();
renderTree();