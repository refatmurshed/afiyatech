document.addEventListener("DOMContentLoaded", function () {

    // MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const nav = document.getElementById("nav");

    function closeMobileMenu() {
        if (!nav || !menuToggle) return;

        nav.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");

        const softwareItem = nav.querySelector(".software-nav-item");
        if (softwareItem) {
            softwareItem.classList.remove("is-open");
            const toggle = softwareItem.querySelector(".software-nav-toggle");
            if (toggle) toggle.setAttribute("aria-expanded", "false");
        }

        nav.querySelectorAll(".software-dropdown-category.is-open")
            .forEach(item => item.classList.remove("is-open"));
    }

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", function () {
            const isOpen = nav.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        nav.addEventListener("click", function (event) {
            if (event.target.closest("a")) {
                closeMobileMenu();
            }
        });

        document.addEventListener("click", function (event) {
            if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
                closeMobileMenu();
            }
        });
    }


    // COPYRIGHT YEAR
    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    // HEADER SCROLL EFFECT
    const header = document.getElementById("header");

    function updateHeader() {
        if (header) {
            header.classList.toggle("scrolled", window.scrollY > 30);
        }
    }

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();


    // SOFTWARE NAVIGATION
    function createSlug(value) {
        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function addSoftwareNavigation(data) {
        if (!nav) return;

        const categories = Array.isArray(data.categories)
            ? data.categories
            : [];

        const software = Array.isArray(data.software)
            ? data.software.filter(item => item.status === "active")
            : [];

        let softwareLink = nav.querySelector('a[href="softwares.html"]');

        if (!softwareLink) {
            softwareLink = document.createElement("a");
            softwareLink.href = "softwares.html";
            softwareLink.textContent = "Software";

            const servicesLink = nav.querySelector('a[href="services.html"]');

            if (servicesLink) {
                servicesLink.insertAdjacentElement("afterend", softwareLink);
            } else {
                nav.appendChild(softwareLink);
            }
        }

        // Remove old generated wrapper if present
        const oldWrapper = nav.querySelector(".software-nav-item");
        if (oldWrapper) oldWrapper.remove();

        // Create wrapper
        const wrapper = document.createElement("div");
        wrapper.className = "software-nav-item";

        softwareLink.parentNode.insertBefore(wrapper, softwareLink);
        wrapper.appendChild(softwareLink);

        softwareLink.classList.add("software-nav-link");

        // Toggle button
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "software-nav-toggle";
        toggle.setAttribute("aria-label", "Open software menu");
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = '<span class="software-nav-arrow">⌄</span>';

        wrapper.appendChild(toggle);

        // Dropdown
        const dropdown = document.createElement("div");
        dropdown.className = "software-dropdown";

        const dropdownHeader = document.createElement("div");
        dropdownHeader.className = "software-dropdown-header";
        dropdownHeader.innerHTML = `
            <div>
                <span class="software-dropdown-kicker">AFIYATECH SOFTWARE</span>
                <h3>Explore our solutions</h3>
            </div>
            <a href="softwares.html">View all software ↗</a>
        `;

        dropdown.appendChild(dropdownHeader);

        const categoryGrid = document.createElement("div");
        categoryGrid.className = "software-dropdown-grid";

        categories.forEach(category => {
            if (category.status === "inactive") return;

            const categoryId = category.id || category.category_id;
            const categoryName = category.name || category.title;

            if (!categoryId || !categoryName) return;

            const categorySlug = category.slug || createSlug(categoryName);

            const categorySoftware = software.filter(item =>
                item.category_id === categoryId
            );

            if (categorySoftware.length === 0) return;

            const group = document.createElement("div");
            group.className = "software-dropdown-category";

            const heading = document.createElement("div");
            heading.className = "software-category-heading";

            const categoryLink = document.createElement("a");
            categoryLink.href =
                "softwares.html?category=" + encodeURIComponent(categorySlug);
            categoryLink.textContent = categoryName;
            categoryLink.className = "software-dropdown-title";

            const categoryToggle = document.createElement("button");
            categoryToggle.type = "button";
            categoryToggle.className = "software-category-toggle";
            categoryToggle.setAttribute("aria-expanded", "false");
            categoryToggle.setAttribute("aria-label", "Expand " + categoryName);
            categoryToggle.innerHTML = "⌄";

            heading.appendChild(categoryLink);
            heading.appendChild(categoryToggle);
            group.appendChild(heading);

            const list = document.createElement("div");
            list.className = "software-dropdown-list";

            categorySoftware.forEach(item => {
                const itemLink = document.createElement("a");
                itemLink.href =
                    "demo-details.html?id=" + encodeURIComponent(item.id);
                itemLink.textContent = item.name;
                itemLink.className = "software-dropdown-item";

                list.appendChild(itemLink);
            });

            group.appendChild(list);
            categoryGrid.appendChild(group);

            categoryToggle.addEventListener("click", function () {
                const isOpen = group.classList.toggle("is-open");
                categoryToggle.setAttribute("aria-expanded", String(isOpen));
            });
        });

        dropdown.appendChild(categoryGrid);
        wrapper.appendChild(dropdown);

        // Software menu toggle
        toggle.addEventListener("click", function () {
            const isOpen = wrapper.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    fetch("data/demos.json")
        .then(response => {
            if (!response.ok) {
                throw new Error("Unable to load demos.json");
            }
            return response.json();
        })
        .then(data => addSoftwareNavigation(data))
        .catch(error => {
            console.error("AfiyaTech database error:", error);
        });


    // CONTACT FORM
    const contactForm = document.getElementById("contactForm");

    if (contactForm) {
        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("contactName").value.trim();
            const email = document.getElementById("contactEmail").value.trim();
            const service = document.getElementById("contactService").value;
            const message = document.getElementById("contactMessage").value.trim();
            const formMessage = document.getElementById("formMessage");

            if (!name || !email || !service || !message) {
                if (formMessage) {
                    formMessage.textContent = "Please complete all fields.";
                }
                return;
            }

            const subject = encodeURIComponent("Project Enquiry - " + service);

            const body = encodeURIComponent(
                "Name: " + name + "\n" +
                "Email: " + email + "\n" +
                "Service: " + service + "\n\n" +
                "Project Details:\n" + message
            );

            if (formMessage) {
                formMessage.textContent = "Opening your email application...";
            }

            window.location.href =
                "mailto:afiyatech2000@gmail.com?subject=" +
                subject + "&body=" + body;
        });
    }

});
