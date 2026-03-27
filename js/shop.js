/* ===========================
   SHOP PAGE JS
   =========================== */

let currentProducts = [...PRODUCTS];
let displayedCount = 8;
const PRICE_MIN_LIMIT = 0;
const PRICE_MAX_LIMIT = 500;
let minPrice = 0;
let maxPrice = 500;
let currentSort = 'default';
let currentCat = '';

function getFiltered() {
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('cat') || '';
  const activeCat = currentCat || urlCat;

  let filtered = PRODUCTS.filter(p => {
    const catMatch = !activeCat || p.category === activeCat;
    const priceMatch = p.price >= minPrice && p.price <= maxPrice;
    return catMatch && priceMatch;
  });

  if (currentSort === 'price-asc') filtered.sort((a,b) => a.price - b.price);
  else if (currentSort === 'price-desc') filtered.sort((a,b) => b.price - a.price);
  else if (currentSort === 'newest') filtered.sort((a,b) => b.id - a.id);

  return filtered;
}

function renderShopGrid() {
  const grid = document.getElementById('shopProductsGrid');
  const countEl = document.getElementById('productCount');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  if (!grid) return;

  const filtered = getFiltered();
  const visible = filtered.slice(0, displayedCount);

  grid.innerHTML = visible.length > 0
    ? visible.map(renderProductCard).join('')
    : `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
        <p style="font-size:3rem">🌴</p>
        <p>No products found matching your f        <p>${t('No products found matching your filters.', 'Aucun produit ne correspond a vos filtres.')}</p>
        <button class="btn btn-ghost" onclick="resetFilters()" style="margin-top:16px">${t('Reset Filters', 'Reinitialiser les filtres')}</button>
      </div>`;

  if (countEl) {
    const shown = Math.min(displayedCount, filtered.length);
    countEl.textContent = t(
      `Showing ${shown} of ${filtered.length} products`,
      `Affichage de ${shown} sur ${filtered.length} produits`
    );
  }
  if (loadMoreBtn) loadMoreBtn.style.display = filtered.length > displayedCount ? 'inline-flex' : 'none';
}

function filterProducts() {
  const radios = document.querySelectorAll('input[name="cat"]');
  radios.forEach(r => { if (r.checked) currentCat = r.value; });
  displayedCount = 8;
  renderShopGrid();

  // Update URL without reload
  const url = new URL(window.location);
  if (currentCat) url.searchParams.set('cat', currentCat);
  else url.searchParams.delete('cat');
  window.history.replaceState({}, '', url);
}

function syncPriceRangeLabels() {
  const minEl = document.getElementById('priceMin');
  const maxEl = document.getElementById('priceMax');
  const fillEl = document.getElementById('priceRangeFill');

  if (!minEl || !maxEl || !fillEl) return;

  const range = PRICE_MAX_LIMIT - PRICE_MIN_LIMIT;
  const minPct = ((minPrice - PRICE_MIN_LIMIT) / range) * 100;
  const maxPct = ((maxPrice - PRICE_MIN_LIMIT) / range) * 100;

  minEl.textContent = String(minPrice);
  maxEl.textContent = String(maxPrice);

  minEl.style.left = `${minPct}%`;
  maxEl.style.left = `${maxPct}%`;

  fillEl.style.left = `${minPct}%`;
  fillEl.style.width = `${Math.max(maxPct - minPct, 0)}%`;
}

function updateMinPrice(val) {
  minPrice = parseInt(val, 10);
  if (minPrice > maxPrice) {
    maxPrice = minPrice;
    document.getElementById('priceMaxSlider').value = maxPrice;
  }
  syncPriceRangeLabels();
  displayedCount = 8;
  renderShopGrid();
}

function updateMaxPrice(val) {
  maxPrice = parseInt(val, 10);
  if (maxPrice < minPrice) {
    minPrice = maxPrice;
    document.getElementById('priceMinSlider').value = minPrice;
  }
  syncPriceRangeLabels();
  displayedCount = 8;
  renderShopGrid();
}

function sortProducts(val) {
  currentSort = val;
  renderShopGrid();
}

function resetFilters() {
  currentCat = '';
  minPrice = PRICE_MIN_LIMIT;
  maxPrice = PRICE_MAX_LIMIT;
  currentSort = 'default';
  displayedCount = 8;

  document.querySelectorAll('input[name="cat"]').forEach(r => { r.checked = r.value === ''; });
  document.getElementById('priceMinSlider').value = PRICE_MIN_LIMIT;
  document.getElementById('priceMaxSlider').value = PRICE_MAX_LIMIT;
  syncPriceRangeLabels();
  document.querySelector('.filter-select').value = 'default';

  const url = new URL(window.location);
  url.searchParams.delete('cat');
  window.history.replaceState({}, '', url);

  renderShopGrid();
}

function loadMore() {
  displayedCount += 4;
  renderShopGrid();
}

function toggleMobileSidebar() {
  document.querySelector('.shop-sidebar').classList.toggle('mobile-open');
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  // Pre-select category from URL
  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('cat');
  if (urlCat) {
    currentCat = urlCat;
    const radio = document.querySelector(`input[name="cat"][value="${urlCat}"]`);
    if (radio) radio.checked = true;
  }

  syncPriceRangeLabels();

  renderShopGrid();
});

