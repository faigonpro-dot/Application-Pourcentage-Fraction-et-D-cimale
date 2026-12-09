/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExerciseState, ExerciseTriplet, Difficulty, GivenFormat } from './types';
import { TRIPLETS_FACILE, TRIPLETS_DIFFICILE } from './data';

// Helper to check percentages
export function validatePercentage(userVal: string, correctVal: number): boolean {
  if (!userVal) return false;
  // Strictly forbid period/dot in response
  if (userVal.includes('.')) return false;
  
  // Clean string: replace spaces, replace comma with dot for standard JS parseFloat execution, remove %
  const cleaned = userVal.trim().replace(/\s/g, '').replace(',', '.').replace('%', '');
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return false;
  
  // We allow a mild tolerance (e.g., 33% instead of 33.3%, or slight rounding on 16.7%)
  return Math.abs(parsed - correctVal) <= 1.0;
}

// Helper to check decimals
export function validateDecimal(userVal: string, correctVal: number): boolean {
  if (!userVal) return false;
  // Strictly forbid period/dot in response
  if (userVal.includes('.')) return false;
  
  const cleaned = userVal.trim().replace(/\s/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  if (isNaN(parsed)) return false;
  
  // We allow some minor decimal rounding tolerance (like 0.33 for 0.333, or 0.16 for 0.167)
  return Math.abs(parsed - correctVal) <= 0.02;
}

// Helper to check fractions (supports any unreduced correct fraction)
export function validateFraction(
  userNumStr: string,
  userDenStr: string,
  correctNum: number,
  correctDen: number
): boolean {
  const cleanNumStr = userNumStr.trim().replace(',', '.');
  const cleanDenStr = userDenStr.trim().replace(',', '.');
  
  const num = parseFloat(cleanNumStr);
  const den = parseFloat(cleanDenStr);
  
  if (isNaN(num) || isNaN(den) || den === 0) return false;
  
  const userRatio = num / den;
  const correctRatio = correctNum / correctDen;
  
  // High precision checking to ensure mathematical equivalence (e.g. 2/8 is equivalent to 1/4)
  return Math.abs(userRatio - correctRatio) < 0.005;
}

// Helper to shuffle arrays
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generate a sequence of 10 exercises
export function generateExercises(difficulty: Difficulty): ExerciseState[] {
  const pool = difficulty === 'facile' ? TRIPLETS_FACILE : TRIPLETS_DIFFICILE;
  const shuffledPool = shuffleArray(pool);
  
  // Select up to 10 questions
  const selectedTriplets = shuffledPool.slice(0, Math.min(10, shuffledPool.length));
  
  const formats: GivenFormat[] = ['percentage', 'fraction', 'decimal'];
  
  return selectedTriplets.map((triplet, index) => {
    // Choose which format to reveal as given (0, 1 or 2)
    const givenFormat = formats[Math.floor(Math.random() * 3)];
    
    // Auto-fill the given values, leave others empty
    return {
      id: index + 1,
      triplet,
      givenFormat,
      userPercentage: givenFormat === 'percentage' ? triplet.percentage.toString().replace('.', ',') : '',
      userNumerator: givenFormat === 'fraction' ? triplet.numerator.toString() : '',
      userDenominator: givenFormat === 'fraction' ? triplet.denominator.toString() : '',
      userDecimal: givenFormat === 'decimal' ? triplet.decimal.toString().replace('.', ',') : '',
      isValidated: false,
    };
  });
}

// Generate a progressive 20-exercise sequence for Competency Validation (unique combinations)
export function generateCompetencyExercises(): ExerciseState[] {
  const formats: GivenFormat[] = ['percentage', 'fraction', 'decimal'];
  const combinations: { triplet: ExerciseTriplet; givenFormat: GivenFormat; tier: number }[] = [];

  // Tier 1: Facile triplets (14 triplets x 3 formats = 42 combinations)
  TRIPLETS_FACILE.forEach((triplet) => {
    formats.forEach((givenFormat) => {
      combinations.push({ triplet, givenFormat, tier: 1 });
    });
  });

  // Tier 2: Difficile triplets (20 triplets x 3 formats = 60 combinations)
  TRIPLETS_DIFFICILE.forEach((triplet) => {
    formats.forEach((givenFormat) => {
      combinations.push({ triplet, givenFormat, tier: 2 });
    });
  });

  // Shuffle within tiers so the 20 exercises progress from foundational (1-10) to advanced (11-20)
  const tier1 = shuffleArray(combinations.filter((c) => c.tier === 1));
  const tier2 = shuffleArray(combinations.filter((c) => c.tier === 2));

  // Take 10 from Tier 1 and 10 from Tier 2 = 20 unique exercises
  // Also ensure no two consecutive questions share the exact same triplet
  const pickNonConsecutive = (source: typeof combinations, count: number) => {
    const picked: typeof combinations = [];
    const remaining = [...source];
    while (picked.length < count && remaining.length > 0) {
      const lastLabel = picked.length > 0 ? picked[picked.length - 1].triplet.label : null;
      const idx = remaining.findIndex((item) => item.triplet.label !== lastLabel);
      const chosenIdx = idx >= 0 ? idx : 0;
      picked.push(remaining.splice(chosenIdx, 1)[0]);
    }
    return picked;
  };

  const selected = [
    ...pickNonConsecutive(tier1, 10),
    ...pickNonConsecutive(tier2, 10),
  ];

  return selected.map((item, index) => ({
    id: index + 1,
    triplet: item.triplet,
    givenFormat: item.givenFormat,
    userPercentage: item.givenFormat === 'percentage' ? item.triplet.percentage.toString().replace('.', ',') : '',
    userNumerator: item.givenFormat === 'fraction' ? item.triplet.numerator.toString() : '',
    userDenominator: item.givenFormat === 'fraction' ? item.triplet.denominator.toString() : '',
    userDecimal: item.givenFormat === 'decimal' ? item.triplet.decimal.toString().replace('.', ',') : '',
    isValidated: false,
  }));
}

/**
 * Generates a complete, standalone, super high-quality single-file HTML matching this application.
 * This file contains both Easy and Hard levels, full Tailwind CSS, rich animations, visual chocolate bars,
 * unreduced fraction validation matching standard JS, score history, and full French localization.
 */
export function buildStandaloneHTMLString(): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Entraînement aux Fractions, Décimaux et Pourcentages</title>
    <!-- Tailwind CSS Play CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #6687e9;
        }
        .font-display {
            font-family: 'Space Grotesk', sans-serif;
        }
        .font-mono {
            font-family: 'JetBrains Mono', monospace;
        }
    </style>
</head>
<body class="min-h-screen text-slate-800 flex flex-col justify-between selection:bg-indigo-100">

    <!-- Header -->
    <header class="bg-white border-b border-indigo-50/80 px-6 py-4">
        <div class="max-w-4xl mx-auto flex items-center justify-between">
            <div class="flex items-center gap-3">
                <span class="text-2xl">🧠</span>
                <div>
                    <h1 class="font-display font-bold text-lg md:text-xl text-slate-800">Défi Conversions</h1>
                    <p class="text-xs text-slate-500 font-medium">Pourcentages ↔ Fractions ↔ Décimaux</p>
                </div>
            </div>
            <div class="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full">
                Scolaire • Autonome
            </div>
        </div>
    </header>

    <!-- Main Container -->
    <main class="max-w-4xl w-full mx-auto p-4 md:p-6 flex-grow flex items-center justify-center">
        
        <!-- Screen 1 : Welcome / Selection -->
        <div id="screen-welcome" class="w-full max-w-xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 p-6 md:p-8 space-y-6">
            <div class="text-center space-y-3">
                <div class="inline-flex items-center justify-center p-3 bg-indigo-50 text-indigo-600 rounded-2xl text-4xl shadow-sm mb-2 select-none">
                    📈
                </div>
                <h2 class="font-display text-2xl md:text-3xl font-bold text-slate-800">Prêt pour l'entraînement ?</h2>
                <p class="text-slate-500 text-sm md:text-base leading-relaxed">
                    Exercez-vous à convertir des nombres sous trois formes différentes : le <strong>pourcentage</strong>, la <strong>fraction</strong> et le <strong>nombre décimal</strong>.
                </p>
            </div>

            <!-- Choose Level -->
            <div class="space-y-4">
                <span class="block text-xs font-bold tracking-wider text-slate-400 uppercase">Choisir le niveau d'exercice :</span>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <!-- Easy level -->
                    <button onclick="selectLevel('easy')" id="btn-lvl-easy" class="relative text-left p-5 rounded-2xl border-2 border-indigo-600 bg-indigo-50/20 shadow-sm transition-all duration-200">
                        <span class="absolute top-4 right-4 text-emerald-500 text-xl font-bold" id="badge-easy">✓</span>
                        <div class="flex flex-col">
                            <span class="font-display font-bold text-lg text-slate-800">Niveau Facile</span>
                            <span class="text-slate-500 text-xs leading-relaxed mt-1">Conversions simples, pourcentages entiers et fractions repères (1/2, 1/4, 3/4...).</span>
                        </div>
                    </button>

                    <!-- Hard level -->
                    <button onclick="selectLevel('hard')" id="btn-lvl-hard" class="relative text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-slate-300 transition-all duration-200">
                        <span class="absolute top-4 right-4 text-emerald-500 text-xl font-bold hidden" id="badge-hard">✓</span>
                        <div class="flex flex-col">
                            <span class="font-display font-bold text-lg text-slate-800">Niveau Difficile</span>
                            <span class="text-slate-500 text-xs leading-relaxed mt-1">Nombres à virgules, tiers, huitièmes, pourcentages > 100% et fractions plus complexes.</span>
                        </div>
                    </button>
                </div>
            </div>

            <!-- Rules Summary -->
            <div class="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
                <span class="text-xl">💡</span>
                <p class="text-slate-600 text-xs leading-relaxed">
                    <strong>Conseil astucieux pour les fractions :</strong> toutes les fractions mathématiquement correctes (simplifiées ou non, par exemple <code class="font-mono bg-white px-1 py-0.5 rounded border">2/8</code> ou <code class="font-mono bg-white px-1 py-0.5 rounded border">25/100</code> pour <code class="font-mono bg-white px-1 py-0.5 rounded border">1/4</code>) sont validées !
                </p>
            </div>

            <!-- Action -->
            <button onclick="startTraining()" class="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 active:scale-[0.98] transition-all text-center">
                Commencer l'entraînement (10 questions)
            </button>
        </div>


        <!-- Screen 2 : Play Exercises -->
        <div id="screen-game" class="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 p-5 md:p-8 space-y-6 hidden relative">
            <!-- Quit Confirmation Overlay -->
            <div id="quit-confirm-overlay" class="absolute inset-0 bg-white/95 rounded-3xl z-30 flex flex-col items-center justify-center p-6 text-center space-y-6 hidden">
                <div class="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center text-3xl shadow-xs">
                    ⚠️
                </div>
                <div class="space-y-2 max-w-sm">
                    <h3 class="font-display font-extrabold text-xl text-slate-800">Abandonner l'entraînement ?</h3>
                    <p class="text-sm text-slate-500 leading-relaxed">
                        Es-tu sûr de vouloir abandonner cette série en cours ? Ta progression et ton score actuel seront perdus.
                    </p>
                </div>
                <div class="flex gap-4 w-full max-w-xs justify-center pt-2">
                    <button onclick="document.getElementById('quit-confirm-overlay').classList.add('hidden')" class="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl active:scale-95 transition-all cursor-pointer text-xs uppercase tracking-wider">
                        Non, continuer
                    </button>
                    <button onclick="document.getElementById('quit-confirm-overlay').classList.add('hidden'); navigateToWelcome();" class="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl active:scale-95 transition-all cursor-pointer text-xs uppercase tracking-wider">
                        Oui, abandonner
                    </button>
                </div>
            </div>

            <!-- Progress Bar -->
            <div class="space-y-2">
                <div class="flex justify-between items-center text-xs text-slate-400 font-bold gap-4">
                    <span id="game-difficulty-label" class="uppercase tracking-wider text-indigo-500">NIVEAU FACILE</span>
                    <div class="flex items-center gap-3">
                        <span id="game-progress-text">Question 1 sur 10</span>
                        <button onclick="document.getElementById('quit-confirm-overlay').classList.remove('hidden')" class="px-2.5 py-1 text-[11px] text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-500 rounded-md border border-rose-100 transition-all font-semibold flex items-center gap-1 shrink-0 cursor-pointer">
                            Quitter
                        </button>
                    </div>
                </div>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div id="game-progress-bar" class="h-full bg-indigo-600 transition-all duration-300 rounded-full" style="width: 10%"></div>
                </div>
            </div>

            <!-- Visual help card -->
            <div class="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                <div class="flex items-center justify-between">
                    <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Représentation visuelle de la proportion :</h3>
                    <span id="label-repre" class="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 font-semibold rounded-md">La moitié</span>
                </div>
                
                <!-- Fraction Strip visual representation -->
                <div id="visualizer-container" class="py-2">
                    <!-- dynamically rendered -->
                </div>
            </div>

            <!-- Math Question Core Form -->
            <div class="space-y-4">
                <h3 class="text-sm font-semibold text-slate-700 text-center">Complète les cases manquantes :</h3>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    
                    <!-- Form block 1 : Pourcentage -->
                    <div class="bg-indigo-50/5 p-4 rounded-2xl border border-slate-100 flex flex-col items-center">
                        <label class="text-xs text-slate-400 font-bold tracking-wider uppercase mb-2">Pourcentage</label>
                        <div class="relative w-full" id="input-percentage-wrapper">
                            <!-- Input percentages -->
                        </div>
                    </div>

                    <!-- Form block 2 : Fraction -->
                    <div class="bg-indigo-50/5 p-4 rounded-2xl border border-slate-100 flex flex-col items-center">
                        <label class="text-xs text-slate-400 font-bold tracking-wider uppercase mb-2">Fraction</label>
                        <div class="flex flex-col items-center justify-center w-full" id="input-fraction-wrapper">
                            <!-- Fraction inputs -->
                        </div>
                    </div>

                    <!-- Form block 3 : Decimal -->
                    <div class="bg-indigo-50/5 p-4 rounded-2xl border border-slate-100 flex flex-col items-center">
                        <label class="text-xs text-slate-400 font-bold tracking-wider uppercase mb-2">Nombre Décimal</label>
                        <div class="relative w-full" id="input-decimal-wrapper">
                            <!-- Decimal inputs -->
                        </div>
                    </div>

                </div>
            </div>

            <!-- Correction & Explanation Card -->
            <div id="card-correction" class="hidden p-5 rounded-2xl border-2 space-y-3">
                <div class="flex items-center gap-3">
                    <span id="correction-icon" class="text-2xl"></span>
                    <h4 id="correction-title" class="font-display font-semibold text-lg">Bravo ! C'est tout à fait juste.</h4>
                </div>
                <div id="correction-details" class="text-sm text-slate-600 leading-relaxed space-y-1">
                    <!-- Correction solutions -->
                </div>
                <div class="pt-2 border-t border-slate-100 text-xs text-slate-500 leading-relaxed italic" id="correction-explanation">
                    <!-- explanation tip -->
                </div>
            </div>

            <!-- Buttons -->
            <div class="space-y-3 w-full">
                <!-- Live warning block -->
                <div id="live-point-warning-html" class="hidden p-3 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl text-xs font-bold space-y-1">
                    <p class="flex items-center gap-1 text-amber-800">
                        <span>⚠️</span>
                        <span>Erreur de saisie détectée !</span>
                    </p>
                    <p class="font-medium text-amber-900 leading-relaxed normal-case text-left">
                        Tu as écrit un point (.) au lieu d'une virgule (,). Corrige ta réponse avant de valider pour ne pas perdre de points !
                    </p>
                </div>

                <div class="flex gap-3">
                    <button id="btn-validate" onclick="validateCurrentQuestion()" class="flex-grow py-3 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 active:scale-[0.99] transition-all text-center cursor-pointer">
                        Vérifier ma réponse
                    </button>
                    <button id="btn-next" onclick="goToNextQuestion()" class="hidden flex-grow py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl active:scale-[0.99] transition-all text-center cursor-pointer">
                        Question suivante ➜
                    </button>
                </div>
            </div>
        </div>


        <!-- Screen 3 : Scoreboard / Results -->
        <div id="screen-score" class="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 p-6 md:p-8 space-y-6 hidden">
            <div class="text-center space-y-3">
                <span class="text-5xl" id="score-emoji">🏆</span>
                <h2 class="font-display text-2xl md:text-3xl font-bold text-slate-800">Entraînement Terminé !</h2>
                <p id="score-cheer" class="text-slate-500 text-sm md:text-base leading-relaxed">
                    Voici ton résultat pour cette série de conversions.
                </p>
                
                <!-- Large Round Score Circle -->
                <div class="flex justify-center py-4">
                    <div class="w-32 h-32 rounded-full border-4 border-indigo-600 flex flex-col items-center justify-center bg-indigo-50/20 shadow-md">
                        <span id="score-final-value" class="font-display text-4xl font-extrabold text-indigo-700">8/10</span>
                        <span class="text-[10px] text-indigo-500 font-bold uppercase tracking-wider mt-1">SCORE</span>
                    </div>
                </div>
            </div>

            <!-- List of answers review -->
            <div class="space-y-3">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider">Bilan détaillé des exercices :</h3>
                <div class="max-h-60 overflow-y-auto space-y-2 border border-slate-100 p-3 rounded-2xl bg-slate-50/50" id="results-review-list">
                    <!-- review template inserts -->
                </div>
            </div>

            <!-- Controls -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button onclick="restartLocalGame()" class="py-3 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 active:scale-[0.99] transition-all text-center">
                    Refaire une série ⟲
                </button>
                <button onclick="navigateToWelcome()" class="py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 active:scale-[0.99] transition-all text-center">
                    Changer de niveau (Accueil)
                </button>
            </div>
        </div>

    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-100 py-4 text-center text-xs text-slate-400 font-medium tracking-wider select-none">
        Réalisé par F. AIGON - Enseignant Éco-Gestion pour les sections de Commerce & de Vente en formation professionnelle
    </footer>

    <!-- JavaScript Data and States -->
    <script>
        // Triplets Database exactly same
        const poolFacile = [
          { percentage: 50, numerator: 1, denominator: 2, decimal: 0.5, label: "La moitié", explanation: "La moitié correspond à diviser en 2 parties égales. En pourcentage, c'est la moitié de 100%, soit 50%." },
          { percentage: 25, numerator: 1, denominator: 4, decimal: 0.25, label: "Le quart", explanation: "Le quart s'obtient en divisant par 4. C'est la moitié de 50%, soit 25%." },
          { percentage: 75, numerator: 3, denominator: 4, decimal: 0.75, label: "Les trois quarts", explanation: "Trois quarts représentent trois fois un quart (3 x 25% = 75%)." },
          { percentage: 10, numerator: 1, denominator: 10, decimal: 0.1, label: "Un dixième", explanation: "Un dixième s'obtient s'obtient en divisant par 10. En décimal, c'est 0,1." },
          { percentage: 20, numerator: 1, denominator: 5, decimal: 0.2, label: "Un cinquième", explanation: "Un cinquième équivaut à 20% car 5 x 20 = 100. En décimal, 1 / 5 donne 0,2." },
          { percentage: 30, numerator: 3, denominator: 10, decimal: 0.3, label: "Trois dixièmes", explanation: "Trois dixièmes de la totalité, soit 30% ou 0,3." },
          { percentage: 40, numerator: 2, denominator: 5, decimal: 0.4, label: "Deux cinquièmes", explanation: "Deux cinquièmes est égal à deux fois un cinquième, soit 40%." },
          { percentage: 60, numerator: 3, denominator: 5, decimal: 0.6, label: "Trois cinquièmes", explanation: "Trois cinquièmes représentent trois fois 20%, soit 60%." },
          { percentage: 80, numerator: 4, denominator: 5, decimal: 0.8, label: "Quatre cinquièmes", explanation: "Quatre cinquièmes représentent quatre cinquièmes d'un tout, soit 80%." },
          { percentage: 90, numerator: 9, denominator: 10, decimal: 0.9, label: "Neuf dixièmes", explanation: "Neuf dixièmes équivalent à 90%, soit 9 dixièmes d'un total." },
          { percentage: 5, numerator: 1, denominator: 20, decimal: 0.05, label: "Un vingtième", explanation: "Un vingtième correspond à diviser 100% par 20, ce qui fait 5%." },
          { percentage: 15, numerator: 3, denominator: 20, decimal: 0.15, label: "Trois vingtièmes", explanation: "Trois fois 5% font 15%. Écrit sous forme décimale, cela s'écrit 0,15." },
          { percentage: 100, numerator: 1, denominator: 1, decimal: 1.0, label: "Le tout complet", explanation: "La totalité représente 100%. Tout nombre divisé par lui-même donne 1." }
        ];

        const poolDifficile = [
          { percentage: 12.5, numerator: 1, denominator: 8, decimal: 0.125, label: "Un huitième", explanation: "La moitié de 25% (un quart) donne un huitième, soit 12,5% ou 0,125." },
          { percentage: 37.5, numerator: 3, denominator: 8, decimal: 0.375, label: "Trois huitièmes", explanation: "Trois fois un huitième (3 x 12,5% = 37,5%)." },
          { percentage: 62.5, numerator: 5, denominator: 8, decimal: 0.625, label: "Cinq huitièmes", explanation: "Cinq fois un huitième (5 x 12,5% = 62,5%)." },
          { percentage: 87.5, numerator: 7, denominator: 8, decimal: 0.875, label: "Sept huitièmes", explanation: "Sept huitièmes font 87,5%, soit presque 100%." },
          { percentage: 33.3, numerator: 1, denominator: 3, decimal: 0.333, label: "Un tiers", explanation: "1 divisé par 3 ne se termine jamais : 0,333... On l'arrondit à 33,3%." },
          { percentage: 66.7, numerator: 2, denominator: 3, decimal: 0.667, label: "Deux tiers", explanation: "Deux tiers équivalent à 2 divisé par 3, soit environ 66,7%." },
          { percentage: 16.7, numerator: 1, denominator: 6, decimal: 0.167, label: "Un sixième", explanation: "Un sixième est le résultat de 1 divisé par 6, soit environ 16,7%." },
          { percentage: 8, numerator: 2, denominator: 25, decimal: 0.08, label: "Deux vingt-cinquièmes", explanation: "8% s'écrit 8/100, se simplifiant par 4 pour donner 2/25." },
          { percentage: 16, numerator: 4, denominator: 25, decimal: 0.16, label: "Quatre vingt-cinquièmes", explanation: "16% s'écrit 16/100, se simplifiant par 4 pour donner 4/25." },
          { percentage: 35, numerator: 7, denominator: 20, decimal: 0.35, label: "Sept vingtièmes", explanation: "35% s'écrit 35/100, se simplifiant par 5 pour donner 7/20." },
          { percentage: 45, numerator: 9, denominator: 20, decimal: 0.45, label: "Neuf vingtièmes", explanation: "45% s'écrit 45/100, se simplifiant par 5 pour donner 9/20." },
          { percentage: 120, numerator: 6, denominator: 5, decimal: 1.2, label: "Un tout et un cinquième", explanation: "Un pourcentage supérieur à 100% indique une valeur supérieure à 1. 120% = 6/5 = 1,2." },
          { percentage: 150, numerator: 3, denominator: 2, decimal: 1.5, label: "Trois demis", explanation: "150% est une fois et demie la valeur de base. C'est 1,5 en décimal." }
        ];

        // State Manager
        let currentLevel = 'easy'; // 'easy' or 'hard'
        let currentQuestions = [];
        let currentQuestionIndex = 0;
        let score = 0;

        function selectLevel(lvl) {
            currentLevel = lvl;
            const btnEasy = document.getElementById('btn-lvl-easy');
            const btnHard = document.getElementById('btn-lvl-hard');
            const badgeEasy = document.getElementById('badge-easy');
            const badgeHard = document.getElementById('badge-hard');

            if (lvl === 'easy') {
                btnEasy.className = "relative text-left p-5 rounded-2xl border-2 border-indigo-600 bg-indigo-50/20 shadow-sm transition-all duration-200";
                btnHard.className = "relative text-left p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all duration-200";
                badgeEasy.classList.remove('hidden');
                badgeHard.classList.add('hidden');
            } else {
                btnHard.className = "relative text-left p-5 rounded-2xl border-2 border-indigo-600 bg-indigo-50/20 shadow-sm transition-all duration-200";
                btnEasy.className = "relative text-left p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all duration-200";
                badgeHard.classList.remove('hidden');
                badgeEasy.classList.add('hidden');
            }
        }

        function shuffle(array) {
            const arr = [...array];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        function startTraining() {
            const pool = currentLevel === 'easy' ? poolFacile : poolDifficile;
            const shuffledPool = shuffle(pool);
            const selections = shuffledPool.slice(0, 10);
            const formats = ['percentage', 'fraction', 'decimal'];

            currentQuestions = selections.map((triplet, index) => {
                const givenFormat = formats[Math.floor(Math.random() * 3)];
                return {
                    id: index + 1,
                    triplet: triplet,
                    givenFormat: givenFormat,
                    userPercentage: givenFormat === 'percentage' ? triplet.percentage.toString().replace('.', ',') : '',
                    userNumerator: givenFormat === 'fraction' ? triplet.numerator.toString() : '',
                    userDenominator: givenFormat === 'fraction' ? triplet.denominator.toString() : '',
                    userDecimal: givenFormat === 'decimal' ? triplet.decimal.toString().replace('.', ',') : '',
                    isValidated: false,
                    isCorrectPercentage: false,
                    isCorrectFraction: false,
                    isCorrectDecimal: false,
                    allCorrect: false
                };
            });

            currentQuestionIndex = 0;
            score = 0;

            document.getElementById('screen-welcome').classList.add('hidden');
            document.getElementById('screen-game').classList.remove('hidden');
            document.getElementById('screen-score').classList.add('hidden');
            document.getElementById('quit-confirm-overlay').classList.add('hidden');

            loadQuestion();
        }

        function loadQuestion() {
            const q = currentQuestions[currentQuestionIndex];
            const levelLabel = document.getElementById('game-difficulty-label');
            const progressText = document.getElementById('game-progress-text');
            const progressPercent = document.getElementById('game-progress-bar');

            levelLabel.innerText = "NIVEAU " + (currentLevel === 'easy' ? "FACILE" : "DIFFICILE");
            progressText.innerText = "Question " + (currentQuestionIndex + 1) + " sur 10";
            progressPercent.style.width = ((currentQuestionIndex + 1) * 10) + "%";

            // Visualizer Label
            const visualLabel = document.getElementById('label-repre');
            visualLabel.innerText = q.triplet.label || "Proportion";

            // Visual Segment Render
            renderVisualSegments(q.triplet);

            // Hide Correction Card
            document.getElementById('card-correction').classList.add('hidden');
            document.getElementById('btn-validate').classList.remove('hidden');
            document.getElementById('btn-next').classList.add('hidden');
            document.getElementById('live-point-warning-html').classList.add('hidden');

            const pWrapper = document.getElementById('input-percentage-wrapper');
            const fWrapper = document.getElementById('input-fraction-wrapper');
            const dWrapper = document.getElementById('input-decimal-wrapper');

            // Render inputs
            // Percentage Block
            if (q.givenFormat === 'percentage') {
                pWrapper.innerHTML = \`<div class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-center font-mono text-lg font-bold text-indigo-600">\${q.triplet.percentage.toString().replace('.', ',')}%</div>\`;
            } else {
                pWrapper.innerHTML = \`<div class="relative w-full">
                    <input type="text" id="user-percentage" placeholder="ex: 25%" oninput="checkLiveWarnings()" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-center font-mono text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono" value="\${q.userPercentage}">
                    <span class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-mono text-base font-bold pointer-events-none">%</span>
                </div>
                <div id="warn-percentage" class="text-[11px] text-rose-500 font-bold mt-1.5 hidden text-center">⚠️ Remplace le point par une virgule !</div>\`;
            }

            // Fraction Block
            if (q.givenFormat === 'fraction') {
                fWrapper.innerHTML = \`
                <div class="flex flex-col items-center w-full max-w-[120px] bg-slate-50 py-2 border border-slate-100 rounded-xl">
                    <span class="font-mono text-lg font-bold text-indigo-600">\${q.triplet.numerator}</span>
                    <div class="h-0.5 bg-indigo-600 w-10 my-1 rounded-full"></div>
                    <span class="font-mono text-lg font-bold text-indigo-600">\${q.triplet.denominator}</span>
                </div>\`;
            } else {
                fWrapper.innerHTML = \`
                <div class="flex flex-col items-center w-full max-w-[100px]">
                    <input type="text" id="user-numerator" placeholder="num." class="w-full px-2 py-2 rounded-xl border border-slate-200 text-center font-mono text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value="\${q.userNumerator}">
                    <div class="h-0.5 bg-slate-300 w-full my-2 rounded-full"></div>
                    <input type="text" id="user-denominator" placeholder="dén." class="w-full px-2 py-2 rounded-xl border border-slate-200 text-center font-mono text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value="\${q.userDenominator}">
                </div>\`;
            }

            // Decimal Block
            if (q.givenFormat === 'decimal') {
                dWrapper.innerHTML = \`<div class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-center font-mono text-lg font-bold text-indigo-600">\${q.triplet.decimal.toString().replace('.', ',')}</div>\`;
            } else {
                dWrapper.innerHTML = \`<input type="text" id="user-decimal" placeholder="ex: 0,25" oninput="checkLiveWarnings()" class="w-full px-4 py-3 rounded-xl border border-slate-200 text-center font-mono text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" value="\${q.userDecimal}">
                <div id="warn-decimal" class="text-[11px] text-rose-500 font-bold mt-1.5 hidden text-center">⚠️ Remplace le point par une virgule !</div>\`;
            }
        }

        function renderVisualSegments(triplet) {
            const container = document.getElementById('visualizer-container');
            
            // If the fraction denominator is 100 or 25, we draw a 100 dot grid
            // Otherwise, we draw horizontal segmented chocolate bars (stripes)
            if (triplet.denominator > 20) {
                let gridHTML = \`<div class="grid grid-cols-10 gap-1.5 max-w-[280px] mx-auto">\`;
                const colorTargetPercent = triplet.percentage;
                for (let i = 1; i <= 100; i++) {
                    const isColored = i <= colorTargetPercent;
                    gridHTML += \`<div class="aspect-square rounded-sm transition-all duration-300 \${isColored ? 'bg-indigo-600 shadow-sm shadow-indigo-600/30' : 'bg-slate-200'}" title="\${colorTargetPercent}%"></div>\`;
                }
                gridHTML += '</div>';
                container.innerHTML = gridHTML;
            } else {
                // Classic Fraction Chocolate Bar
                let barHTML = \`<div class="flex h-12 w-full rouned-xl overflow-hidden border border-slate-200 bg-slate-100 p-1.5 gap-1.5 rounded-2xl shadow-inner">\`;
                const total = triplet.denominator;
                const filled = triplet.numerator;
                for (let i = 0; i < total; i++) {
                    const isColored = i < filled;
                    barHTML += \`<div class="h-full flex-grow rounded-lg transition-all duration-300 \${isColored ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 shadow-sm' : 'bg-white'}" title="\${filled}/\${total}"></div>\`;
                }
                barHTML += '</div>';
                container.innerHTML = barHTML;
            }
        }

        function validateCurrentQuestion() {
            const q = currentQuestions[currentQuestionIndex];
            
            // Save inputs
            if (q.givenFormat !== 'percentage') {
                q.userPercentage = document.getElementById('user-percentage').value;
            }
            if (q.givenFormat !== 'fraction') {
                q.userNumerator = document.getElementById('user-numerator').value;
                q.userDenominator = document.getElementById('user-denominator').value;
            }
            if (q.givenFormat !== 'decimal') {
                q.userDecimal = document.getElementById('user-decimal').value;
            }

            // Validate percentages
            let checkP = true;
            if (q.givenFormat !== 'percentage') {
                if (q.userPercentage.includes('.')) {
                    checkP = false;
                } else {
                    const cleaned = q.userPercentage.trim().replace(/\\s/g, '').replace(',', '.').replace('%', '');
                    const val = parseFloat(cleaned);
                    checkP = !isNaN(val) && Math.abs(val - q.triplet.percentage) <= 1.0;
                }
                q.isCorrectPercentage = checkP;
            } else {
                q.isCorrectPercentage = true;
            }

            // Validate fractions
            let checkF = true;
            if (q.givenFormat !== 'fraction') {
                const n = parseFloat(q.userNumerator.trim().replace(',', '.'));
                const d = parseFloat(q.userDenominator.trim().replace(',', '.'));
                if (isNaN(n) || isNaN(d) || d === 0) {
                    checkF = false;
                } else {
                    checkF = Math.abs((n / d) - (q.triplet.numerator / q.triplet.denominator)) < 0.005;
                }
                q.isCorrectFraction = checkF;
            } else {
                q.isCorrectFraction = true;
            }

            // Validate decimals
            let checkD = true;
            if (q.givenFormat !== 'decimal') {
                if (q.userDecimal.includes('.')) {
                    checkD = false;
                } else {
                    const cleaned = q.userDecimal.trim().replace(/\\s/g, '').replace(',', '.');
                    const val = parseFloat(cleaned);
                    checkD = !isNaN(val) && Math.abs(val - q.triplet.decimal) <= 0.02;
                }
                q.isCorrectDecimal = checkD;
            } else {
                q.isCorrectDecimal = true;
            }

            const isAllCorrect = checkP && checkF && checkD;
            q.allCorrect = isAllCorrect;
            q.isValidated = true;

            if (isAllCorrect) {
                score++;
            }

            displayCorrection(q, isAllCorrect);
        }

        function displayCorrection(q, allCorrect) {
            const card = document.getElementById('card-correction');
            const icon = document.getElementById('correction-icon');
            const title = document.getElementById('correction-title');
            const details = document.getElementById('correction-details');
            const explanation = document.getElementById('correction-explanation');

            card.classList.remove('hidden');
            document.getElementById('btn-validate').classList.add('hidden');
            document.getElementById('btn-next').classList.remove('hidden');

            if (allCorrect) {
                card.className = "p-5 rounded-2xl border-2 border-emerald-100 bg-emerald-50/50 space-y-3 block";
                icon.innerText = "✅";
                title.innerText = "Excellent ! C'est parfait.";
                title.className = "font-display font-semibold text-lg text-emerald-800";
            } else {
                card.className = "p-5 rounded-2xl border-2 border-rose-100 bg-rose-50/50 space-y-3 block";
                icon.innerText = "❌";
                title.innerText = "Oups ! Regarde la correction :";
                title.className = "font-display font-semibold text-lg text-rose-800";
            }

            // Build detailed correction text
            let corrHTML = '<div class="space-y-1.5">';
            
            // Strictly detect if user used a dot separator
            let usedForbiddenPoint = false;
            if (q.givenFormat !== 'percentage' && q.userPercentage && q.userPercentage.includes('.')) usedForbiddenPoint = true;
            if (q.givenFormat !== 'decimal' && q.userDecimal && q.userDecimal.includes('.')) usedForbiddenPoint = true;
            
            if (usedForbiddenPoint) {
                corrHTML += '<div class="p-2.5 bg-rose-100 border border-rose-200 text-rose-900 rounded-xl text-xs font-bold mb-3">⚠️ Oups ! L\\'utilisation du point (.) est interdite. Tu dois obligatoirement écrire avec une virgule (,) ! Réponse invalidée.</div>';
            }
            
            // Percentage Correct or Not
            const expectedPercent = q.triplet.percentage + "%";
            if (q.givenFormat === 'percentage') {
                corrHTML += \`<div>Pourcentage : <strong class="text-slate-800 font-mono">\${expectedPercent}</strong> (fourni)</div>\`;
            } else {
                const marker = q.isCorrectPercentage ? '✅' : '❌';
                const color = q.isCorrectPercentage ? 'text-emerald-700' : 'text-slate-800';
                corrHTML += \`<div>Pourcentage : <span class="font-mono font-semibold \${color}">\${q.userPercentage || 'rien'} \${marker}</span> | Attendu: <strong class="font-mono text-slate-800">\${expectedPercent}</strong></div>\`;
            }

            // Fraction Correct or Not
            const expectedFract = q.triplet.numerator + "/" + q.triplet.denominator;
            if (q.givenFormat === 'fraction') {
                corrHTML += \`<div>Fraction : <strong class="text-slate-800 font-mono">\${expectedFract}</strong> (fournie)</div>\`;
            } else {
                const marker = q.isCorrectFraction ? '✅' : '❌';
                const color = q.isCorrectFraction ? 'text-emerald-700' : 'text-slate-800';
                const userFractStr = q.userNumerator ? (q.userNumerator + "/" + q.userDenominator) : 'rien';
                corrHTML += \`<div>Fraction : <span class="font-mono font-semibold \${color}">\${userFractStr} \${marker}</span> | Attendu: <strong class="font-mono text-slate-800">\${expectedFract}</strong> (ou équivalente)</div>\`;
            }

            // Decimal Correct or Not
            const expectedDecString = q.triplet.decimal.toString().replace('.', ',');
            if (q.givenFormat === 'decimal') {
                corrHTML += \`<div>Format décimal : <strong class="text-slate-800 font-mono">\${expectedDecString}</strong> (fourni)</div>\`;
            } else {
                const marker = q.isCorrectDecimal ? '✅' : '❌';
                const color = q.isCorrectDecimal ? 'text-emerald-700' : 'text-slate-800';
                corrHTML += \`<div>Format décimal : <span class="font-mono font-semibold \${color}">\${q.userDecimal || 'rien'} \${marker}</span> | Attendu: <strong class="font-mono text-slate-800">\${expectedDecString}</strong></div>\`;
            }

            corrHTML += '</div>';
            details.innerHTML = corrHTML;

            // Explanation Tip
            explanation.innerText = "💡 Astuce pédagogique : " + (q.triplet.explanation || "N'écoute que les mathématiques !");
        }

        function goToNextQuestion() {
            if (currentQuestionIndex < 9) {
                currentQuestionIndex++;
                loadQuestion();
            } else {
                showScoreScreen();
            }
        }

        function showScoreScreen() {
            document.getElementById('screen-game').classList.add('hidden');
            document.getElementById('screen-score').classList.remove('hidden');

            const scoreText = document.getElementById('score-final-value');
            scoreText.innerText = score + " / 10";

            const emojiEl = document.getElementById('score-emoji');
            const cheerEl = document.getElementById('score-cheer');

            if (score === 10) {
                emojiEl.innerText = "👑";
                cheerEl.innerText = "Parfait ! Tu maîtrises les conversions sur le bout des doigts. Un vrai as !";
            } else if (score >= 7) {
                emojiEl.innerText = "🌟";
                cheerEl.innerText = "Très bon score ! Tu as une excellente logique avec les nombres.";
            } else if (score >= 5) {
                emojiEl.innerText = "👍";
                cheerEl.innerText = "Pas mal ! Évite les étourderies et n'hésite pas à lire attentivement les explications.";
            } else {
                emojiEl.innerText = "🚀";
                cheerEl.innerText = "Il y a quelques ajustements à faire, mais ne te décourage pas ! L'entraînement est la clé du succès.";
            }

            // Build Review list of all answers
            const reviewList = document.getElementById('results-review-list');
            let reviewHTML = '';

            currentQuestions.forEach((q, idx) => {
                const badge = q.allCorrect ? 
                    '<span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">Juste</span>' :
                    '<span class="px-2 py-0.5 bg-rose-100 text-rose-800 text-[10px] font-bold rounded-full">Correction</span>';
                
                const expectedFract = q.triplet.numerator + "/" + q.triplet.denominator;
                const expectedDec = q.triplet.decimal.toString().replace('.', ',');
                
                reviewHTML += \`
                <div class="p-3 bg-white border border-slate-100 rounded-xl flex items-start justify-between gap-3 shadow-xs">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="font-bold text-xs text-slate-500">Question \${idx + 1}</span>
                            \${badge}
                        </div>
                        <p class="text-xs text-slate-700 leading-normal">
                            Donnée de départ : <strong class="font-mono text-indigo-600">\${
                                q.givenFormat === 'percentage' ? q.triplet.percentage + '%' : 
                                q.givenFormat === 'fraction' ? expectedFract : expectedDec
                            }</strong>.
                            Valeurs attendues : <span class="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">\${q.triplet.percentage}%</span>, <span class="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">\${expectedFract}</span> et <span class="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">\${expectedDec}</span>.
                        </p>
                    </div>
                    <span class="text-base select-none">\${q.allCorrect ? '✅' : '❌'}</span>
                </div>\`;
            });

            reviewList.innerHTML = reviewHTML;
        }

        function restartLocalGame() {
            startTraining();
        }

        function checkLiveWarnings() {
            const pInput = document.getElementById('user-percentage');
            const dInput = document.getElementById('user-decimal');
            
            let hasPercentDot = false;
            let hasDecimalDot = false;

            if (pInput) {
                const val = pInput.value;
                if (val.includes('.')) {
                    hasPercentDot = true;
                    const el = document.getElementById('warn-percentage');
                    if (el) el.classList.remove('hidden');
                } else {
                    const el = document.getElementById('warn-percentage');
                    if (el) el.classList.add('hidden');
                }
            }

            if (dInput) {
                const val = dInput.value;
                if (val.includes('.')) {
                    hasDecimalDot = true;
                    const el = document.getElementById('warn-decimal');
                    if (el) el.classList.remove('hidden');
                } else {
                    const el = document.getElementById('warn-decimal');
                    if (el) el.classList.add('hidden');
                }
            }

            const liveWarnBanner = document.getElementById('live-point-warning-html');
            if (liveWarnBanner) {
                if (hasPercentDot || hasDecimalDot) {
                    liveWarnBanner.classList.remove('hidden');
                } else {
                    liveWarnBanner.classList.add('hidden');
                }
            }
        }

        function navigateToWelcome() {
            document.getElementById('screen-welcome').classList.remove('hidden');
            document.getElementById('screen-game').classList.add('hidden');
            document.getElementById('screen-score').classList.add('hidden');
        }
    </script>
</body>
</html>`;
}
