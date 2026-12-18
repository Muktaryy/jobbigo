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

// Connect the frontend search to the Jobbigo backend
async function runJobSearch(filters) {
  try {
    const params = new URLSearchParams({
      q: filters.job,
      location: filters.location,
      sort: filters.sortBy,
    });

    const response = await fetch(`http://localhost:3000/api/jobs?${params}`);

    if (!response.ok) {
      throw new Error("Could not fetch jobs.");
    }

    const data = await response.json();

    console.log("Jobs received from backend:", data);
  } catch (error) {
    console.error("Job search error:", error);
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
