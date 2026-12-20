/**
 * CookBook Web — Couche d'accès à l'API PHP (CRUD recettes, tags, appareils, recherche, paramètres).
 */
const API = {
  async request(url, options = {}) {
    const response = await fetch(url, {
      cache: "no-store",
      ...options,
    });
    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const msg = (data && typeof data === "object" && data.error)
        ? data.error
        : `Erreur HTTP ${response.status}`;
      throw new Error(msg);
    }
    return data;
  },

  // --- Recettes ---
  getRecipes() {
    return this.request("php/recipes.php");
  },

  getRecipe(id) {
    return this.request(`php/recipes.php?id=${encodeURIComponent(id)}`);
  },

  createRecipe(formData) {
    return this.request("php/recipes.php", {
      method: "POST",
      body: formData,
    });
  },

  updateRecipe(id, formData) {
    formData.set("_method", "PUT");
    formData.set("id", String(id));
    return this.request("php/recipes.php?action=update", {
      method: "POST",
      body: formData,
    });
  },

  deleteRecipe(id) {
    return this.request(`php/recipes.php?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // --- Tags ---
  getTags() {
    return this.request("php/tags.php");
  },

  createTag(name, recipeIds = []) {
    return this.request("php/tags.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, recipeIds }),
    });
  },

  deleteTag(id) {
    return this.request(`php/tags.php?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // --- Appareils ---
  getAppliances() {
    return this.request("php/appliances.php");
  },

  createAppliance(name, thumbnail) {
    return this.request("php/appliances.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, thumbnail }),
    });
  },

  updateAppliance(id, name, thumbnail) {
    return this.request("php/appliances.php", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name, thumbnail }),
    });
  },

  deleteAppliance(id) {
    return this.request(`php/appliances.php?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  // --- Recherche ---
  search(query) {
    return this.request(`php/search.php?q=${encodeURIComponent(query)}`);
  },

  // --- Paramètres & Données ---
  exportDatabase() {
    return this.request("php/settings.php?action=export");
  },

  resetRecipes() {
    return this.request("php/settings.php?action=reset_recipes", {
      method: "POST",
    });
  },

  resetTags() {
    return this.request("php/settings.php?action=reset_tags", {
      method: "POST",
    });
  },

  loadSamples() {
    return this.request("php/settings.php?action=load_samples", {
      method: "POST",
    });
  },
};
