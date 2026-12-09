/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExerciseTriplet } from '../types';

interface ProportionVisualProps {
  triplet: ExerciseTriplet;
}

export function ProportionVisual({ triplet }: ProportionVisualProps) {
  if (triplet.denominator > 20) {
    const coloredCount = Math.min(100, Math.round(triplet.percentage));
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-10 gap-1 md:gap-1.5 max-w-[240px] mx-auto p-1.5 bg-white rounded-xl border border-sky-200/80 shadow-xs">
          {Array.from({ length: 100 }).map((_, i) => {
            const isFilled = i < coloredCount;
            return (
              <div
                key={i}
                className={`aspect-square rounded-xs transition-all duration-300 ${
                  isFilled ? 'bg-sky-600 shadow-xs' : 'bg-slate-100'
                }`}
              />
            );
          })}
        </div>
        <div className="text-center text-[11px] font-semibold text-sky-800">
          Grille de 100 unités ({triplet.percentage.toString().replace('.', ',')}% représentés)
        </div>
      </div>
    );
  }

  const totalSegments = triplet.denominator;
  const filledSegments = Math.min(triplet.numerator, totalSegments);
  const extraSegments = Math.max(0, triplet.numerator - totalSegments);

  return (
    <div className="space-y-2 w-full">
      <div className="flex h-12 w-full max-w-md mx-auto rounded-xl overflow-hidden border border-emerald-200 bg-white p-1.5 gap-1 md:gap-2 shadow-inner">
        {Array.from({ length: totalSegments }).map((_, i) => {
          const isFilled = i < filledSegments;
          return (
            <div
              key={i}
              className={`h-full flex-grow rounded-lg transition-all duration-500 ${
                isFilled
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-xs'
                  : 'bg-slate-100'
              }`}
            />
          );
        })}
      </div>
      {extraSegments > 0 && (
        <div className="flex h-8 w-full max-w-md mx-auto rounded-xl overflow-hidden border border-emerald-200 bg-emerald-50/50 p-1 gap-1 md:gap-2">
          {Array.from({ length: totalSegments }).map((_, i) => {
            const isFilled = i < extraSegments;
            return (
              <div
                key={i}
                className={`h-full flex-grow rounded-md transition-all duration-500 ${
                  isFilled ? 'bg-emerald-500 shadow-xs' : 'bg-white'
                }`}
              />
            );
          })}
        </div>
      )}
      <div className="text-center text-[11px] font-semibold text-emerald-800">
        {extraSegments > 0
          ? `Valeur supérieure à 1 unité : ${triplet.numerator} parts de 1/${totalSegments}`
          : `Bande de fraction répartie en ${totalSegments} parts (${filledSegments} sélectionnées)`}
      </div>
    </div>
  );
}
