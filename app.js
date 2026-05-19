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
    cream: `<path d="M90 161c18-55 82-111 127-74 39 32-6 75-39 43-17-17 6-39 24-26" ${common}/><path d="M77 164h151" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`,
    berry: `<circle cx="106" cy="104" r="28" fill="#fff"/><circle cx="154" cy="95" r="24" fill="#fff" opacity=".92"/><circle cx="135" cy="137" r="22" fill="#fff" opacity=".86"/><path d="M98 66c18 16 38 14 58 0" ${common}/><path d="M132 58v36" ${common}/>` ,
    flower: `<path d="M88 128c24-40 74-42 122-72M102 94c5 20 25 30 46 28M144 74c7 25 31 34 58 25" ${common}/><circle cx="100" cy="96" r="18" fill="#fff"/><circle cx="151" cy="76" r="16" fill="#fff"/><circle cx="202" cy="56" r="17" fill="#fff"/>`,
    moon: `<path d="M163 54c-31 9-52 37-52 70 0 28 16 52 39 65-45-4-80-41-80-86 0-47 38-86 86-86 17 0 33 5 46 14-14 7-27 14-39 23z" fill="#fff"/><path d="M206 111l10 21 23 3-17 16 4 23-20-11-21 11 4-23-17-16 24-3z" fill="#fff" opacity=".92"/>`,
    cupcake: `<path d="M94 107c2-31 25-55 55-55 31 0 54 24 56 55" fill="#fff"/><path d="M96 112h107l-14 62h-79z" fill="#fff" opacity=".92"/><path d="M120 129v29M149 129v33M178 129v29" stroke="#4b3933" stroke-width="6" stroke-linecap="round"/>`
  };

  return `
    <svg role="img" aria-label="${title}" viewBox="0 0 300 232" xmlns="http://www.w3.org/2000/svg">
      <rect width="300" height="232" fill="${product.color}"/>
      <circle cx="252" cy="44" r="32" fill="#ffffff" opacity=".16"/>
      <circle cx="36" cy="198" r="54" fill="#ffffff" opacity=".10"/>
      <rect x="22" y="24" width="256" height="184" rx="20" fill="#000000" opacity=".08"/>
      ${shapes[product.shape] || shapes.cream}
      <text x="24" y="218" fill="#fff" opacity=".82" font-size="16" font-weight="800">Mold LAB</text>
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

function orderLink(product) {
  const text = encodeURIComponent(`Здравствуйте! Хочу уточнить наличие: ${product.title}, ${product.size}, цена ${product.price} руб. Материал для работы: `);
  return `https://vk.ru/mold_lab?message=${text}`;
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
    node.querySelector(".order-link").href = orderLink(product);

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

function injectProductSchema() {
  const oldSchema = document.querySelector("#productSchema");
  if (oldSchema) oldSchema.remove();

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Каталог силиконовых молдов Mold LAB",
    "itemListElement": window.MOLD_PRODUCTS.map((product, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": product.title,
        "description": `${product.size}. ${product.use}. ${product.tip}`,
        "category": "Silicone mold",
        "brand": {
          "@type": "Brand",
          "name": "Mold LAB"
        },
        "offers": {
          "@type": "Offer",
          "price": product.price,
          "priceCurrency": "RUB",
          "availability": "https://schema.org/InStock"
        }
      }
    }))
  };

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "productSchema";
  script.textContent = JSON.stringify(schema);
  document.head.append(script);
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
  if (preset === "careful") difficultySelect.value = "careful";

  presetButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.preset === preset);
  });
  renderProducts();
  document.querySelector("#catalog").scrollIntoView({ behavior: "smooth", block: "start" });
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

injectProductSchema();
renderProducts();
