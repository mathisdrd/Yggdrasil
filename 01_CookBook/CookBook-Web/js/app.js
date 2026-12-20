/**
 * CookBook Web — Logique applicative principale
 * Conversion fidèle des vues SwiftUI (BookView, CardView, TagView, RecipeView,
 * AddRecipeView, EditRecipeView, AddTagView, PlanningView, SettingsView,
 * AppliancesView, AddApplianceView, EditApplianceView, WhatsNewView,
 * ComingSoonView, SearchView).
 */

const state = {
  recipes: [],
  tags: [],
  appliances: [],
  activeTab: "book",
  viewStack: ["book"], // NavigationStack simulée
  currentTagId: null,
  currentRecipeId: null,
  searchQuery: "",
  theme: localStorage.getItem("appTheme") || "system",
  notifications: localStorage.getItem("notificationsEnabled") !== "false",
  sheetOnCloseGuard: null,
};

// Cartes vedettes de BookView.swift
const FEATURED_CARDS = [
  {
    name: "Starter",
    subtitle: "Starter dishes to begin the meal.",
    fallbackImage: "assets/images/Starter.jpg",
  },
  {
    name: "Main",
    subtitle: "The main course of the meal.",
    fallbackImage: "assets/images/Main.jpg",
  },
  {
    name: "Dessert",
    subtitle: "Drooling desserts for an end in beauty",
    fallbackImage: "assets/images/Dessert.jpg",
  },
];

// ============================================================================
// Utilitaires
// ============================================================================

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2800);
}

function applyTheme(theme) {
  state.theme = theme;
  localStorage.setItem("appTheme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}

// ============================================================================
// Chargement des données depuis le backend PHP
// ============================================================================

async function refreshAllData() {
  try {
    const [recipes, tags, appliances] = await Promise.all([
      API.getRecipes(),
      API.getTags(),
      API.getAppliances(),
    ]);
    state.recipes = recipes;
    state.tags = tags;
    state.appliances = appliances;
    renderCurrentView();
  } catch (err) {
    showToast(`Impossible de charger les données : ${err.message}`, true);
  }
}

// ============================================================================
// Navigation (TabView + NavigationStack)
// ============================================================================

function switchTab(tab) {
  state.activeTab = tab;
  state.viewStack = [tab];
  state.currentTagId = null;
  state.currentRecipeId = null;

  document.querySelectorAll(".tab-btn, .tab-search-btn").forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("active", active);
    if (active) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  renderCurrentView();
  window.scrollTo({ top: 0, behavior: "instant" });

  if (tab === "search") {
    setTimeout(() => document.getElementById("search-input")?.focus(), 40);
  }
}

function pushView(viewName, params = {}) {
  if (params.tagId !== undefined) state.currentTagId = params.tagId;
  if (params.recipeId !== undefined) state.currentRecipeId = params.recipeId;
  state.viewStack.push(viewName);
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function popView() {
  if (state.viewStack.length > 1) {
    state.viewStack.pop();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

function currentViewName() {
  return state.viewStack[state.viewStack.length - 1];
}

function renderCurrentView() {
  const viewName = currentViewName();

  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  const isFormBg = viewName === "settings" || viewName === "appliances";
  document.body.classList.toggle("form-bg", isFormBg);

  const backBtn = document.getElementById("btn-nav-back");
  const brand = document.getElementById("nav-brand");
  const backLabel = document.getElementById("nav-back-label");
  const titleEl = document.getElementById("nav-title");
  const actionsEl = document.getElementById("nav-actions");

  const hasBack = state.viewStack.length > 1;
  backBtn.classList.toggle("hidden", !hasBack);
  brand.classList.toggle("hidden", hasBack || viewName !== "book");

  if (hasBack) {
    const prev = state.viewStack[state.viewStack.length - 2];
    const labels = {
      book: "CookBook",
      tag: state.tags.find((t) => t.id === state.currentTagId)?.name || "Tag",
      settings: "Settings",
      search: "Search",
    };
    backLabel.textContent = labels[prev] || "Retour";
  }

  actionsEl.innerHTML = "";

  switch (viewName) {
    case "book":
      titleEl.textContent = "CookBook";
      if (state.recipes.length > 0) {
        actionsEl.innerHTML = `
          <button id="btn-add-recipe-top" class="btn-prominent btn-circle" type="button" aria-label="Ajouter une recette">
            ${renderIcon("plus")}
          </button>
        `;
        document.getElementById("btn-add-recipe-top").addEventListener("click", () => openRecipeSheet(null));
      }
      renderBookView();
      break;

    case "tag": {
      const tag = state.tags.find((t) => t.id === state.currentTagId);
      titleEl.textContent = tag ? tag.name : "Tag";
      if (tag && !tag.persistent) {
        actionsEl.innerHTML = `
          <button id="btn-delete-tag-top" class="btn-icon-plain danger" type="button" aria-label="Supprimer le tag">
            ${renderIcon("trash")}
          </button>
        `;
        document.getElementById("btn-delete-tag-top").addEventListener("click", () => confirmDeleteTag(tag));
      }
      renderTagView(tag);
      break;
    }

    case "recipe": {
      const recipe = state.recipes.find((r) => r.id === state.currentRecipeId);
      titleEl.textContent = recipe ? recipe.title : "Recette";
      if (recipe) {
        actionsEl.innerHTML = `
          <button id="btn-edit-recipe-top" class="btn-prominent" type="button">Edit</button>
        `;
        document.getElementById("btn-edit-recipe-top").addEventListener("click", () => openRecipeSheet(recipe));
      }
      renderRecipeView(recipe);
      break;
    }

    case "planning":
      titleEl.textContent = "Planning";
      break;

    case "settings":
      titleEl.textContent = "Settings";
      renderSettingsView();
      break;

    case "appliances":
      titleEl.textContent = "Kitchen's Appliances";
      renderAppliancesView();
      break;

    case "search":
      titleEl.textContent = "Search";
      runSearchRender();
      break;
  }
}

// ============================================================================
// 01_BookView — Accueil du cahier & CardView
// ============================================================================

function getRandomCoverForTag(tagId) {
  const withCovers = state.recipes.filter(
    (r) => r.coverImage && r.tags.some((t) => t.id === tagId)
  );
  if (withCovers.length === 0) return null;
  const pick = withCovers[Math.floor(Math.random() * withCovers.length)];
  return pick.coverImage;
}

function renderBookView() {
  const container = document.getElementById("book-container");

  if (state.recipes.length === 0) {
    container.innerHTML = `
      <div class="empty-view">
        <div class="empty-icon">${renderIcon("book")}</div>
        <h2 class="empty-title">Aucune recette</h2>
        <p class="empty-desc">
          Ajoutez des recettes à votre livre pour les retrouver rapidement (count : ${state.recipes.length}).
        </p>
        <div class="empty-cta">
          <button id="btn-empty-add-recipe" class="btn-prominent btn-block" type="button">
            Ajouter une recette
          </button>
        </div>
      </div>
    `;
    document.getElementById("btn-empty-add-recipe").addEventListener("click", () => openRecipeSheet(null));
    return;
  }

  // Cartes du carrousel "For a complete meal"
  const cardsHtml = FEATURED_CARDS.map((card) => {
    const tag = state.tags.find((t) => t.name === card.name);
    if (!tag) return "";
    const imgUrl = getRandomCoverForTag(tag.id) || card.fallbackImage;
    const mediaHtml = imgUrl
      ? `<img class="meal-card-img" src="${escapeHtml(imgUrl)}" alt="${escapeHtml(tag.name)}" loading="lazy" />`
      : `<div class="meal-card-placeholder">${renderIcon("questionmark.app.dashed")}</div>`;
    return `
      <button class="meal-card" type="button" data-open-tag="${escapeHtml(tag.id)}">
        ${mediaHtml}
        <div class="meal-card-body">
          <h3 class="meal-card-title">${escapeHtml(tag.name)}</h3>
          <p class="meal-card-subtitle">${escapeHtml(card.subtitle)}</p>
        </div>
      </button>
    `;
  }).join("");

  // Capsules FlowLayout de navigation par tags
  const tagsHtml = state.tags.map((tag) => `
    <button class="tag-pill tag-nav-pill" type="button" data-open-tag="${escapeHtml(tag.id)}">
      <span class="tag-nav-left">
        <span>${escapeHtml(tag.name)}</span>
      </span>
      <span class="tag-nav-left">
        <span class="tag-pill-count">${tag.recipeCount}</span>
        <span class="tag-pill-chevron">${renderIcon("chevron.right")}</span>
      </span>
    </button>
  `).join("");

  // Liste complète des recettes
  const recipesHtml = state.recipes.map((recipe) => renderRecipeRow(recipe)).join("");

  container.innerHTML = `
    <div class="section-header-row">
      <h2 class="section-heading">For a complete meal</h2>
    </div>
    <div class="cards-carousel">${cardsHtml}</div>

    <div class="section-header-row">
      <h2 class="section-heading">Navigate by tags</h2>
      <button id="btn-add-tag" class="btn-icon-plain" type="button" aria-label="Ajouter un tag">
        ${renderIcon("plus")}
      </button>
    </div>
    <div class="flow-layout">${tagsHtml}</div>

    <div class="section-header-row">
      <h2 class="section-heading">Complete Recipe list</h2>
    </div>
    <div class="recipe-list">${recipesHtml}</div>
  `;

  document.getElementById("btn-add-tag")?.addEventListener("click", openAddTagSheet);

  container.querySelectorAll("[data-open-tag]").forEach((btn) => {
    btn.addEventListener("click", () => pushView("tag", { tagId: btn.dataset.openTag }));
  });

  bindRecipeRowClicks(container);
}

function renderRecipeRow(recipe) {
  const thumb = recipe.coverImage
    ? `<img class="recipe-row-thumb" src="${escapeHtml(recipe.coverImage)}" alt="" loading="lazy" />`
    : "";
  const badges = (recipe.tags || []).slice(0, 3).map(
    (t) => `<span class="mini-badge">${escapeHtml(t.name)}</span>`
  ).join("");

  return `
    <button class="recipe-row" type="button" data-open-recipe="${recipe.id}">
      ${thumb}
      <div class="recipe-row-main">
        <span class="recipe-row-title">${escapeHtml(recipe.title)}</span>
        ${recipe.desc ? `<span class="recipe-row-desc">${escapeHtml(recipe.desc)}</span>` : ""}
        ${badges ? `<div class="recipe-row-meta">${badges}</div>` : ""}
      </div>
      <span class="row-chevron">${renderIcon("chevron.right")}</span>
    </button>
  `;
}

function bindRecipeRowClicks(root) {
  root.querySelectorAll("[data-open-recipe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pushView("recipe", { recipeId: Number(btn.dataset.openRecipe) });
    });
  });
}

// ============================================================================
// 01_BookView — TagView
// ============================================================================

function renderTagView(tag) {
  const container = document.getElementById("tag-view-container");
  if (!tag) {
    container.innerHTML = `<div class="empty-view"><p class="empty-desc">Tag introuvable.</p></div>`;
    return;
  }

  const matching = state.recipes.filter((r) => r.tags.some((t) => t.id === tag.id));
  if (matching.length === 0) {
    container.innerHTML = `
      <div class="empty-view" style="min-height: 55vh;">
        <div class="empty-icon">${renderIcon("book")}</div>
        <h2 class="empty-title">Aucune recette pour « ${escapeHtml(tag.name)} »</h2>
        <p class="empty-desc">Associez ce tag à une recette depuis sa fiche d’édition.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="recipe-list">${matching.map(renderRecipeRow).join("")}</div>
  `;
  bindRecipeRowClicks(container);
}

function confirmDeleteTag(tag) {
  showAlert({
    title: `Supprimer le tag « ${tag.name} » ?`,
    message: "Le tag sera retiré de toutes les recettes associées.",
    actions: [
      { label: "Annuler", role: "cancel" },
      {
        label: "Supprimer",
        role: "destructive",
        onClick: async () => {
          try {
            await API.deleteTag(tag.id);
            showToast(`Tag « ${tag.name} » supprimé.`);
            popView();
            await refreshAllData();
          } catch (err) {
            showToast(err.message, true);
          }
        },
      },
    ],
  });
}

// ============================================================================
// 01_BookView — RecipeView
// ============================================================================

function renderRecipeView(recipe) {
  const container = document.getElementById("recipe-view-container");
  if (!recipe) {
    container.innerHTML = `<div class="empty-view"><p class="empty-desc">Recette introuvable.</p></div>`;
    return;
  }

  const tagsSorted = [...(recipe.tags || [])].sort((a, b) => a.name.localeCompare(b.name));
  const appliancesSorted = [...(recipe.appliances || [])].sort((a, b) => a.name.localeCompare(b.name));

  const heroHtml = recipe.coverImage
    ? `<img class="recipe-hero-img" src="${escapeHtml(recipe.coverImage)}" alt="${escapeHtml(recipe.title)}" />`
    : "";

  const tagsHtml = tagsSorted.length
    ? `<div class="recipe-chips-scroll">
        ${tagsSorted.map((t) => `
          <button class="tag-pill" type="button" data-open-tag="${escapeHtml(t.id)}">
            ${escapeHtml(t.name)}
          </button>
        `).join("")}
      </div>`
    : "";

  const appliancesHtml = appliancesSorted.length
    ? `<div class="recipe-block">
        <h3 class="recipe-block-title">Appliances</h3>
        <div class="flow-layout tight">
          ${appliancesSorted.map((a) => `
            <span class="tag-pill" style="cursor: default;">
              ${renderIcon(a.thumbnail || "xmark.app")}
              <span>${escapeHtml(a.name)}</span>
            </span>
          `).join("")}
        </div>
      </div>`
    : "";

  const ingredientsHtml = (recipe.ingredients || []).length
    ? recipe.ingredients.map((ing) => `
        <li class="ingredient-item">
          <span class="ingredient-bullet" aria-hidden="true"></span>
          <span>${escapeHtml(ing)}</span>
        </li>
      `).join("")
    : `<li class="ingredient-item" style="color: var(--text-secondary);">Aucun ingrédient renseigné.</li>`;

  const stepsHtml = (recipe.steps || []).length
    ? recipe.steps.map((step, i) => `
        <li class="step-item">
          <span class="step-number">${i + 1}</span>
          <span>${escapeHtml(step)}</span>
        </li>
      `).join("")
    : `<li class="step-item" style="color: var(--text-secondary);">Aucune étape renseignée.</li>`;

  container.innerHTML = `
    <div class="recipe-detail">
      ${heroHtml}
      ${recipe.desc ? `<p class="recipe-detail-desc">${escapeHtml(recipe.desc)}</p>` : ""}
      ${tagsHtml}
      ${appliancesHtml}
      <div class="recipe-block">
        <h3 class="recipe-block-title">Ingredients</h3>
        <ul class="ingredient-list">${ingredientsHtml}</ul>
      </div>
      <div class="recipe-block">
        <h3 class="recipe-block-title">Steps</h3>
        <ol class="step-list">${stepsHtml}</ol>
      </div>
      <div class="recipe-danger-bar">
        <button id="btn-delete-recipe" class="btn-destructive-ghost" type="button">
          ${renderIcon("trash")}
          <span>Supprimer la recette</span>
        </button>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-open-tag]").forEach((btn) => {
    btn.addEventListener("click", () => pushView("tag", { tagId: btn.dataset.openTag }));
  });

  document.getElementById("btn-delete-recipe").addEventListener("click", () => {
    showAlert({
      title: `Supprimer « ${recipe.title} » ?`,
      message: "Cette action est définitive.",
      actions: [
        { label: "Annuler", role: "cancel" },
        {
          label: "Supprimer",
          role: "destructive",
          onClick: async () => {
            try {
              await API.deleteRecipe(recipe.id);
              showToast("Recette supprimée.");
              popView();
              await refreshAllData();
            } catch (err) {
              showToast(err.message, true);
            }
          },
        },
      ],
    });
  });
}

// ============================================================================
// 01_BookView — Sheets AddRecipeView / EditRecipeView
// ============================================================================

function openRecipeSheet(existingRecipe) {
  const isEdit = Boolean(existingRecipe);
  const draft = {
    title: isEdit ? existingRecipe.title : "",
    desc: isEdit ? (existingRecipe.desc || "") : "",
    ingredients: isEdit ? [...existingRecipe.ingredients] : [],
    steps: isEdit ? [...existingRecipe.steps] : [],
    selectedTagIds: new Set(isEdit ? existingRecipe.tags.map((t) => t.id) : []),
    selectedApplianceIds: new Set(isEdit ? existingRecipe.appliances.map((a) => a.id) : []),
    coverFile: null,
    coverPreviewUrl: isEdit ? existingRecipe.coverImage : null,
    removeCover: false,
  };

  const initialSnapshot = JSON.stringify({
    title: draft.title,
    desc: draft.desc,
    ingredients: draft.ingredients,
    steps: draft.steps,
    tags: [...draft.selectedTagIds].sort(),
    appliances: [...draft.selectedApplianceIds].sort(),
    coverPreviewUrl: draft.coverPreviewUrl,
  });

  const isDirty = () => {
    const now = JSON.stringify({
      title: draft.title,
      desc: draft.desc,
      ingredients: draft.ingredients,
      steps: draft.steps,
      tags: [...draft.selectedTagIds].sort(),
      appliances: [...draft.selectedApplianceIds].sort(),
      coverPreviewUrl: draft.coverPreviewUrl,
    });
    return now !== initialSnapshot || draft.coverFile !== null || draft.removeCover;
  };

  const attemptClose = () => {
    if (!isDirty()) {
      closeSheet(true);
      return;
    }
    showAlert({
      title: "Discard Recipe ?",
      message: "Vos modifications non enregistrées seront perdues.",
      actions: [
        { label: "Continuer", role: "cancel" },
        { label: "Discard Recipe", role: "destructive", onClick: () => closeSheet(true) },
      ],
    });
  };

  openSheet({
    title: draft.title.trim() || "Nouvelle recette",
    onGuardClose: attemptClose,
    leftHtml: `<button id="sheet-cancel-btn" class="btn-icon-plain" type="button" aria-label="Annuler">${renderIcon("xmark")}</button>`,
    rightHtml: `<button id="sheet-save-btn" class="btn-prominent btn-circle" type="button" aria-label="Enregistrer" ${draft.title.trim() ? "" : "disabled"}>${renderIcon("checkmark")}</button>`,
    bodyHtml: `
      <div class="form-section">
        <div class="form-card">
          <input id="rf-title" class="form-input" type="text" placeholder="Titre" value="${escapeHtml(draft.title)}" />
          <div style="height: 1px; background: var(--separator); margin-left: 16px;"></div>
          <textarea id="rf-desc" class="form-textarea" placeholder="Description">${escapeHtml(draft.desc)}</textarea>
          <div style="height: 1px; background: var(--separator); margin-left: 16px;"></div>
          <div class="cover-picker">
            <label for="rf-cover-input" class="cover-dropzone" id="rf-cover-dropzone">
              ${draft.coverPreviewUrl
                ? `<img src="${escapeHtml(draft.coverPreviewUrl)}" alt="Aperçu couverture" />`
                : `<span class="cover-dropzone-icon">${renderIcon("photo.badge.plus.fill")}</span><span class="cover-dropzone-hint">Ajouter une photo</span>`
              }
            </label>
            <input id="rf-cover-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="hidden" />
            <div class="cover-actions ${draft.coverPreviewUrl ? "" : "hidden"}" id="rf-cover-actions">
              <button id="rf-remove-cover" class="action-chip delete" type="button">
                ${renderIcon("trash")}<span>Retirer la photo</span>
              </button>
            </div>
          </div>
        </div>
        <p class="form-section-footer">The image selected will illustrate the Recipe but isn't mandatory</p>
      </div>

      <div class="form-section">
        <h3 class="form-section-header">Tags</h3>
        <div class="form-card" style="padding: 12px;">
          <div id="rf-tags-flow" class="flow-layout tight"></div>
        </div>
      </div>

      <div class="form-section">
        <h3 class="form-section-header">Appliances</h3>
        <div class="form-card" style="padding: 12px;">
          <div id="rf-appliances-flow" class="flow-layout tight"></div>
        </div>
      </div>

      <div class="form-section">
        <h3 class="form-section-header">Ingrédients</h3>
        <div class="form-card">
          <div class="dynamic-add-row">
            <input id="rf-new-ingredient" class="form-input" type="text" placeholder="Ajouter un ingrédient" />
            <button id="rf-add-ingredient-btn" class="dynamic-add-btn" type="button" aria-label="Ajouter l'ingrédient">${renderIcon("plus.circle.fill")}</button>
          </div>
          <ul id="rf-ingredients-list" class="sortable-list"></ul>
        </div>
      </div>

      <div class="form-section">
        <h3 class="form-section-header">Étapes de préparation</h3>
        <div class="form-card">
          <div class="dynamic-add-row">
            <input id="rf-new-step" class="form-input" type="text" placeholder="Ajouter une étape" />
            <button id="rf-add-step-btn" class="dynamic-add-btn" type="button" aria-label="Ajouter l'étape">${renderIcon("plus.circle.fill")}</button>
          </div>
          <ul id="rf-steps-list" class="sortable-list"></ul>
        </div>
      </div>
    `,
  });

  const titleInput = document.getElementById("rf-title");
  const descInput = document.getElementById("rf-desc");
  const saveBtn = document.getElementById("sheet-save-btn");
  const sheetTitle = document.getElementById("sheet-title");

  const syncTitle = () => {
    draft.title = titleInput.value;
    sheetTitle.textContent = draft.title.trim() || "Nouvelle recette";
    saveBtn.disabled = draft.title.trim().length === 0;
  };
  titleInput.addEventListener("input", syncTitle);
  descInput.addEventListener("input", () => { draft.desc = descInput.value; });

  // Cover upload
  const coverInput = document.getElementById("rf-cover-input");
  const dropzone = document.getElementById("rf-cover-dropzone");
  const coverActions = document.getElementById("rf-cover-actions");

  coverInput.addEventListener("change", () => {
    const file = coverInput.files?.[0];
    if (!file) return;
    draft.coverFile = file;
    draft.removeCover = false;
    const reader = new FileReader();
    reader.onload = (e) => {
      draft.coverPreviewUrl = e.target.result;
      dropzone.innerHTML = `<img src="${escapeHtml(draft.coverPreviewUrl)}" alt="Aperçu couverture" />`;
      coverActions.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("rf-remove-cover").addEventListener("click", () => {
    draft.coverFile = null;
    draft.coverPreviewUrl = null;
    draft.removeCover = true;
    coverInput.value = "";
    dropzone.innerHTML = `<span class="cover-dropzone-icon">${renderIcon("photo.badge.plus.fill")}</span><span class="cover-dropzone-hint">Ajouter une photo</span>`;
    coverActions.classList.add("hidden");
  });

  // Tags toggles
  const renderTagsPicker = () => {
    const wrap = document.getElementById("rf-tags-flow");
    wrap.innerHTML = state.tags.map((tag) => `
      <button type="button" class="tag-pill ${draft.selectedTagIds.has(tag.id) ? "selected" : ""}" data-tid="${escapeHtml(tag.id)}">
        ${escapeHtml(tag.name)}
      </button>
    `).join("");
    wrap.querySelectorAll("[data-tid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.tid;
        if (draft.selectedTagIds.has(id)) draft.selectedTagIds.delete(id);
        else draft.selectedTagIds.add(id);
        renderTagsPicker();
      });
    });
  };
  renderTagsPicker();

  // Appliances toggles
  const renderAppliancesPicker = () => {
    const wrap = document.getElementById("rf-appliances-flow");
    if (state.appliances.length === 0) {
      wrap.innerHTML = `<span style="font-size: 13px; color: var(--text-secondary);">Aucun équipement configuré.</span>`;
      return;
    }
    wrap.innerHTML = state.appliances.map((app) => `
      <button type="button" class="tag-pill ${draft.selectedApplianceIds.has(app.id) ? "selected" : ""}" data-aid="${app.id}">
        ${renderIcon(app.thumbnail || "xmark.app")}
        <span>${escapeHtml(app.name)}</span>
      </button>
    `).join("");
    wrap.querySelectorAll("[data-aid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.aid);
        if (draft.selectedApplianceIds.has(id)) draft.selectedApplianceIds.delete(id);
        else draft.selectedApplianceIds.add(id);
        renderAppliancesPicker();
      });
    });
  };
  renderAppliancesPicker();

  // Listes dynamiques avec réordonnancement (drag-and-drop + flèches + suppression)
  setupSortableList("rf-ingredients-list", "rf-new-ingredient", "rf-add-ingredient-btn", draft.ingredients);
  setupSortableList("rf-steps-list", "rf-new-step", "rf-add-step-btn", draft.steps);

  // Actions Annuler / Enregistrer
  document.getElementById("sheet-cancel-btn").addEventListener("click", attemptClose);
  saveBtn.addEventListener("click", async () => {
    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) return;

    const formData = new FormData();
    formData.append("title", trimmedTitle);
    formData.append("desc", draft.desc.trim());
    formData.append("ingredients", JSON.stringify(draft.ingredients));
    formData.append("steps", JSON.stringify(draft.steps));
    formData.append("tagIds", JSON.stringify([...draft.selectedTagIds]));
    formData.append("applianceIds", JSON.stringify([...draft.selectedApplianceIds]));
    formData.append("removeCover", draft.removeCover ? "1" : "0");
    if (draft.coverFile) {
      formData.append("coverImage", draft.coverFile);
    }

    saveBtn.disabled = true;
    try {
      if (isEdit) {
        await API.updateRecipe(existingRecipe.id, formData);
        showToast("Recette mise à jour.");
      } else {
        await API.createRecipe(formData);
        showToast("Recette ajoutée.");
      }
      closeSheet(true);
      await refreshAllData();
    } catch (err) {
      saveBtn.disabled = false;
      showToast(err.message, true);
    }
  });
}

function setupSortableList(listId, inputId, addBtnId, items) {
  const listEl = document.getElementById(listId);
  const inputEl = document.getElementById(inputId);
  const addBtn = document.getElementById(addBtnId);
  let dragFromIndex = null;

  const render = () => {
    listEl.innerHTML = items.map((item, idx) => `
      <li class="sortable-item" draggable="true" data-idx="${idx}">
        <span class="drag-handle" title="Glisser pour réordonner">${renderIcon("grip")}</span>
        <span class="sortable-text">${escapeHtml(item)}</span>
        <div class="sortable-controls">
          <button type="button" class="mini-icon-btn" data-move-up="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Monter">${renderIcon("arrow.up")}</button>
          <button type="button" class="mini-icon-btn" data-move-down="${idx}" ${idx === items.length - 1 ? "disabled" : ""} aria-label="Descendre">${renderIcon("arrow.down")}</button>
          <button type="button" class="mini-icon-btn danger" data-del="${idx}" aria-label="Supprimer">${renderIcon("trash")}</button>
        </div>
      </li>
    `).join("");

    listEl.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        items.splice(Number(btn.dataset.del), 1);
        render();
      });
    });

    listEl.querySelectorAll("[data-move-up]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.moveUp);
        if (i <= 0) return;
        [items[i - 1], items[i]] = [items[i], items[i - 1]];
        render();
      });
    });

    listEl.querySelectorAll("[data-move-down]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.moveDown);
        if (i >= items.length - 1) return;
        [items[i + 1], items[i]] = [items[i], items[i + 1]];
        render();
      });
    });

    listEl.querySelectorAll(".sortable-item").forEach((li) => {
      li.addEventListener("dragstart", () => {
        dragFromIndex = Number(li.dataset.idx);
        li.classList.add("dragging");
      });
      li.addEventListener("dragend", () => {
        dragFromIndex = null;
        li.classList.remove("dragging");
      });
      li.addEventListener("dragover", (e) => e.preventDefault());
      li.addEventListener("drop", (e) => {
        e.preventDefault();
        const toIndex = Number(li.dataset.idx);
        if (dragFromIndex === null || dragFromIndex === toIndex) return;
        const [moved] = items.splice(dragFromIndex, 1);
        items.splice(toIndex, 0, moved);
        render();
      });
    });
  };

  const addItem = () => {
    const val = inputEl.value.trim();
    if (!val) return;
    items.push(val);
    inputEl.value = "";
    render();
    inputEl.focus();
  };

  addBtn.addEventListener("click", addItem);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addItem();
    }
  });

  render();
}

// ============================================================================
// 01_BookView — Sheet AddTagView
// ============================================================================

function openAddTagSheet() {
  let name = "";
  const selectedRecipeIds = new Set();

  const attemptClose = () => {
    if (!name.trim() && selectedRecipeIds.size === 0) {
      closeSheet(true);
      return;
    }
    showAlert({
      title: "Discard Tag ?",
      message: "Le tag en cours de création sera supprimé.",
      actions: [
        { label: "Continuer", role: "cancel" },
        { label: "Discard tag", role: "destructive", onClick: () => closeSheet(true) },
      ],
    });
  };

  openSheet({
    title: "New Tag",
    onGuardClose: attemptClose,
    leftHtml: `<button id="sheet-cancel-btn" class="btn-icon-plain" type="button" aria-label="Annuler">${renderIcon("xmark")}</button>`,
    rightHtml: `<button id="sheet-save-btn" class="btn-prominent btn-circle" type="button" aria-label="Ajouter" disabled>${renderIcon("checkmark")}</button>`,
    bodyHtml: `
      <div class="form-section">
        <div class="form-card">
          <input id="tf-name" class="form-input" type="text" placeholder="New Tag" />
        </div>
        <p class="form-section-footer">The Tag name musn't already exist</p>
      </div>
      <div class="form-section">
        <h3 class="form-section-header">Recipes</h3>
        <div class="form-card" id="tf-recipes-list"></div>
      </div>
    `,
  });

  const nameInput = document.getElementById("tf-name");
  const saveBtn = document.getElementById("sheet-save-btn");
  const sheetTitle = document.getElementById("sheet-title");
  const recipesList = document.getElementById("tf-recipes-list");

  nameInput.addEventListener("input", () => {
    name = nameInput.value;
    sheetTitle.textContent = name.trim() || "New Tag";
    saveBtn.disabled = name.trim().length === 0;
  });

  const renderRecipesPicker = () => {
    if (state.recipes.length === 0) {
      recipesList.innerHTML = `<div class="form-row"><span style="color: var(--text-secondary);">Aucune recette disponible.</span></div>`;
      return;
    }
    recipesList.innerHTML = state.recipes.map((recipe) => {
      const checked = selectedRecipeIds.has(recipe.id);
      return `
        <button class="form-row" type="button" data-rid="${recipe.id}">
          <span class="form-row-label">${escapeHtml(recipe.title)}</span>
          <span class="check-row-icon">${checked ? renderIcon("checkmark") : ""}</span>
        </button>
      `;
    }).join("");
    recipesList.querySelectorAll("[data-rid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rid = Number(btn.dataset.rid);
        if (selectedRecipeIds.has(rid)) selectedRecipeIds.delete(rid);
        else selectedRecipeIds.add(rid);
        renderRecipesPicker();
      });
    });
  };
  renderRecipesPicker();

  document.getElementById("sheet-cancel-btn").addEventListener("click", attemptClose);
  saveBtn.addEventListener("click", async () => {
    if (!name.trim()) return;
    saveBtn.disabled = true;
    try {
      await API.createTag(name.trim(), [...selectedRecipeIds]);
      showToast(`Tag « ${name.trim()} » ajouté.`);
      closeSheet(true);
      await refreshAllData();
    } catch (err) {
      saveBtn.disabled = false;
      showToast(err.message, true);
    }
  });
}

// ============================================================================
// 03_SettingsView
// ============================================================================

function renderSettingsView() {
  const container = document.getElementById("settings-container");
  container.innerHTML = `
    <div class="form-section">
      <h3 class="form-section-header">Compte</h3>
      <div class="form-card">
        <div class="account-row">
          <span class="account-avatar">${renderIcon("person.crop.circle.fill")}</span>
          <div>
            <div class="account-name">Utilisateur</div>
            <div class="account-email">utilisateur@example.com</div>
          </div>
        </div>
      </div>
      <p class="form-section-footer">
        Créer un compte permet de sauvegarder et synchroniser vos recettes entre vos appareils.
      </p>
    </div>

    <div class="form-section">
      <h3 class="form-section-header">Paramètres</h3>
      <div class="form-card">
        <div class="form-row">
          <span class="form-row-label">Notifications</span>
          <label class="ios-switch">
            <input id="toggle-notifications" type="checkbox" ${state.notifications ? "checked" : ""} />
            <span class="ios-slider"></span>
          </label>
        </div>
        <div class="form-row">
          <label for="select-theme" class="form-row-label">Apparence</label>
          <select id="select-theme" class="ios-select">
            <option value="system" ${state.theme === "system" ? "selected" : ""}>Suivre le système</option>
            <option value="light" ${state.theme === "light" ? "selected" : ""}>Mode clair</option>
            <option value="dark" ${state.theme === "dark" ? "selected" : ""}>Mode sombre</option>
          </select>
        </div>
        <button id="btn-open-appliances" class="form-row" type="button">
          <span class="form-row-label">Manage the appliances</span>
          <span class="row-chevron">${renderIcon("chevron.right")}</span>
        </button>
      </div>
    </div>

    <div class="form-section">
      <h3 class="form-section-header">Informations</h3>
      <div class="form-card">
        <button id="btn-whats-new" class="form-row" type="button">
          <span class="form-row-label accent">Nouveautés</span>
          <span class="row-chevron">${renderIcon("chevron.right")}</span>
        </button>
        <button id="btn-coming-soon" class="form-row" type="button">
          <span class="form-row-label accent">Prochainement</span>
          <span class="row-chevron">${renderIcon("chevron.right")}</span>
        </button>
      </div>
    </div>

    <div class="form-section">
      <h3 class="form-section-header">Données</h3>
      <div class="form-card">
        <button id="btn-export-db" class="form-row" type="button">
          <span class="form-row-label accent">Exporter toutes les recettes</span>
        </button>
        <button id="btn-load-samples" class="form-row" type="button">
          <span class="form-row-label accent">Charger les recettes d’exemple</span>
        </button>
        <button id="btn-reset-recipes" class="form-row" type="button">
          <span class="form-row-label destructive">Réinitialiser les recettes</span>
        </button>
        <button id="btn-reset-tags" class="form-row" type="button">
          <span class="form-row-label destructive">Réinitialiser les tags</span>
        </button>
      </div>
    </div>
  `;

  document.getElementById("toggle-notifications").addEventListener("change", (e) => {
    state.notifications = e.target.checked;
    localStorage.setItem("notificationsEnabled", String(state.notifications));
  });

  document.getElementById("select-theme").addEventListener("change", (e) => {
    applyTheme(e.target.value);
  });

  document.getElementById("btn-open-appliances").addEventListener("click", () => pushView("appliances"));
  document.getElementById("btn-whats-new").addEventListener("click", openWhatsNewSheet);
  document.getElementById("btn-coming-soon").addEventListener("click", openComingSoonSheet);
  document.getElementById("btn-export-db").addEventListener("click", handleExportDatabase);

  document.getElementById("btn-load-samples").addEventListener("click", async () => {
    try {
      const res = await API.loadSamples();
      showToast(res.message);
      await refreshAllData();
    } catch (err) {
      showToast(err.message, true);
    }
  });

  document.getElementById("btn-reset-recipes").addEventListener("click", () => {
    showAlert({
      title: "Supprimer toutes les recettes ?",
      message: "Cette action supprimera définitivement toutes les recettes enregistrées.",
      actions: [
        { label: "Annuler", role: "cancel" },
        {
          label: "Supprimer",
          role: "destructive",
          onClick: async () => {
            try {
              await API.resetRecipes();
              showToast("Toutes les recettes ont été supprimées.");
              await refreshAllData();
            } catch (err) {
              showToast(err.message, true);
            }
          },
        },
      ],
    });
  });

  document.getElementById("btn-reset-tags").addEventListener("click", () => {
    showAlert({
      title: "Supprimer tous les tags ?",
      message: "Cette action supprimera définitivement tous les tags enregistrés hormis les tags Entrée, Plat et Dessert.",
      actions: [
        { label: "Annuler", role: "cancel" },
        {
          label: "Supprimer",
          role: "destructive",
          onClick: async () => {
            try {
              await API.resetTags();
              showToast("Tags personnalisés réinitialisés.");
              await refreshAllData();
            } catch (err) {
              showToast(err.message, true);
            }
          },
        },
      ],
    });
  });
}

function openWhatsNewSheet() {
  openSheet({
    title: "Nouveautés",
    rightHtml: `<button id="sheet-ok-btn" class="btn-text-action strong" type="button">OK</button>`,
    bodyHtml: `
      <div class="empty-view" style="min-height: 220px;">
        <p class="empty-desc">Version web générée à partir du projet Xcode CookBook (HTML, CSS, JavaScript et PHP).</p>
      </div>
    `,
  });
  document.getElementById("sheet-ok-btn").addEventListener("click", () => closeSheet(true));
}

function openComingSoonSheet() {
  openSheet({
    title: "Prochainement",
    rightHtml: `<button id="sheet-ok-btn" class="btn-text-action strong" type="button">OK</button>`,
    bodyHtml: `
      <div class="coming-soon-text">
        <h3>Changement de la barre de navigation :</h3>
        <ul>
          <li>Cahier, Planning, Settings et recherche, avec le bouton de recherche séparé bien stylé</li>
          <li>Réduction de la barre automatique pendant le scroll</li>
          <li>Affichage de la page de l'ajout de recette au dessus de la barre de navigation comme pour Apple Musique, et en position réduite elle passe entre l'icône de la page et la recherche</li>
          <li>Ajouter les quantités</li>
          <li>Ajouter les ustensiles</li>
        </ul>

        <h3>Cahier de recettes</h3>
        <ul>
          <li>Ajout de la classification des recettes, Duo Salé/Sucré, Trio Entrée Plat Dessert, Section Boissons avec cocktails jus et autres, et sections personnalisées.</li>
          <li>Ajout des Aids de cuisine, les p'tits tips qu'on se met soi-même, des notes.</li>
        </ul>

        <h3>Ajout de la view Planning</h3>
        <ul>
          <li>Permet de se planifier des p'tits repas pour certains jours, créer automatiquement la liste de courses, et la lier avec la note de liste de courses ou la liste de rappels.</li>
        </ul>

        <h3>Changement de la view profil par une view Settings.</h3>
      </div>
    `,
  });
  document.getElementById("sheet-ok-btn").addEventListener("click", () => closeSheet(true));
}

async function handleExportDatabase() {
  const overlay = document.getElementById("export-overlay");
  const fill = document.getElementById("export-progress-fill");
  overlay.classList.remove("hidden");
  fill.style.width = "18%";

  try {
    const progressTimer = setInterval(() => {
      const current = parseFloat(fill.style.width) || 20;
      if (current < 85) fill.style.width = `${current + 12}%`;
    }, 120);

    const exportObj = await API.exportDatabase();
    clearInterval(progressTimer);
    fill.style.width = "100%";

    await new Promise((r) => setTimeout(r, 180));
    overlay.classList.add("hidden");
    fill.style.width = "0%";

    const jsonText = JSON.stringify(exportObj, null, 2);
    const blob = new Blob([jsonText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    openSheet({
      title: "Export terminé",
      rightHtml: `<button id="sheet-ok-btn" class="btn-text-action strong" type="button">OK</button>`,
      bodyHtml: `
        <div class="empty-view" style="min-height: 220px;">
          <h3 class="empty-title">Export terminé</h3>
          <p class="empty-desc">${exportObj.recipeCount} recette(s) prête(s) à être téléchargée(s) au format CookBook-Backup.txt (formatVersion : ${exportObj.formatVersion}).</p>
          <a id="download-export-link" href="${url}" download="CookBook-Backup.txt" class="btn-prominent btn-block" style="text-decoration:none; max-width:300px; margin-top:8px;">
            ${renderIcon("square.and.arrow.up")}
            <span>Enregistrer le fichier</span>
          </a>
        </div>
      `,
      onGuardClose: () => {
        URL.revokeObjectURL(url);
        closeSheet(true);
      },
    });
    document.getElementById("sheet-ok-btn").addEventListener("click", () => {
      URL.revokeObjectURL(url);
      closeSheet(true);
    });
  } catch (err) {
    overlay.classList.add("hidden");
    fill.style.width = "0%";
    showToast(`Erreur d'export : ${err.message}`, true);
  }
}

// ============================================================================
// 03_SettingsView — AppliancesView, AddApplianceView, EditApplianceView
// ============================================================================

function renderAppliancesView() {
  const container = document.getElementById("appliances-container");

  const rowsHtml = state.appliances.length
    ? state.appliances.map((app) => `
        <div class="appliance-row">
          <div class="appliance-info">
            <span class="appliance-badge-sm">${renderIcon(app.thumbnail || "xmark.app")}</span>
            <span class="appliance-name">${escapeHtml(app.name)}</span>
          </div>
          <div class="appliance-actions">
            <button class="action-chip edit" type="button" data-edit-app="${app.id}">
              ${renderIcon("pencil")}<span>Modifier</span>
            </button>
            <button class="action-chip delete" type="button" data-del-app="${app.id}">
              ${renderIcon("trash")}<span>Supprimer</span>
            </button>
          </div>
        </div>
      `).join("")
    : `<div class="form-row"><span style="color: var(--text-secondary);">Aucun appareil enregistré.</span></div>`;

  container.innerHTML = `
    <div class="form-section">
      <div class="form-card">
        <button id="btn-add-appliance" class="form-row" type="button">
          <span class="form-row-label accent">Ajouter un équipement</span>
        </button>
      </div>
    </div>
    <div class="form-section">
      <div class="form-card">${rowsHtml}</div>
    </div>
  `;

  document.getElementById("btn-add-appliance").addEventListener("click", () => openApplianceSheet(null));

  container.querySelectorAll("[data-edit-app]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const app = state.appliances.find((a) => a.id === Number(btn.dataset.editApp));
      if (app) openApplianceSheet(app);
    });
  });

  container.querySelectorAll("[data-del-app]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const app = state.appliances.find((a) => a.id === Number(btn.dataset.delApp));
      if (!app) return;
      showAlert({
        title: `Supprimer « ${app.name} » ?`,
        message: "Cet équipement sera retiré de la liste et des recettes associées.",
        actions: [
          { label: "Annuler", role: "cancel" },
          {
            label: "Supprimer",
            role: "destructive",
            onClick: async () => {
              try {
                await API.deleteAppliance(app.id);
                showToast(`Appareil « ${app.name} » supprimé.`);
                await refreshAllData();
              } catch (err) {
                showToast(err.message, true);
              }
            },
          },
        ],
      });
    });
  });
}

function openApplianceSheet(existingApp) {
  const isEdit = Boolean(existingApp);
  let name = isEdit ? existingApp.name : "";
  let selectedIcon = isEdit ? (existingApp.thumbnail || "stove") : "stove";

  openSheet({
    title: isEdit ? "Modifier l’appareil" : "Nouvel appareil",
    leftHtml: `<button id="sheet-cancel-btn" class="btn-text-action" type="button">Annuler</button>`,
    rightHtml: `<button id="sheet-save-btn" class="btn-text-action strong" type="button" ${name.trim() ? "" : "disabled"}>${isEdit ? "Enregistrer" : "Ajouter"}</button>`,
    bodyHtml: `
      <div class="appliance-preview-wrap">
        <div id="app-preview-circle" class="appliance-preview-circle">${renderIcon(selectedIcon)}</div>
        <input id="app-name-input" class="appliance-name-input" type="text" placeholder="Appliance's name" value="${escapeHtml(name)}" />
      </div>
      <div class="form-section">
        <h3 class="form-section-header">Icône</h3>
        <div class="form-card">
          <div id="app-icon-grid" class="icon-grid"></div>
        </div>
      </div>
    `,
  });

  const nameInput = document.getElementById("app-name-input");
  const saveBtn = document.getElementById("sheet-save-btn");
  const preview = document.getElementById("app-preview-circle");
  const grid = document.getElementById("app-icon-grid");

  nameInput.addEventListener("input", () => {
    name = nameInput.value;
    saveBtn.disabled = name.trim().length === 0;
  });

  const renderGrid = () => {
    grid.innerHTML = KITCHEN_ICONS.map((iconName) => `
      <button type="button" class="icon-choice ${selectedIcon === iconName ? "selected" : ""}" data-icon-pick="${iconName}" aria-label="${iconName}">
        ${renderIcon(iconName)}
      </button>
    `).join("");
    grid.querySelectorAll("[data-icon-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedIcon = btn.dataset.iconPick;
        preview.innerHTML = renderIcon(selectedIcon);
        renderGrid();
      });
    });
  };
  renderGrid();

  document.getElementById("sheet-cancel-btn").addEventListener("click", () => closeSheet(true));
  saveBtn.addEventListener("click", async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    saveBtn.disabled = true;
    try {
      if (isEdit) {
        await API.updateAppliance(existingApp.id, trimmed, selectedIcon);
        showToast("Appareil modifié.");
      } else {
        await API.createAppliance(trimmed, selectedIcon);
        showToast("Appareil ajouté.");
      }
      closeSheet(true);
      await refreshAllData();
    } catch (err) {
      saveBtn.disabled = false;
      showToast(err.message, true);
    }
  });
}

// ============================================================================
// 04_SearchView
// ============================================================================

let searchDebounce = null;
async function runSearchRender() {
  const input = document.getElementById("search-input");
  const clearBtn = document.getElementById("btn-search-clear");
  const container = document.getElementById("search-results-container");
  const query = (input.value || "").trim();
  state.searchQuery = query;
  clearBtn.classList.toggle("hidden", query.length === 0);

  if (!query) {
    container.innerHTML = `
      <div class="empty-view" style="min-height: 45vh;">
        <div class="empty-icon">${renderIcon("magnifyingglass")}</div>
        <h2 class="empty-title">Rechercher dans CookBook</h2>
        <p class="empty-desc">Recherchez par titre, description, ingrédient, tag ou équipement de cuisine.</p>
      </div>
    `;
    return;
  }

  try {
    const results = await API.search(query);
    if (results.recipes.length === 0 && results.tags.length === 0) {
      container.innerHTML = `
        <div class="empty-view" style="min-height: 40vh;">
          <h2 class="empty-title">Aucun résultat</h2>
          <p class="empty-desc">Aucune recette ni aucun tag ne correspond à « ${escapeHtml(query)} ».</p>
        </div>
      `;
      return;
    }

    let html = "";
    if (results.tags.length > 0) {
      html += `
        <div class="section-header-row"><h2 class="section-heading">Tags</h2></div>
        <div class="flow-layout">
          ${results.tags.map((tag) => `
            <button class="tag-pill tag-nav-pill" type="button" data-open-tag="${escapeHtml(tag.id)}">
              <span>${escapeHtml(tag.name)}</span>
              <span class="tag-nav-left">
                <span class="tag-pill-count">${tag.recipeCount}</span>
                <span class="tag-pill-chevron">${renderIcon("chevron.right")}</span>
              </span>
            </button>
          `).join("")}
        </div>
      `;
    }
    if (results.recipes.length > 0) {
      html += `
        <div class="section-header-row"><h2 class="section-heading">Recettes</h2></div>
        <div class="recipe-list">${results.recipes.map(renderRecipeRow).join("")}</div>
      `;
    }

    container.innerHTML = html;
    container.querySelectorAll("[data-open-tag]").forEach((btn) => {
      btn.addEventListener("click", () => pushView("tag", { tagId: btn.dataset.openTag }));
    });
    bindRecipeRowClicks(container);
  } catch (err) {
    showToast(err.message, true);
  }
}

// ============================================================================
// Sheet & Alert helpers
// ============================================================================

function openSheet({ title, leftHtml = "", rightHtml = "", bodyHtml = "", onGuardClose = null }) {
  state.sheetOnCloseGuard = onGuardClose;
  document.getElementById("sheet-title").textContent = title;
  document.getElementById("sheet-left-action").innerHTML = leftHtml;
  document.getElementById("sheet-right-action").innerHTML = rightHtml;
  document.getElementById("sheet-body").innerHTML = bodyHtml;
  const backdrop = document.getElementById("sheet-backdrop");
  backdrop.classList.remove("hidden");
  backdrop.setAttribute("aria-hidden", "false");
}

function closeSheet(force = false) {
  if (!force && typeof state.sheetOnCloseGuard === "function") {
    state.sheetOnCloseGuard();
    return;
  }
  state.sheetOnCloseGuard = null;
  const backdrop = document.getElementById("sheet-backdrop");
  backdrop.classList.add("hidden");
  backdrop.setAttribute("aria-hidden", "true");
  document.getElementById("sheet-body").innerHTML = "";
}

function showAlert({ title, message, actions }) {
  const backdrop = document.getElementById("alert-backdrop");
  document.getElementById("alert-title").textContent = title;
  document.getElementById("alert-message").textContent = message;
  const actionsEl = document.getElementById("alert-actions");
  actionsEl.innerHTML = "";

  actions.forEach((act) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "alert-btn";
    if (act.role === "destructive") btn.classList.add("destructive");
    if (act.role === "cancel") btn.classList.add("bold");
    btn.textContent = act.label;
    btn.addEventListener("click", () => {
      backdrop.classList.add("hidden");
      backdrop.setAttribute("aria-hidden", "true");
      if (typeof act.onClick === "function") act.onClick();
    });
    actionsEl.appendChild(btn);
  });

  backdrop.classList.remove("hidden");
  backdrop.setAttribute("aria-hidden", "false");
}

// ============================================================================
// Initialisation & comportements globaux
// ============================================================================

function initStaticIcons() {
  document.getElementById("nav-back-icon").innerHTML = renderIcon("chevron.left");
  document.getElementById("planning-icon").innerHTML = renderIcon("calendar");
  document.getElementById("search-input-icon").innerHTML = renderIcon("magnifyingglass");
  document.getElementById("btn-search-clear").innerHTML = renderIcon("xmark");

  document.querySelectorAll(".tab-icon[data-icon]").forEach((el) => {
    el.innerHTML = renderIcon(el.dataset.icon);
  });
}

function initScrollTabMinimize() {
  // Équivalent de .tabBarMinimizeBehavior(.onScrollDown)
  const tabBar = document.getElementById("tab-bar");
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const currentY = window.scrollY;
    if (currentY > 70 && currentY > lastY + 8) {
      tabBar.classList.add("minimized");
    } else if (currentY < lastY - 8 || currentY < 40) {
      tabBar.classList.remove("minimized");
    }
    lastY = currentY;
  }, { passive: true });
}

document.addEventListener("DOMContentLoaded", () => {
  applyTheme(state.theme);
  initStaticIcons();
  initScrollTabMinimize();

  document.getElementById("btn-nav-back").addEventListener("click", popView);

  document.querySelectorAll(".tab-btn, .tab-search-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("sheet-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "sheet-backdrop") closeSheet(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!document.getElementById("alert-backdrop").classList.contains("hidden")) {
        return;
      }
      if (!document.getElementById("sheet-backdrop").classList.contains("hidden")) {
        closeSheet(false);
      }
    }
  });

  const searchInput = document.getElementById("search-input");
  searchInput.addEventListener("input", () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(runSearchRender, 180);
  });
  document.getElementById("btn-search-clear").addEventListener("click", () => {
    searchInput.value = "";
    runSearchRender();
    searchInput.focus();
  });

  refreshAllData();
});
