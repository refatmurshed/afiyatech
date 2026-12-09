
/* =========================================================
   AFIYATECH - SOFTWARE DETAILS PAGE
   Dynamic data from data/demos.json
========================================================= */

document.addEventListener("DOMContentLoaded", loadProductDetails);

async function loadProductDetails() {
    const loading = document.getElementById("productLoading");
    const content = document.getElementById("productContent");
    const notFound = document.getElementById("productNotFound");

    try {
        const response = await fetch("data/demos.json");

        if (!response.ok) {
            throw new Error("Unable to load demos.json");
        }

        const data = await response.json();
        const params = new URLSearchParams(window.location.search);

        const productId = params.get("id");
        const productSlug = params.get("slug");

        const softwareList = Array.isArray(data.software)
            ? data.software
            : [];

        const product = softwareList.find(item => {
            if (item.status === "inactive") return false;

            return (
                (productId && String(item.id) === productId) ||
                (productSlug && item.slug === productSlug)
            );
        });

        if (!product) {
            showNotFound();
            return;
        }

        renderProduct(product, data.categories || []);

        if (loading) loading.hidden = true;
        if (notFound) notFound.hidden = true;
        if (content) content.hidden = false;

        initializeProductAnimations();

    } catch (error) {
        console.error("Software details error:", error);
        showNotFound();
    }

    function showNotFound() {
        if (loading) loading.hidden = true;
        if (content) content.hidden = true;
        if (notFound) notFound.hidden = false;
    }
}


/* =========================================================
   RENDER SOFTWARE DETAILS
========================================================= */

function renderProduct(product, categories) {

    const content = product.content || {};
    const media = product.media || {};
    const pricing = product.pricing || {};
    const demo = product.demo || {};
    const contact = product.contact || {};

    const category = categories.find(
        item => item.id === product.category_id
    );

    const categoryName = category?.name || "Software Solution";
    const name = product.name || "Software Solution";

    const email = contact.email || "afiyatech2000@gmail.com";

    const contactLink =
        "mailto:" + email +
        "?subject=" + encodeURIComponent("Inquiry about " + name);

    /* PAGE TITLE */

    document.title = name + " | AfiyaTech";

    setText("productBreadcrumbName", name);
    setText("productCategory", categoryName);
    setText("productId", product.id);
    setText("productName", name);
    setText("productTagline", content.tagline);
    setText("productShortDescription", content.short_description);
    setText("productOverviewText", content.overview);
    setText("productFullDescription", content.full_description);

    /* STATUS */

    const status = document.getElementById("productStatus");

    if (status) {
        status.textContent =
            product.status === "active" ? "Available" : "Coming Soon";
    }

    /* HERO IMAGE */

    const heroVisual = document.getElementById("productHeroVisual");
    const heroImage = document.getElementById("productHeroImage");

    const image =
        media.hero ||
        media.thumbnail ||
        product.thumbnail ||
        "";

    if (heroVisual && heroImage) {
        heroVisual.hidden = false;

        if (image) {
            heroImage.src = image;
            heroImage.alt = name + " preview";

            heroImage.onerror = () => {
                showImagePlaceholder(heroVisual, name);
            };
        } else {
            showImagePlaceholder(heroVisual, name);
        }
    }

    /* DEMO BUTTON */

    const primaryCTA = document.getElementById("primaryProductCTA");

    if (primaryCTA) {
        primaryCTA.href = demo.available && demo.url
            ? demo.url
            : contactLink;

        primaryCTA.textContent = demo.available
            ? "Explore Live Demo ↗"
            : "Request a Demo ↗";

        if (demo.available && demo.url) {
            primaryCTA.target = "_blank";
            primaryCTA.rel = "noopener noreferrer";
        }
    }

    /* HIGHLIGHTS */

    const highlights = [];

    if (product.type) {
        highlights.push({
            label: "SOLUTION TYPE",
            value: formatLabel(product.type)
        });
    }

    if (demo.available) {
        highlights.push({
            label: "LIVE DEMO",
            value: "Available"
        });
    }

    if (pricing.amount !== undefined || pricing.price !== undefined) {
        highlights.push({
            label: "PRICE",
            value: formatPrice(pricing)
        });
    }

    renderList("productHighlights", highlights, item => `
        <div class="product-highlight">
            <span>${escapeHTML(item.label)}</span>
            <strong>${escapeHTML(item.value)}</strong>
        </div>
    `);

    /* FEATURES */

    const features = toArray(product.features);

    renderList("productFeatures", features, (item, index) => {
        const feature = normalizeItem(item);

        return `
            <article class="product-feature-card">
                <span class="product-feature-number">
                    ${String(index + 1).padStart(2, "0")}
                </span>
                <h3>${escapeHTML(feature.name)}</h3>
                <p>${escapeHTML(feature.description)}</p>
            </article>
        `;
    });

    toggleSection("productFeaturesSection", features.length > 0);

    /* MODULES */

    const modules = toArray(product.modules);

    renderList("productModules", modules, (item, index) => {
        const module = normalizeItem(item);

        return `
            <article class="product-module-card">
                <span class="product-module-number">
                    MODULE ${String(index + 1).padStart(2, "0")}
                </span>
                <h3>${escapeHTML(module.name)}</h3>
                <p>${escapeHTML(module.description)}</p>
            </article>
        `;
    });

    toggleSection("productModulesSection", modules.length > 0);

    /* GALLERY */

    const gallery = toArray(media.gallery || media.screenshots);
    const gallerySection = document.getElementById("productGallerySection");

    if (gallery.length > 0 && gallerySection) {
        gallerySection.hidden = false;

        renderList("productGallery", gallery, (item, index) => {
            const image = typeof item === "string"
                ? item
                : item.image || item.url || item.src || "";

            const caption = typeof item === "object"
                ? item.caption || item.title || ""
                : "";

            if (!image) return "";

            return `
                <div class="product-gallery-item">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(caption || name + " screenshot " + (index + 1))}"
                        loading="lazy"
                    >
                    ${caption ? `
                        <div class="product-gallery-caption">
                            ${escapeHTML(caption)}
                        </div>
                    ` : ""}
                </div>
            `;
        });
    } else if (gallerySection) {
        gallerySection.hidden = true;
    }

    /* TECHNOLOGIES */

    const technologies = toArray(product.technologies);
    const platforms = toArray(product.platforms);

    renderTags("productTechnologies", technologies);
    renderTags("productPlatforms", platforms);

    toggleSection("productTechnologiesGroup", technologies.length > 0);
    toggleSection("productPlatformsGroup", platforms.length > 0);

    toggleSection(
        "productTechSection",
        technologies.length > 0 || platforms.length > 0
    );

    /* PRICING */

    setText("productPrice", formatPrice(pricing));

    setText(
        "productBilling",
        pricing.billing || pricing.period || "One-time / Custom"
    );

    setText(
        "productPricingNote",
        pricing.note ||
        pricing.description ||
        "Contact us to discuss the right package for your requirements."
    );

    renderList(
        "productPricingIncludes",
        toArray(pricing.includes),
        item => {
            const value = typeof item === "string"
                ? item
                : item.name || item.title || "";

            return `<li>✓ ${escapeHTML(value)}</li>`;
        }
    );

    toggleSection(
        "productPricingSection",
        Object.keys(pricing).length > 0
    );

    /* REQUIREMENTS */

    const requirements = toArray(product.requirements);
    const targetUsers = toArray(product.target_users);

    renderList("productRequirements", requirements, item => {
        const value = typeof item === "string"
            ? item
            : item.name || item.description || item.title || "";

        return `<li>${escapeHTML(value)}</li>`;
    });

    renderList("productTargetUsers", targetUsers, item => {
        const value = typeof item === "string"
            ? item
            : item.name || item.title || "";

        return `<li>${escapeHTML(value)}</li>`;
    });

    toggleSection(
        "productRequirementsSection",
        requirements.length > 0 || targetUsers.length > 0
    );

    /* FINAL CONTACT SECTION */

    setText(
        "productContactText",
        contact.message ||
        "Interested in " + name +
        "? Contact AfiyaTech to discuss pricing, features and implementation."
    );

    const contactButton =
        document.getElementById("productContactButton");

    if (contactButton) {
        contactButton.href = contactLink;
    }
}


/* =========================================================
   HELPER FUNCTIONS
========================================================= */

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "";
    }
}


function toggleSection(id, visible) {
    const element = document.getElementById(id);

    if (element) {
        element.hidden = !visible;
    }
}


function renderList(id, items, template) {
    const element = document.getElementById(id);

    if (!element) return;

    element.innerHTML = items
        .map((item, index) => template(item, index))
        .filter(Boolean)
        .join("");
}


function renderTags(id, items) {
    renderList(id, items, item => {
        const value = typeof item === "string"
            ? item
            : item.name || item.title || item.label || "";

        return value
            ? `<span class="product-tech-tag">${escapeHTML(value)}</span>`
            : "";
    });
}


function toArray(value) {
    if (Array.isArray(value)) return value;

    if (typeof value === "string" && value.trim()) {
        return value.split(",").map(item => item.trim()).filter(Boolean);
    }

    return [];
}


function normalizeItem(item) {
    if (typeof item === "string") {
        return {
            name: item,
            description: ""
        };
    }

    return {
        name: item.name || item.title || item.label || "Item",
        description: item.description || item.details || ""
    };
}


function formatLabel(value) {
    return String(value || "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, char => char.toUpperCase());
}


function formatPrice(pricing) {
    const amount = pricing.amount ?? pricing.price;

    if (amount === undefined || amount === null || amount === "") {
        return pricing.custom ? "Custom Pricing" : "Contact for Price";
    }

    if (String(amount).toLowerCase() === "custom") {
        return "Custom Pricing";
    }

    const currency = pricing.currency || "BDT";

    if (typeof amount === "number" || !isNaN(Number(amount))) {
        return currency + " " + Number(amount).toLocaleString("en-US");
    }

    return String(amount);
}


function showImagePlaceholder(container, name) {
    container.innerHTML = `
        <div class="product-image-placeholder">
            <span class="placeholder-mark">A.</span>
            <span>${escapeHTML(name)}</span>
            <small>SOFTWARE PREVIEW</small>
        </div>
    `;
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


/* =========================================================
   SCROLL REVEAL ANIMATION
========================================================= */

function initializeProductAnimations() {
    const elements = document.querySelectorAll(`
        .product-highlight,
        .product-feature-card,
        .product-module-card,
        .product-gallery-item,
        .product-requirement-card,
        .product-tech-tag
    `);

    if (!("IntersectionObserver" in window)) {
        elements.forEach(element => {
            element.classList.add("pd-visible");
        });
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("pd-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    elements.forEach(element => {
        element.classList.add("pd-reveal");
        observer.observe(element);
    });
}
