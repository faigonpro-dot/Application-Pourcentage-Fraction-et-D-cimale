/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ArrowRight, Award, Dumbbell, PieChart } from 'lucide-react';
import { AppSection } from '../types';
import { ConceptLegend } from './ConceptLegend';

interface CourseSectionProps {
  onNavigate: (section: AppSection) => void;
}

interface VerticalFractionProps {
  numerator: number | string;
  denominator: number | string;
  topClassName?: string;
  bottomClassName?: string;
  barClassName?: string;
  size?: 'sm' | 'md';
}

function VerticalFraction({
  numerator,
  denominator,
  topClassName = 'text-emerald-700',
  bottomClassName = 'text-emerald-700',
  barClassName = 'bg-slate-700',
  size = 'sm',
}: VerticalFractionProps) {
  const textSize = size === 'md' ? 'text-sm' : 'text-xs';
  const pxSize = size === 'md' ? 'px-1.5' : 'px-1';
  return (
    <span className="inline-flex flex-col items-center justify-center align-middle leading-none mx-1 font-mono tabular-nums font-bold">
      <span className={`${textSize} ${pxSize} pb-0.5 ${topClassName}`}>{numerator}</span>
      <span className={`w-full h-[1.5px] rounded-full ${barClassName}`} />
      <span className={`${textSize} ${pxSize} pt-0.5 ${bottomClassName}`}>{denominator}</span>
    </span>
  );
}

export function CourseSection({ onNavigate }: CourseSectionProps) {
  // Interactive simulator state: Fraction -> Division -> Numeric result -> Percentage
  const [fracDen, setFracDen] = useState<number>(4);
  const [fracNum, setFracNum] = useState<number>(3);

  const maxNum = fracDen * 2;
  const safeNum = Math.min(fracNum, maxNum);
  const fracValue = safeNum / fracDen;
  const isWholeNumber = Number.isInteger(fracValue);
  const formattedNumeric = (Math.round(fracValue * 1000) / 1000)
    .toString()
    .replace('.', ',');
  const formattedPercent = (Math.round(fracValue * 1000) / 10)
    .toString()
    .replace('.', ',');

  const firstBarFilled = Math.min(safeNum, fracDen);
  const secondBarFilled = Math.max(0, safeNum - fracDen);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-5 md:p-8 space-y-6">
        {/* Main Title & Subtitle */}
        <div className="border-b border-slate-100 pb-5 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            Cours & Théorie
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Fraction, pourcentage et résultat : 3 façons d'écrire la même valeur
          </h2>
          <div className="text-slate-600 text-sm leading-relaxed space-y-1">
            <p>
              Que ce soit un <strong className="text-sky-700">pourcentage</strong> ou une{' '}
              <strong className="text-emerald-700">fraction</strong>, les deux représentent une{' '}
              <strong>opération de division</strong> qui donne soit un{' '}
              <strong className="text-amber-800">résultat entier</strong>, soit un{' '}
              <strong className="text-amber-800">résultat décimal</strong> (avec des chiffres après
              la virgule).
            </p>
            <p>
              Inversement, ce résultat (entier ou à virgule) peut être réécrit sous forme de{' '}
              <strong className="text-emerald-700">fraction</strong> ou sous forme de{' '}
              <strong className="text-sky-700">pourcentage</strong>. À partir d'une même valeur, on
              peut donc l'écrire de <strong>trois façons différentes</strong> : en{' '}
              <strong className="text-emerald-700">fraction</strong>, en{' '}
              <strong className="text-sky-700">pourcentage</strong>, ou sous forme de{' '}
              <strong className="text-amber-800">nombre</strong> (entier ou à virgule).
            </p>
          </div>
        </div>

        {/* Color Legend */}
        <ConceptLegend showRate />

        {/* Core Layout: Explanations + Interactive Simulator */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Key Idea + Quick Conversion Cards */}
          <div className="md:col-span-7 space-y-5 flex flex-col justify-between">
            {/* Key Idea in 3 clear points */}
            <div className="p-4 md:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <PieChart className="w-4 h-4 shrink-0" />
                <span>L'idée clé à retenir</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 leading-relaxed">
                <li>
                  • Une <strong className="text-slate-900">fraction</strong> est une{' '}
                  <strong>division</strong> (
                  <strong className="text-sky-700">le haut</strong> ÷ par{' '}
                  <strong className="text-emerald-700">le bas</strong>) :{' '}
                  <strong className="text-sky-700">le numérateur</strong> ÷ par{' '}
                  <strong className="text-emerald-700">le dénominateur</strong>. Ex :{' '}
                  <VerticalFraction
                    numerator={10}
                    denominator={2}
                    topClassName="text-sky-700"
                    bottomClassName="text-emerald-700"
                  />{' '}
                  = <strong className="font-mono text-amber-800">5</strong>
                </li>
                <li>
                  • Un{' '}
                  <strong className="text-slate-900">
                    <span className="underline">pour</span>
                    <span className="text-sky-700">cent</span>age (%)
                  </strong>{' '}
                  veut dire « <strong className="text-sky-700">diviser par 100</strong> » :{' '}
                  <strong className="text-emerald-700">le dénominateur</strong> est toujours{' '}
                  <strong className="text-sky-700">100</strong>. Ex :{' '}
                  <VerticalFraction
                    numerator={50}
                    denominator={100}
                    topClassName="text-sky-700"
                    bottomClassName="text-emerald-700"
                  />{' '}
                  = <strong className="font-mono text-amber-800">0,50</strong>
                </li>
                <li>
                  • Le résultat de la division (fraction ou pourcentage) peut être soit un{' '}
                  <strong>nombre décimal</strong> (ex :{' '}
                  <VerticalFraction numerator={3} denominator={4} /> ={' '}
                  <strong className="font-mono text-amber-800">0,75</strong>) soit un{' '}
                  <strong>nombre entier</strong> (ex :{' '}
                  <VerticalFraction numerator={6} denominator={2} /> ={' '}
                  <strong className="font-mono text-amber-800">3</strong>).
                </li>
              </ul>
            </div>

            {/* Key Conversions (3 short cards with horizontal fraction bars) */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Les passages clés :
              </h3>

              <div className="grid grid-cols-1 gap-2.5 text-xs md:text-sm">
                {/* 1. Fraction -> Décimal/Entier */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold block text-slate-800">
                      De la <span className="text-emerald-700">FRACTION</span> au{' '}
                      <span className="text-amber-800">DÉCIMAL/ENTIER</span>
                    </span>
                    <span className="text-xs text-slate-700">
                      On divise le haut par le bas (numérateur ÷ dénominateur).
                    </span>
                  </div>
                  <div className="font-mono tabular-nums font-bold text-xs bg-white px-3 py-1.5 rounded-xl border border-emerald-200 whitespace-nowrap shrink-0 flex items-center gap-1.5">
                    <VerticalFraction numerator={3} denominator={4} />
                    <span>=</span>
                    <span className="text-amber-800">0,75</span>
                    <span className="text-slate-300">·</span>
                    <VerticalFraction numerator={6} denominator={2} />
                    <span>=</span>
                    <span className="text-amber-800">3</span>
                  </div>
                </div>

                {/* 2. Décimal/Entier -> Pourcentage */}
                <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold block text-slate-800">
                      Du <span className="text-amber-800">DÉCIMAL/ENTIER</span> au{' '}
                      <span className="text-sky-700">POURCENTAGE</span>
                    </span>
                    <span className="text-xs text-slate-700">
                      On multiplie par 100 (virgule décalée de 2 rangs) et on ajoute %.
                    </span>
                  </div>
                  <div className="font-mono tabular-nums font-bold text-xs bg-white px-3 py-1.5 rounded-xl border border-amber-200 whitespace-nowrap shrink-0 flex items-center gap-1">
                    <span className="text-amber-800">0,25</span>
                    <span>× 100 =</span>
                    <span className="text-sky-700">25%</span>
                  </div>
                </div>

                {/* 3. Pourcentage -> Décimal/Entier */}
                <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="font-bold block text-slate-800">
                      Du <span className="text-sky-700">POURCENTAGE</span> au{' '}
                      <span className="text-amber-800">DÉCIMAL/ENTIER</span>
                    </span>
                    <span className="text-xs text-slate-700">
                      On divise par 100 (on enlève % et on décale de 2 rangs).
                    </span>
                  </div>
                  <div className="font-mono tabular-nums font-bold text-xs bg-white px-3 py-1.5 rounded-xl border border-sky-200 whitespace-nowrap shrink-0 flex items-center gap-1">
                    <span className="text-sky-700">25%</span>
                    <span>=</span>
                    <VerticalFraction
                      numerator={25}
                      denominator={100}
                      topClassName="text-sky-700"
                      bottomClassName="text-emerald-700"
                    />
                    <span>=</span>
                    <span className="text-amber-800">0,25</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Simulator */}
          <div className="md:col-span-5 p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200 flex flex-col justify-between space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Simulateur : 1 quantité, 3 écritures
              </span>
              <p className="text-xs text-slate-600">
                Fais glisser les curseurs pour voir la fraction, la division, le résultat et le
                pourcentage en direct :
              </p>
            </div>

            {/* Visual Bars */}
            <div className="space-y-1.5">
              <div className="flex h-11 w-full rounded-xl overflow-hidden border border-emerald-200 bg-white p-1.5 gap-1">
                {Array.from({ length: fracDen }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-full flex-grow rounded-md transition-colors duration-200 ${
                      i < firstBarFilled ? 'bg-emerald-600' : 'bg-slate-100'
                    }`}
                  />
                ))}
              </div>
              {secondBarFilled > 0 && (
                <div className="flex h-9 w-full rounded-xl overflow-hidden border border-emerald-200 bg-white p-1 gap-1">
                  {Array.from({ length: fracDen }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-full flex-grow rounded-md transition-colors duration-200 ${
                        i < secondBarFilled ? 'bg-emerald-500' : 'bg-slate-100'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Numérateur (en haut)</span>
                  <span className="font-mono tabular-nums font-bold text-emerald-700">
                    {safeNum}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={maxNum}
                  value={safeNum}
                  onChange={(e) => setFracNum(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                  aria-label="Numérateur"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Dénominateur (en bas)</span>
                  <span className="font-mono tabular-nums font-bold text-emerald-800">
                    {fracDen}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={fracDen}
                  onChange={(e) => {
                    const newDen = Number(e.target.value);
                    setFracDen(newDen);
                    if (fracNum > newDen * 2) setFracNum(newDen * 2);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                  aria-label="Dénominateur"
                />
              </div>
            </div>

            {/* Live Readout with vertical horizontal-bar Fraction */}
            <div className="p-3.5 rounded-xl bg-white border border-emerald-200/80 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-emerald-800">1. Fraction :</span>
                <VerticalFraction
                  numerator={safeNum}
                  denominator={fracDen}
                  topClassName="text-emerald-700"
                  bottomClassName="text-emerald-700"
                  barClassName="bg-emerald-600"
                  size="md"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600">2. Division :</span>
                <span className="font-mono tabular-nums font-bold text-slate-800">
                  {safeNum} ÷ {fracDen}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-amber-900">
                  3. Résultat ({isWholeNumber ? 'entier' : 'décimal'}) :
                </span>
                <span className="font-mono tabular-nums font-bold text-sm text-amber-800">
                  {formattedNumeric}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="font-semibold text-sky-800">4. Pourcentage (× 100) :</span>
                <span className="font-mono tabular-nums font-bold text-sm text-sky-700">
                  {formattedPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Short Concrete Commerce / Everyday Examples */}
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Exemples d'utilisation dans le commerce :
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
            <div className="p-4 rounded-2xl bg-violet-50/50 border border-violet-200/70 space-y-1.5">
              <strong className="block text-violet-900">Remise & acompte</strong>
              <p className="leading-relaxed">
                Un acompte de <strong className="font-mono text-sky-700">25 %</strong> représente{' '}
                <VerticalFraction numerator={1} denominator={4} /> du prix, soit un coefficient de{' '}
                <strong className="font-mono text-amber-800">0,25</strong> à appliquer au prix.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-violet-50/50 border border-violet-200/70 space-y-1.5">
              <strong className="block text-violet-900">Part d'un stock</strong>
              <p className="leading-relaxed">
                Nous avons écoulé <strong className="font-mono text-sky-700">50%</strong> du stock,
                ce qui représente <VerticalFraction numerator={1} denominator={2} /> , soit un
                coefficient de <strong className="font-mono text-amber-800">0,5</strong> de la
                quantité totale du stock.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-violet-50/50 border border-violet-200/70 space-y-1.5">
              <strong className="block text-violet-900">Proportion sur un lot</strong>
              <p className="leading-relaxed">
                Nous avons livré 15 colis sur 20, soit{' '}
                <VerticalFraction numerator={15} denominator={20} /> , ce qui nous donne{' '}
                <strong className="font-mono text-amber-800">0,75</strong>, soit{' '}
                <strong className="font-mono text-sky-700">75 %</strong> de nos livraisons totales.
              </p>
            </div>
          </div>
        </div>

        {/* Direct Next Step Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-500">
            Prêt à passer à la pratique ?
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigate('exercices')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Dumbbell className="w-3.5 h-3.5" />
              <span>S'entraîner (Exercices)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('competence')}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Évaluation (20 exercices)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
