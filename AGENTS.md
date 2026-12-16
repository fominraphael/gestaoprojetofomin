<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Preparação/Anúncios module: pending status is computed on read in `src/lib/preparacao-anuncios.ts` from the latest import of each base (`prep_base_linhas`, replaced per base on import), so config changes apply instantly without recalculation jobs.
- Preparação dashboard aggregates share a pure calculation module; completed stock imports upsert one snapshot per São Paulo date with frozen dimensional totals, while a daily database job and write trigger enforce retention. Why: live rules remain immediate and historical filters do not rewrite past totals.
- Module data access is enforced in RLS via `public.has_modulo(<module-id>)` (admins pass); Compras rows via `can_access_chamado` (creator, assignee, central_compras, admin). Why: users only see modules liberated to them.
- Stock Matrix vehicle lists use `estoque-filtros.ts` for filtering; each filter shows Excel-style options from vehicles passing the other filters plus current selections, then the generic ordering helper without FIPE grouping. Why: users asked for Excel-like filters.
- Stock Matrix display bands, band filtering/options, export and channel requirements use `estoque-exibicao.ts` to derive the band from imported stock days; never synchronize the stored pricing band as a display fix. Why: stale or absent pricing bands must not misclassify vehicles or release price locks.
- Stock Matrix actions use the display band for operational rules and new completions; completed legacy records matching the stored pricing band remain completed until that cycle advances. Why: fixing current analysis must not reopen settled actions merely because their band was recorded by the old path.
- Exceptional Stock Matrix repricing uses `estoque-reprocessamento.ts` to rebuild from configured base rules while retaining the original price for audit; the ordinary pricing engine's same-band freeze remains unchanged.
- Stock Matrix: a vehicle present in the latest stock import is never marked sold by that import, and finalidade (repasse) rules still price the vehicle while flagging `em_repasse`. Why: the main list shows repasse cars with full data, and the stock sheet is the source of truth for presence.
- REPASSE module: imports run in the `repasse_importar` database function (one transaction, placa-normalized cross of 4 bases, status recomputed there); classification/price engines are pure TS in `src/lib/repasse.ts` driven by versioned JSON rules, and writes go through security-definer RPCs gated by `repasse_nivel()`. Why: failed imports keep the last valid view and histories are append-only.
- REPASSE Matriz/Régua: classification and auction start price are computed on read in `src/lib/repasse-matriz.ts` from the three monthly bases (`repasse_matriz_bases`, replaced per base via `repasse_matriz_importar`) plus editable config/régua tables; undecided parameters stay null and surface as "Pendente de dados" instead of defaults. Why: spec forbids invented commercial values and config changes must apply instantly.

- REPASSE stock class/score is persisted from the Matriz calculation (`calcularMatriz`) by `recalcularEstrategia`, triggered on Matriz base import, Matriz config save and stock import; Vendas e Lances models are family names matched to full versions by longest word prefix (`familiaModelo`). Why: the stock list and the Matriz tab must show the same class.

- REPASSE reprocessing (`recalcularEstrategia`) classifies via `calcularMatriz` (redistributing only a missing % FIPE weight) and then prices from the Régua rounded to a R$ 500 ending, reporting per-plate typed failures; inconsistencies are cleared only on the first batch. Why: stock list, Matriz and approval must share one class and errors must stay visible.
- REPASSE alerts and current participations are computed in `repasse_atualizar_status` on every base import (Em Oferta > Ativos > 0; alerts in `repasse_alertas`, one active row per vehicle/type, kept while the situation key is unchanged so "Ciente" survives reimports). Why: alerts are informational and must not change status or price.
- REPASSE Status anúncio is shown only while Status AA is PENDENTE ANÚNCIO (`statusAnuncioExibido`; stored value and history kept), and "À anunciar" lists À ANUNCIAR and ANUNCIADO; deleting a specific import runs `repasse_excluir_importacao`, which rebuilds from the latest remaining import of that base (client remaps stock rows) and recomputes Status AA with empty-when-no-base, while normal imports keep PENDENTE ANÚNCIO. Why: spec separates both contexts.
- Certificados digitais module is admin-only (`adminOnly` in `modules.ts`, RLS via `has_role`); the daily cron route `/api/public/cron/certificados-vencidos` sends one digest email per São Paulo day (idempotency key per day) to the single address in `certificados_config`, selecting rows with the pure `certificadosParaAvisar`. Why: reminders must repeat daily until the date is updated, without one email per store.
