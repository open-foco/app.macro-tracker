// ============================================================
// External API config — single seam for swapping direct
// third-party calls for a future own-backend proxy.
// See TODO.md (Arquitetura) before adding new hardcoded URLs
// elsewhere in the app.
// ============================================================

export const CONFIG = {
  openFoodFacts: {
    base: 'https://br.openfoodfacts.org',
    world: 'https://world.openfoodfacts.org',
  },
};
