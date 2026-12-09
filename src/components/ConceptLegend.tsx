/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface ConceptLegendProps {
  showRate?: boolean;
}

export function ConceptLegend({ showRate = false }: ConceptLegendProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700"
      aria-label="Code couleur des notions"
    >
      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Repères couleur :
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-3 h-3 rounded-xs bg-emerald-600 shrink-0" aria-hidden="true" />
        <span className="text-emerald-800">Fraction</span>
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-3 h-3 rounded-xs bg-sky-600 shrink-0" aria-hidden="true" />
        <span className="text-sky-800">Pourcentage (%)</span>
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-3 h-3 rounded-xs bg-amber-600 shrink-0" aria-hidden="true" />
        <span className="text-amber-900">Décimal</span>
      </span>
      {showRate && (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-3 h-3 rounded-xs bg-violet-600 shrink-0" aria-hidden="true" />
          <span className="text-violet-800">Exemple d'utilisation dans le commerce</span>
        </span>
      )}
    </div>
  );
}
