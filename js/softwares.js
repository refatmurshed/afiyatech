
const SOFTWARES_URL = "data/demos.json";

const softwareGrid = document.getElementById("softwareGrid");
const softwareSearch = document.getElementById("softwareSearch");
const softwareCategory = document.getElementById("softwareCategory");
const softwareCount = document.getElementById("softwareCount");
const softwarePagination = document.getElementById("softwarePagination");
const softwareEmpty = document.getElementById("softwareEmpty");

const ITEMS_PER_PAGE = 6;

let allSoftwares = [];
let filteredSoftwares = [];
let currentPage = 1;

async function loadSoftwares() {
    try {
        const response = await fetch(SOFTWARES_URL);

        if (!response.ok) {
            throw new Error("Unable to load software data.");
        }

        const data = await response.json();

        allSoftwares = data.filter(item => item.status === "published");

        loadCategories();
        applyFilters();

    } catch (error) {
        softwareGrid.innerHTML = `
            <p>Unable to load software collection. Please refresh the page.</p>
        `;
        softwareCount.textContent = "Software data unavailable.";
        console.error(error);
    }
}

function loadCategories() {
    const categories = [...new Set(
        allSoftwares.map(item => item.category).filter(Boolean)
    )].sort();

    softwareCategory.innerHTML = `<option value="all">All Categories</option>`;

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        softwareCategory.appendChild(option);
    });
}

function applyFilters() {
    const searchText = softwareSearch.value.trim().toLowerCase();
    const selectedCategory = softwareCategory.value;

    filteredSoftwares = allSoftwares.filter(item => {
        const searchableText = [
            item.name,
            item.category,
            item.description,
            item.meta,
            ...(item.technologies || [])
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            item.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    currentPage = 1;
    renderSoftwares();
}

function renderSoftwares() {
    const totalItems = filteredSoftwares.length;
    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filteredSoftwares.slice(
        start,
        start + ITEMS_PER_PAGE
    );

    softwareCount.textContent =
        `${totalItems} software${totalItems !== 1 ? "s" : ""} available`;

    softwareEmpty.hidden = totalItems !== 0;

    if (totalItems === 0) {
        softwareGrid.innerHTML = "";
        softwarePagination.innerHTML = "";
        return;
    }

    softwareGrid.innerHTML = pageItems.map(item => `
        <article class="portfolio-card">

            <div class="portfolio-art ${escapeHTML(item.art_class || "")}">
                <span>${escapeHTML(item.number || "")} / ${escapeHTML(item.meta || "")}</span>
                <div class="art-symbol">${escapeHTML(item.symbol || "◇")}</div>
                <b>${escapeHTML(item.art_title || item.name).replace(/\n/g, "<br>")}</b>
            </div>

            <div class="portfolio-info">
                <span class="product-meta">${escapeHTML(item.meta || item.category)}</span>
                <h3>${escapeHTML(item.name)}</h3>
                <p>${escapeHTML(item.description)}</p>
                <a href="demo-details.html?id=${encodeURIComponent(item.id)}" class="text-link">
                    View details ↗
                </a>
            </div>

        </article>
    `).join("");

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    if (totalPages <= 1) {
        softwarePagination.innerHTML = "";
        return;
    }

    let buttons = "";

    buttons += `
        <button class="page-btn" data-page="${currentPage - 1}"
            ${currentPage === 1 ? "disabled" : ""}>
            ← Previous
        </button>
    `;

    for (let page = 1; page <= totalPages; page++) {
        buttons += `
            <button class="page-btn ${page === currentPage ? "active" : ""}"
                data-page="${page}">
                ${page}
            </button>
        `;
    }

    buttons += `
        <button class="page-btn" data-page="${currentPage + 1}"
            ${currentPage === totalPages ? "disabled" : ""}>
            Next →
        </button>
    `;

    softwarePagination.innerHTML = buttons;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

softwareSearch.addEventListener("input", applyFilters);
softwareCategory.addEventListener("change", applyFilters);

softwarePagination.addEventListener("click", event => {
    const button = event.target.closest("[data-page]");

    if (!button || button.disabled) return;

    currentPage = Number(button.dataset.page);
    renderSoftwares();

    document.querySelector(".section").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

loadSoftwares();
