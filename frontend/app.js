const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");

  menuToggle.textContent = isOpen ? "×" : "☰";
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Stäng meny" : "Öppna meny");
});

// 2. FILTER MODAL

const searchForm = document.getElementById("hero-search-form");
const jobInput = document.getElementById("job-search");
const locationInput = document.getElementById("location-search");

const openFilterBtn = document.getElementById("open-filter-btn");
const closeFilterBtn = document.getElementById("close-filter-btn");
const clearFiltersBtn = document.getElementById("clear-filters-btn");
const applyFiltersBtn = document.getElementById("apply-filters-btn");

const filterBackdrop = document.getElementById("filter-backdrop");
const filterCityInput = document.getElementById("filter-city");
const filterNoExpCheckbox = document.getElementById("filter-no-exp");
const filterBadge = document.getElementById("filter-badge");

const quickFiltersWrap = document.getElementById("quick-filters");
const modalCategoriesWrap = document.getElementById("modal-categories");

// Store the selected search filters
const activeFilters = {
  job: "",
  location: "",
  categories: [],
  sortBy: "newest",
  noExperience: false,
};

// Display job advertisements on the website
function displayJobs(jobs) {
  const jobsList = document.getElementById("jobs-list");
  const jobsCount = document.getElementById("jobs-count");

  jobsList.replaceChildren();
  jobsCount.textContent = `${jobs.length} jobb visas`;

  if (jobs.length === 0) {
    jobsList.textContent = "Inga jobb hittades.";
    return;
  }

  jobs.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";

    const title = document.createElement("h3");
    title.textContent = job.headline || "Jobbtitel saknas";

    const employer = document.createElement("p");
    employer.textContent = job.employer?.name || "Arbetsgivare saknas";

    const location = document.createElement("p");
    location.textContent =
      [job.workplace_address?.municipality, job.workplace_address?.region]
        .filter(Boolean)
        .join(", ") || "Plats saknas";

    const employment = document.createElement("p");
    employment.textContent = job.employment_type?.label || "";

    const workingHours = document.createElement("p");
    workingHours.textContent = job.working_hours_type?.label
      ? `Arbetstid: ${job.working_hours_type.label}`
      : "";

    const publicationDate = document.createElement("p");

    if (job.publication_date) {
      const date = new Date(job.publication_date);

      if (!Number.isNaN(date.getTime())) {
        publicationDate.textContent = `Publicerad: ${date.toLocaleDateString("sv-SE")}`;
      }
    }

    card.append(title, employer, location);

    if (employment.textContent) {
      card.appendChild(employment);
    }

    if (workingHours.textContent) {
      card.appendChild(workingHours);
    }

    if (publicationDate.textContent) {
      card.appendChild(publicationDate);
    }

    const jobUrl = job.application_details?.url || job.webpage_url;

    if (jobUrl) {
      try {
        const url = new URL(jobUrl);

        if (url.protocol === "https:" || url.protocol === "http:") {
          const link = document.createElement("a");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Läs mer och ansök";

          card.appendChild(link);
        }
      } catch {
        // Ignore invalid job links.
      }
    }

    jobsList.appendChild(card);
  });
}

// Search jobs through the Jobbigo backend
async function runJobSearch(filters) {
  const jobsList = document.getElementById("jobs-list");
  const jobsCount = document.getElementById("jobs-count");

  jobsList.textContent = "Söker efter lediga jobb...";
  jobsCount.textContent = "Söker...";

  try {
    const params = new URLSearchParams({
      q: filters.job || "",
      location: filters.location || "",
      sort: filters.sortBy || "newest",
    });

    const response = await fetch(
      `https://backend-alpha-ruddy-96.vercel.app/api/jobs?${params}`,
    );
    if (!response.ok) {
      throw new Error("Kunde inte hämta jobb.");
    }

    const data = await response.json();

    displayJobs(data.hits || []);

    console.log("Jobs received from backend:", data);
  } catch (error) {
    console.error("Job search error:", error);

    jobsList.textContent = "Det gick inte att hämta jobb. Försök igen senare.";

    jobsCount.textContent = "Något gick fel";
  }
}
// Update the filter buttons and selected values
function updateFilterUI() {
  const count =
    (activeFilters.location ? 1 : 0) +
    activeFilters.categories.length +
    (activeFilters.noExperience ? 1 : 0) +
    (activeFilters.sortBy !== "newest" ? 1 : 0);

  openFilterBtn.classList.toggle("has-filters", count > 0);

  filterBadge.textContent = count;
  filterBadge.classList.toggle("visible", count > 0);

  // Update quick filter buttons
  const allChip = quickFiltersWrap.querySelector('[data-category="all"]');

  allChip.classList.toggle("active", activeFilters.categories.length === 0);

  quickFiltersWrap
    .querySelectorAll('.filter-chip:not([data-category="all"])')
    .forEach((chip) => {
      chip.classList.toggle(
        "active",
        activeFilters.categories.includes(chip.dataset.category),
      );
    });

  // Update category buttons in the filter modal
  modalCategoriesWrap.querySelectorAll(".modal-pill").forEach((pill) => {
    pill.classList.toggle(
      "active",
      activeFilters.categories.includes(pill.dataset.category),
    );
  });

  // Update filter inputs
  filterCityInput.value = activeFilters.location;
  locationInput.value = activeFilters.location;
  filterNoExpCheckbox.checked = activeFilters.noExperience;

  const sortRadio = document.querySelector(
    `input[name="sort-by"][value="${activeFilters.sortBy}"]`,
  );

  if (sortRadio) {
    sortRadio.checked = true;
  }
}

// Select or deselect a job category
function toggleCategory(category) {
  if (activeFilters.categories.includes(category)) {
    activeFilters.categories = activeFilters.categories.filter(
      (item) => item !== category,
    );
  } else {
    activeFilters.categories.push(category);
  }
}

// Open filter modal
function openFilterModal() {
  activeFilters.location = locationInput.value.trim();

  updateFilterUI();

  filterBackdrop.classList.add("open");
  filterBackdrop.setAttribute("aria-hidden", "false");

  document.body.style.overflow = "hidden";

  closeFilterBtn.focus();
}

// Close filter modal
function closeFilterModal() {
  filterBackdrop.classList.remove("open");
  filterBackdrop.setAttribute("aria-hidden", "true");

  document.body.style.overflow = "";

  openFilterBtn.focus();
}

// Open and close buttons
openFilterBtn.addEventListener("click", openFilterModal);
closeFilterBtn.addEventListener("click", closeFilterModal);

// Close when clicking outside the modal
filterBackdrop.addEventListener("click", (event) => {
  if (event.target === filterBackdrop) {
    closeFilterModal();
  }
});

// Close with Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && filterBackdrop.classList.contains("open")) {
    closeFilterModal();
  }
});

// Quick category buttons
quickFiltersWrap.addEventListener("click", (event) => {
  const chip = event.target.closest(".filter-chip");

  if (!chip) return;

  const category = chip.dataset.category;

  if (category === "all") {
    activeFilters.categories = [];
  } else {
    toggleCategory(category);
  }

  updateFilterUI();
  runJobSearch({ ...activeFilters });
});

// Category buttons inside the modal
modalCategoriesWrap.addEventListener("click", (event) => {
  const pill = event.target.closest(".modal-pill");

  if (!pill) return;

  toggleCategory(pill.dataset.category);
  updateFilterUI();
});

// Clear filters
clearFiltersBtn.addEventListener("click", () => {
  activeFilters.location = "";
  activeFilters.categories = [];
  activeFilters.sortBy = "newest";
  activeFilters.noExperience = false;

  updateFilterUI();
});

// Apply filters
applyFiltersBtn.addEventListener("click", () => {
  activeFilters.job = jobInput.value.trim();
  activeFilters.location = filterCityInput.value.trim();
  activeFilters.noExperience = filterNoExpCheckbox.checked;

  activeFilters.sortBy =
    document.querySelector('input[name="sort-by"]:checked')?.value || "newest";

  updateFilterUI();
  closeFilterModal();

  runJobSearch({ ...activeFilters });
});

// Search form
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  activeFilters.job = jobInput.value.trim();
  activeFilters.location = locationInput.value.trim();

  updateFilterUI();
  runJobSearch({ ...activeFilters });
});

// Set initial filter appearance
updateFilterUI();

// Load jobs when the homepage opens
runJobSearch(activeFilters);
