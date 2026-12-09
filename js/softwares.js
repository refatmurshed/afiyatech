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
let allCategories = [];
let currentPage = 1;

// ================= LOAD DATA =================

async function loadSoftwares() {
    try {
        const response = await fetch(SOFTWARES_URL);

        if (!response.ok) {
            throw new Error("Unable to load software data.");
        }

        const data = await response.json();

        allCategories = Array.isArray(data.categories)
            ? data.categories
            : [];

        allSoftwares = Array.isArray(data.software)
            ? data.software
            : Array.isArray(data)
                ? data
                : [];

        allSoftwares = allSoftwares.filter(item =>
            String(item.status || "").toLowerCase() === "active"
        );

        loadCategories();
        applyFilters();

    } catch (error) {
        softwareGrid.innerHTML = `
            <p>Unable to load software collection. Please refresh the page.</p>
        `;

        softwareCount.textContent = "Software data unavailable.";

        console.error("Software loading error:", error);
    }
}

// ================= CATEGORY =================

function getCategoryName(categoryId) {
    const category = allCategories.find(item =>
        String(item.id) === String(categoryId)
    );

    return category ? category.name : "Software Solution";
}

function loadCategories() {
    softwareCategory.innerHTML = `
        <option value="all">All Categories</option>
    `;

    allCategories.forEach(category => {
        if (category.status &&
            String(category.status).toLowerCase() !== "active") {
            return;
        }

        const option = document.createElement("option");

        option.value = category.id;
        option.textContent = category.name;

        softwareCategory.appendChild(option);
    });
}

// ================= FILTER =================

function applyFilters() {
    const searchText = softwareSearch.value.trim().toLowerCase();
    const selectedCategory = softwareCategory.value;

    filteredSoftwares = allSoftwares.filter(item => {
        const categoryName = getCategoryName(item.category_id);

        const content = item.content || {};

        const technologies = Array.isArray(item.technologies)
            ? item.technologies.map(tech =>
                typeof tech === "object"
                    ? tech.name || ""
                    : tech
            ).join(" ")
            : "";

        const searchableText = [
            item.name,
            item.id,
            item.slug,
            categoryName,
            content.tagline,
            content.short_description,
            content.overview,
            technologies
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            String(item.category_id) === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    currentPage = 1;
    renderSoftwares();
}

// ================= RENDER SOFTWARE =================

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

    softwareGrid.innerHTML = pageItems.map(item => {
        const content = item.content || {};

        const categoryName = getCategoryName(item.category_id);

        const description =
            content.short_description ||
            content.tagline ||
            content.overview ||
            "Explore this software solution and discover how it can improve your workflow.";

        const thumbnail = item.thumbnail || "";

        const softwareId = encodeURIComponent(item.id || "");

        const imageContent = thumbnail
            ? `
                <img
                    src="${escapeHTML(thumbnail)}"
                    alt="${escapeHTML(item.name)}"
                    loading="lazy"
                    onerror="this.style.display='none'"
                >
            `
            : `
                <div class="software-art-placeholder">
                    <span>A.</span>
                </div>
            `;

        return `
            <article class="portfolio-card">

                <div class="portfolio-art">

                    ${imageContent}

                    <span class="software-card-category">
                        ${escapeHTML(categoryName)}
                    </span>

                </div>

                <div class="portfolio-info">

                    <span class="product-meta">
                        ${escapeHTML(categoryName)}
                    </span>

                    <h3>${escapeHTML(item.name)}</h3>

                    <p>${escapeHTML(description)}</p>

                    <a
                        href="demo-details.html?id=${softwareId}"
                        class="text-link"
                    >
                        View Details ↗
                    </a>

                </div>

            </article>
        `;
    }).join("");

    renderPagination(totalPages);
}

// ================= PAGINATION =================

function renderPagination(totalPages) {
    if (totalPages <= 1) {
        softwarePagination.innerHTML = "";
        return;
    }

    let buttons = `
        <button
            class="page-btn"
            data-page="${currentPage - 1}"
            ${currentPage === 1 ? "disabled" : ""}
        >
            ← Previous
        </button>
    `;

    for (let page = 1; page <= totalPages; page++) {
        buttons += `
            <button
                class="page-btn ${page === currentPage ? "active" : ""}"
                data-page="${page}"
            >
                ${page}
            </button>
        `;
    }

    buttons += `
        <button
            class="page-btn"
            data-page="${currentPage + 1}"
            ${currentPage === totalPages ? "disabled" : ""}
        >
            Next →
        </button>
    `;

    softwarePagination.innerHTML = buttons;
}

// ================= SECURITY =================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// ================= EVENTS =================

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

// ================= START =================

loadSoftwares();
