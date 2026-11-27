const grid = document.querySelector("#record-grid");
const searchInput = document.querySelector("#search-input");
const categorySelect = document.querySelector("#category-select");
const recordCount = document.querySelector("#record-count");
const emptyState = document.querySelector("#empty-state");
const surpriseButton = document.querySelector("#surprise-button");
const toast = document.querySelector("#toast");

let activeRecordId = null;
let toastTimer;
let searchTimer;

async function requestJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${response.status})`);
  }
  return response.json();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 5000);
}

function createCard(record) {
  const card = document.createElement("button");
  card.className = "record-card";
  card.type = "button";
  card.setAttribute("aria-label", `${record.title}: ${record.holder}, ${record.achievement}`);

  const top = document.createElement("span");
  top.className = "card-top";
  const category = document.createElement("span");
  category.className = "category-tag";
  category.textContent = record.category;
  const year = document.createElement("span");
  year.className = "card-year";
  year.textContent = record.year;
  top.append(category, year);

  const title = document.createElement("span");
  title.className = "card-title";
  title.textContent = record.title;
  const achievement = document.createElement("span");
  achievement.className = "card-achievement";
  achievement.textContent = record.achievement;
  const bottom = document.createElement("span");
  bottom.className = "card-bottom";
  const holder = document.createElement("span");
  holder.className = "card-holder";
  holder.textContent = record.holder;
  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  bottom.append(holder, arrow);

  card.append(top, title, achievement, bottom);
  card.addEventListener("click", () => {
    showToast(`${record.description} · ${record.location} · Source: ${record.source}`);
  });
  return card;
}

async function loadRecords() {
  grid.setAttribute("aria-busy", "true");
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
  if (categorySelect.value) params.set("category", categorySelect.value);
  try {
    const result = await requestJson(`/api/records?${params.toString()}`);
    grid.replaceChildren(...result.records.map(createCard));
    recordCount.textContent = `${result.total} ${result.total === 1 ? "record" : "records"} to explore`;
    emptyState.hidden = result.records.length > 0;
  } catch (error) {
    grid.replaceChildren();
    recordCount.textContent = "";
    emptyState.hidden = false;
    emptyState.querySelector("h3").textContent = "Couldn't load records";
    emptyState.querySelector("p").textContent = error.message;
  } finally {
    grid.setAttribute("aria-busy", "false");
  }
}

async function loadCategories() {
  const categories = await requestJson("/api/categories");
  for (const name of categories) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    categorySelect.append(option);
  }
}

async function surpriseMe() {
  const params = new URLSearchParams();
  if (categorySelect.value) params.set("category", categorySelect.value);
  if (activeRecordId) params.set("exclude_id", activeRecordId);
  try {
    const record = await requestJson(`/api/records/random?${params.toString()}`);
    activeRecordId = record.id;
    showToast(`${record.title}: ${record.achievement}. ${record.description} · ${record.location}`);
  } catch (error) {
    showToast(error.message);
  }
}

searchInput.addEventListener("input", () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(loadRecords, 180);
});
categorySelect.addEventListener("change", loadRecords);
surpriseButton.addEventListener("click", surpriseMe);
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

Promise.all([loadCategories(), loadRecords()]).catch((error) => {
  showToast(`Unable to start the app: ${error.message}`);
});
