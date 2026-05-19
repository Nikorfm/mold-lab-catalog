const grid = document.querySelector("#productGrid");
const template = document.querySelector("#productTemplate");
const searchInput = document.querySelector("#searchInput");
const difficultySelect = document.querySelector("#difficultySelect");
const sortSelect = document.querySelector("#sortSelect");
const resultsCount = document.querySelector("#resultsCount");
const resetFilters = document.querySelector("#resetFilters");
const presetButtons = document.querySelectorAll("[data-preset]");

const difficultyLabels = {
  easy: "легкое извлечение",
  medium: "средняя сложность",
  careful: "лучше подморозить"
};

const materialLabels = {
  "polymer-clay": "глина",
  resin: "смола",
  soap: "мыло/воск",
  plaster: "гипс"
};

function selectedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
}

function productSvg(product) {
  const title = product.title.replace(/[<>&"]/g, "");
  const common = `fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"`;
  const shapes = {
    snake: `<path ${common} d="M72 142c38-60 104 36 146-24 23-33-16-67-51-44-28 19 5 55 37 39"/><circle cx="202" cy="95" r="5" fill="#fff"/>`,
    bear: `<circle cx="145" cy="108" r="48" fill="#fff" opacity=".95"/><circle cx="103" cy="66" r="20" fill="#fff"/><circle cx="187" cy="66" r="20" fill="#fff"/><circle cx="128" cy="106" r="5" fill="#4b3933"/><circle cx="164" cy="106" r="5" fill="#4b3933"/><path d="M134 128c10 8 22 8 32 0" stroke="#4b3933" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    cat: `<path d="M92 152V82l28 23 27-24 28 24 28-23v70c0 29-25 49-55 49s-56-20-56-49z" fill="#fff" opacity=".95"/><circle cx="130" cy="138" r="5" fill="#4b3933"/><circle cx="166" cy="138" r="5" fill="#4b3933"/><path d="M141 154h14M155 154c18 12 33 4 38-14" stroke="#4b3933" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    skull: `<path d="M98 94c0-34 28-56 63-56s61 23 61 56c0 23-14 42-34 51v26H135v-26c-22-8-37-27-37-51z" fill="#fff" opacity=".95"/><circle cx="139" cy="96" r="13" fill="#4b3933"/><circle cx="181" cy="96" r="13" fill="#4b3933"/><path d="M151 127h19M142 161h38" stroke="#4b3933" stroke-width="6" stroke-linecap="round"/>`,
    cream: `<path d="M90 161c18-55 82-111 127-74 39 32-6 75-39 43-17-17 6-39 24-26" ${common}/><path d="M77 164h151" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`
  };

  return `
    <svg role="img" aria-label="${title}" viewBox="0 0 300 210" xmlns="http://www.w3.org/2000/svg">
      <rect width="300" height="210" fill="${product.color}"/>
      <circle cx="246" cy="40" r="28" fill="#ffffff" opacity=".18"/>
      <rect x="22" y="22" width="256" height="166" rx="18" fill="#000000" opacity=".08"/>
      ${shapes[product.shape] || shapes.cream}
    </svg>
  `;
}

function getFilteredProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const materials = selectedValues("material");
  const themes = selectedValues("theme");
  const difficulty = difficultySelect.value;

  let products = window.MOLD_PRODUCTS.filter((product) => {
    const haystack = `${product.title} ${product.use} ${product.size}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesMaterials = materials.length === 0 || materials.some((value) => product.material.includes(value));
    const matchesThemes = themes.length === 0 || themes.some((value) => product.theme.includes(value));
    const matchesDifficulty = !difficulty || product.difficulty === difficulty;
    return matchesQuery && matchesMaterials && matchesThemes && matchesDifficulty;
  });

  if (sortSelect.value === "priceAsc") {
    products = products.sort((a, b) => a.price - b.price);
  } else if (sortSelect.value === "new") {
    products = products.sort((a, b) => (b.badge === "Новинка") - (a.badge === "Новинка"));
  } else {
    products = products.sort((a, b) => b.popular - a.popular);
  }

  return products;
}

function renderProducts() {
  const products = getFilteredProducts();
  grid.innerHTML = "";
  resultsCount.textContent = `${products.length} товаров в подборке`;

  products.forEach((product) => {
    const node = template.content.cloneNode(true);
    node.querySelector(".product-image").innerHTML = productSvg(product);
    node.querySelector(".badge").textContent = product.badge;
    node.querySelector("h3").textContent = product.title;
    node.querySelector(".product-meta").textContent = `${product.size} · ${product.use}`;
    node.querySelector(".tip").textContent = product.tip;
    node.querySelector(".price").textContent = `${product.price.toLocaleString("ru-RU")} ₽`;

    const specs = node.querySelector(".specs");
    [
      difficultyLabels[product.difficulty],
      ...product.material.slice(0, 3).map((item) => materialLabels[item])
    ].forEach((label) => {
      const li = document.createElement("li");
      li.textContent = label;
      specs.append(li);
    });

    grid.append(node);
  });
}

function clearChecks() {
  document.querySelectorAll("input[type='checkbox']").forEach((input) => {
    input.checked = false;
  });
}

function setCheckbox(name, value) {
  const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

function applyPreset(preset) {
  clearChecks();
  searchInput.value = "";
  difficultySelect.value = "";

  if (preset === "beginner") difficultySelect.value = "easy";
  if (preset === "mug") {
    searchInput.value = "круж";
    setCheckbox("material", "polymer-clay");
  }
  if (preset === "miniature") searchInput.value = "мини";
  if (preset === "bestseller") sortSelect.value = "popular";
  if (preset === "gift") {
    setCheckbox("theme", "animals");
    setCheckbox("theme", "magic");
  }

  presetButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.preset === preset);
  });
  renderProducts();
}

document.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
resetFilters.addEventListener("click", () => {
  clearChecks();
  searchInput.value = "";
  difficultySelect.value = "";
  sortSelect.value = "popular";
  presetButtons.forEach((button) => button.classList.remove("is-active"));
  renderProducts();
});
presetButtons.forEach((button) => button.addEventListener("click", () => applyPreset(button.dataset.preset)));

renderProducts();
