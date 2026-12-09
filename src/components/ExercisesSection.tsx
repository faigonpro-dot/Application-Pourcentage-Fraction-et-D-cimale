/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Home,
  LineChart,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Check,
  Percent,
  Binary,
  GraduationCap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Difficulty, ExerciseState } from '../types';
import {
  generateExercises,
  validatePercentage,
  validateDecimal,
  validateFraction,
} from '../utils';
import { ProportionVisual } from './ProportionVisual';
import { ConceptLegend } from './ConceptLegend';

export function ExercisesSection() {
  const [screen, setScreen] = useState<'welcome' | 'playing' | 'score'>('welcome');
  const [difficulty, setDifficulty] = useState<Difficulty>('facile');
  const [questions, setQuestions] = useState<ExerciseState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // Form Inputs for current question
  const [percentageInput, setPercentageInput] = useState('');
  const [numeratorInput, setNumeratorInput] = useState('');
  const [denominatorInput, setDenominatorInput] = useState('');
  const [decimalInput, setDecimalInput] = useState('');

  const [isCurrentValidated, setIsCurrentValidated] = useState(false);
  const [currentIsCorrectP, setCurrentIsCorrectP] = useState(false);
  const [currentIsCorrectF, setCurrentIsCorrectF] = useState(false);
  const [currentIsCorrectD, setCurrentIsCorrectD] = useState(false);
  const [currentAllCorrect, setCurrentAllCorrect] = useState(false);

  const startSession = (selectedDiff: Difficulty) => {
    const generated = generateExercises(selectedDiff);
    setQuestions(generated);
    setDifficulty(selectedDiff);
    setCurrentIndex(0);
    setScore(0);
    setIsCurrentValidated(false);
    setShowQuitConfirm(false);

    const q1 = generated[0];
    setPercentageInput(
      q1.givenFormat === 'percentage' ? q1.triplet.percentage.toString().replace('.', ',') : ''
    );
    setNumeratorInput(q1.givenFormat === 'fraction' ? q1.triplet.numerator.toString() : '');
    setDenominatorInput(q1.givenFormat === 'fraction' ? q1.triplet.denominator.toString() : '');
    setDecimalInput(
      q1.givenFormat === 'decimal' ? q1.triplet.decimal.toString().replace('.', ',') : ''
    );

    setScreen('playing');
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setIsCurrentValidated(false);

      const qNext = questions[nextIdx];
      setPercentageInput(
        qNext.givenFormat === 'percentage'
          ? qNext.triplet.percentage.toString().replace('.', ',')
          : ''
      );
      setNumeratorInput(qNext.givenFormat === 'fraction' ? qNext.triplet.numerator.toString() : '');
      setDenominatorInput(
        qNext.givenFormat === 'fraction' ? qNext.triplet.denominator.toString() : ''
      );
      setDecimalInput(
        qNext.givenFormat === 'decimal' ? qNext.triplet.decimal.toString().replace('.', ',') : ''
      );
    } else {
      setScreen('score');
    }
  };

  const handleVerify = () => {
    const q = questions[currentIndex];

    let correctP = true;
    if (q.givenFormat !== 'percentage') {
      correctP = validatePercentage(percentageInput, q.triplet.percentage);
    }

    let correctF = true;
    if (q.givenFormat !== 'fraction') {
      correctF = validateFraction(
        numeratorInput,
        denominatorInput,
        q.triplet.numerator,
        q.triplet.denominator
      );
    }

    let correctD = true;
    if (q.givenFormat !== 'decimal') {
      correctD = validateDecimal(decimalInput, q.triplet.decimal);
    }

    const allCorrect = correctP && correctF && correctD;

    setCurrentIsCorrectP(correctP);
    setCurrentIsCorrectF(correctF);
    setCurrentIsCorrectD(correctD);
    setCurrentAllCorrect(allCorrect);
    setIsCurrentValidated(true);

    const updatedQuestions = [...questions];
    updatedQuestions[currentIndex] = {
      ...q,
      userPercentage: percentageInput,
      userNumerator: numeratorInput,
      userDenominator: denominatorInput,
      userDecimal: decimalInput,
      isValidated: true,
      isCorrectPercentage: correctP,
      isCorrectFraction: correctF,
      isCorrectDecimal: correctD,
      allCorrect,
    };

    setQuestions(updatedQuestions);

    if (allCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  const currentQuestion = questions[currentIndex];

  return (
    <div className="w-full flex justify-center">
      <AnimatePresence mode="wait">
        {/* Welcome Screen */}
        {screen === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-6 md:p-8 space-y-6"
            id="welcome-card"
          >
            <div className="text-center space-y-3">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
                S'exercer aux conversions de taux
              </h2>
              <p className="text-slate-500 text-sm md:text-base leading-relaxed">
                Entraîne-toi sur des séries de 10 questions pour passer facilement entre{' '}
                <strong className="text-sky-700">pourcentage</strong>,{' '}
                <strong className="text-emerald-700">fraction</strong> et{' '}
                <strong className="text-amber-800">nombre décimal</strong>.
              </p>
            </div>

            <ConceptLegend />

            {/* Level Selector */}
            <div className="space-y-3">
              <span className="block text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Configuration du niveau :
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Easy Card */}
                <button
                  onClick={() => setDifficulty('facile')}
                  className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
                    difficulty === 'facile'
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  id="btn-easy"
                >
                  {difficulty === 'facile' && (
                    <span
                      className="absolute top-4 right-4 bg-indigo-600 text-white rounded-full p-0.5"
                      id="badge-check-easy"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <span className="font-display font-bold text-slate-800 text-base">
                        Niveau Facile
                      </span>
                    </div>
                    <span className="text-slate-500 text-[11px] md:text-xs leading-relaxed mt-2">
                      Pourcentages entiers réguliers (10%, 25%, 50%...) et fractions d'usage courant
                      (1/2, 1/4...).
                    </span>
                  </div>
                </button>

                {/* Hard Card */}
                <button
                  onClick={() => setDifficulty('difficile')}
                  className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
                    difficulty === 'difficile'
                      ? 'border-indigo-600 bg-indigo-50/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  id="btn-hard"
                >
                  {difficulty === 'difficile' && (
                    <span
                      className="absolute top-4 right-4 bg-indigo-600 text-white rounded-full p-0.5"
                      id="badge-check-hard"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <LineChart className="w-4 h-4 text-amber-500" />
                      <span className="font-display font-bold text-slate-800 text-base">
                        Niveau Difficile
                      </span>
                    </div>
                    <span className="text-slate-500 text-[11px] md:text-xs leading-relaxed mt-2">
                      Nombres à virgule (12,5%, 33,3%), huitièmes, tiers, pourcentages supérieurs à
                      100%.
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Pedagogical Hint */}
            <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-200/80 flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-slate-700 text-xs leading-relaxed">
                <strong className="text-emerald-900">Règle des fractions :</strong> L'application
                accepte toutes les fractions équivalentes ! Par exemple, si la réponse attendue est{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded border border-emerald-200 text-emerald-800">
                  1/4
                </code>
                , tu peux écrire{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded border border-emerald-200 text-emerald-800">
                  2/8
                </code>{' '}
                ou{' '}
                <code className="font-mono bg-white px-1 py-0.5 rounded border border-emerald-200 text-emerald-800">
                  25/100
                </code>
                , cela sera compté comme correct.
              </p>
            </div>

            {/* Action Button */}
            <button
              onClick={() => startSession(difficulty)}
              className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/15 hover:bg-indigo-700 active:scale-[0.99] transition-all cursor-pointer text-center flex items-center justify-center gap-2"
              id="btn-start"
            >
              <span>Commencer l'entraînement (10 questions)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* Playing screen */}
        {screen === 'playing' && currentQuestion && (
          <motion.div
            key={`question-${currentIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-5 md:p-8 space-y-5 relative"
            id="game-card"
          >
            <AnimatePresence>
              {showQuitConfirm && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 bg-white/95 rounded-3xl z-30 flex flex-col items-center justify-center p-6 text-center space-y-6"
                  id="quit-confirm-overlay"
                >
                  <div className="space-y-2 max-w-sm">
                    <h3 className="font-display font-extrabold text-xl text-slate-800">
                      Abandonner l'entraînement ?
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Es-tu sûr de vouloir abandonner cette série en cours ? Ta progression et ton
                      score actuel seront perdus.
                    </p>
                  </div>
                  <div className="flex gap-4 w-full max-w-xs justify-center pt-2">
                    <button
                      onClick={() => setShowQuitConfirm(false)}
                      className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl active:scale-95 transition-all cursor-pointer text-xs uppercase tracking-wider"
                    >
                      Continuer
                    </button>
                    <button
                      onClick={() => {
                        setShowQuitConfirm(false);
                        setScreen('welcome');
                      }}
                      className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl active:scale-95 transition-all cursor-pointer text-xs uppercase tracking-wider"
                    >
                      Abandonner
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Progress and Level indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-500 font-bold gap-4">
                <span className="uppercase tracking-wider text-indigo-600 font-display flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  Niveau {difficulty === 'facile' ? 'Facile' : 'Difficile'}
                </span>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums">Question {currentIndex + 1} sur 10</span>
                  <button
                    onClick={() => setShowQuitConfirm(true)}
                    className="px-2.5 py-1 text-[11px] text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-500 rounded-md border border-rose-100 transition-all font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    id="btn-abandon"
                  >
                    <Home className="w-3 h-3" />
                    <span>Quitter</span>
                  </button>
                </div>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
                  style={{ width: `${(currentIndex + 1) * 10}%` }}
                  id="progress-bar"
                />
              </div>
            </div>

            <ConceptLegend />

            {/* Visual representation helper */}
            <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-slate-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Représentation visuelle :
                  </h3>
                </div>
                {currentQuestion.triplet.label && (
                  <span className="text-xs font-semibold text-indigo-700">
                    {currentQuestion.triplet.label}
                  </span>
                )}
              </div>

              <div className="py-2 flex items-center justify-center">
                <ProportionVisual triplet={currentQuestion.triplet} />
              </div>
            </div>

            {/* Triple color-coded input layout */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-600 text-center uppercase tracking-wide">
                Complète les deux cases vides correspondantes :
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {/* Percent Block (SKY) */}
                <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200 flex flex-col items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-sky-800 font-bold tracking-wider uppercase mb-3">
                    <Percent className="w-3.5 h-3.5 text-sky-600" />
                    <span>Pourcentage</span>
                  </div>

                  {currentQuestion.givenFormat === 'percentage' ? (
                    <div
                      className="w-full px-4 py-3 rounded-xl bg-sky-100/80 border border-sky-200 text-center font-mono text-lg font-bold text-sky-800 select-none tabular-nums"
                      id="given-percentage"
                    >
                      {currentQuestion.triplet.percentage.toString().replace('.', ',')}%
                    </div>
                  ) : (
                    <div className="w-full">
                      <div className="relative w-full">
                        <input
                          type="text"
                          placeholder="ex: 25"
                          value={percentageInput}
                          onChange={(e) => setPercentageInput(e.target.value)}
                          disabled={isCurrentValidated}
                          className={`w-full px-4 py-3 rounded-xl border border-sky-200 bg-white text-center font-mono tabular-nums text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all ${
                            isCurrentValidated ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
                          }`}
                          id="input-percentage"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sky-600 font-mono text-base font-bold pointer-events-none">
                          %
                        </span>
                      </div>
                      {percentageInput.includes('.') && (
                        <div className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">
                          Remplace le point par une virgule !
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Fraction Block (EMERALD) */}
                <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 flex flex-col items-center justify-between">
                  <label className="text-[11px] text-emerald-800 font-bold tracking-wider uppercase mb-3">
                    Fraction
                  </label>

                  {currentQuestion.givenFormat === 'fraction' ? (
                    <div
                      className="flex flex-col items-center justify-center w-full max-w-[100px] bg-emerald-100/80 py-2 border border-emerald-200 rounded-xl select-none"
                      id="given-fraction"
                    >
                      <span className="font-mono tabular-nums text-lg font-bold text-emerald-800">
                        {currentQuestion.triplet.numerator}
                      </span>
                      <div className="h-0.5 bg-emerald-600 w-10 my-1 rounded-full"></div>
                      <span className="font-mono tabular-nums text-lg font-bold text-emerald-800">
                        {currentQuestion.triplet.denominator}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full max-w-[105px]">
                      <input
                        type="text"
                        placeholder="Num."
                        value={numeratorInput}
                        onChange={(e) => setNumeratorInput(e.target.value)}
                        disabled={isCurrentValidated}
                        className={`w-full px-2 py-2 rounded-xl border border-emerald-200 bg-white text-center font-mono tabular-nums text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          isCurrentValidated ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
                        }`}
                        id="input-numerator"
                      />
                      <div className="h-0.5 bg-emerald-500 w-full my-2 rounded-full" />
                      <input
                        type="text"
                        placeholder="Dén."
                        value={denominatorInput}
                        onChange={(e) => setDenominatorInput(e.target.value)}
                        disabled={isCurrentValidated}
                        className={`w-full px-2 py-2 rounded-xl border border-emerald-200 bg-white text-center font-mono tabular-nums text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                          isCurrentValidated ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
                        }`}
                        id="input-denominator"
                      />
                    </div>
                  )}
                </div>

                {/* Decimal Block (AMBER) */}
                <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 flex flex-col items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-900 font-bold tracking-wider uppercase mb-3">
                    <Binary className="w-3.5 h-3.5 text-amber-700" />
                    <span>Décimal</span>
                  </div>

                  {currentQuestion.givenFormat === 'decimal' ? (
                    <div
                      className="w-full px-4 py-3 rounded-xl bg-amber-100/80 border border-amber-200 text-center font-mono text-lg font-bold text-amber-900 select-none tabular-nums"
                      id="given-decimal"
                    >
                      {currentQuestion.triplet.decimal.toString().replace('.', ',')}
                    </div>
                  ) : (
                    <div className="w-full">
                      <input
                        type="text"
                        placeholder="ex: 0,25"
                        value={decimalInput}
                        onChange={(e) => setDecimalInput(e.target.value)}
                        disabled={isCurrentValidated}
                        className={`w-full px-4 py-3 rounded-xl border border-amber-200 bg-white text-center font-mono tabular-nums text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all ${
                          isCurrentValidated ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
                        }`}
                        id="input-decimal"
                      />
                      {decimalInput.includes('.') && (
                        <div className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">
                          Remplace le point par une virgule !
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Correction Card display */}
            {isCurrentValidated && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-5 rounded-2xl border-2 space-y-3 ${
                  currentAllCorrect
                    ? 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
                    : 'border-rose-200 bg-rose-50/50 text-rose-950'
                }`}
                id="correction-card"
              >
                <div className="flex items-center gap-2.5">
                  {currentAllCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                  )}
                  <h4 className="font-display font-semibold text-lg">
                    {currentAllCorrect
                      ? 'Excellent ! Tout est juste.'
                      : 'Oups ! Voici la correction :'}
                  </h4>
                </div>

                {((currentQuestion.givenFormat !== 'percentage' && percentageInput.includes('.')) ||
                  (currentQuestion.givenFormat !== 'decimal' && decimalInput.includes('.'))) && (
                  <div className="p-2.5 bg-rose-100 border border-rose-200 text-rose-900 rounded-xl text-xs font-bold my-2">
                    L'utilisation du point (.) est interdite. Utilise une virgule (,) pour tes
                    réponses !
                  </div>
                )}

                <div className="text-xs md:text-sm space-y-1.5 border-t border-slate-200/60 pt-2 font-medium">
                  {currentQuestion.givenFormat !== 'percentage' && (
                    <p className="flex items-center gap-2">
                      <span className="font-bold text-sky-800">Pourcentage :</span>
                      <strong className="font-mono text-sky-700">
                        {currentQuestion.triplet.percentage.toString().replace('.', ',')}%
                      </strong>
                      <span className="text-xs font-semibold text-slate-600">
                        (ta réponse : {percentageInput || 'vide'} ·{' '}
                        {currentIsCorrectP ? 'Juste' : 'Faux'})
                      </span>
                    </p>
                  )}
                  {currentQuestion.givenFormat !== 'fraction' && (
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-emerald-800">Fraction :</span>
                      <strong className="font-mono text-emerald-700">
                        {currentQuestion.triplet.numerator}/{currentQuestion.triplet.denominator}
                      </strong>
                      <span className="text-xs font-semibold text-slate-600">
                        (ta réponse :{' '}
                        {numeratorInput ? `${numeratorInput}/${denominatorInput}` : 'vide'} ·{' '}
                        {currentIsCorrectF ? 'Juste' : 'Faux'})
                      </span>
                    </p>
                  )}
                  {currentQuestion.givenFormat !== 'decimal' && (
                    <p className="flex items-center gap-2">
                      <span className="font-bold text-amber-900">Nombre décimal :</span>
                      <strong className="font-mono text-amber-800">
                        {currentQuestion.triplet.decimal.toString().replace('.', ',')}
                      </strong>
                      <span className="text-xs font-semibold text-slate-600">
                        (ta réponse : {decimalInput || 'vide'} ·{' '}
                        {currentIsCorrectD ? 'Juste' : 'Faux'})
                      </span>
                    </p>
                  )}
                </div>

                {currentQuestion.triplet.explanation && (
                  <div className="pt-2 border-t border-slate-200/60 text-xs text-slate-600 flex items-start gap-1.5 italic font-medium leading-relaxed">
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                    <span>{currentQuestion.triplet.explanation}</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* Live typing notice warning for dots */}
            {!isCurrentValidated &&
              ((currentQuestion.givenFormat !== 'percentage' && percentageInput.includes('.')) ||
                (currentQuestion.givenFormat !== 'decimal' && decimalInput.includes('.'))) && (
                <div
                  className="p-3 bg-amber-50 border border-amber-200 text-amber-950 rounded-xl text-xs font-bold space-y-1 my-1"
                  id="live-point-warning-container"
                >
                  <p className="text-amber-800">Erreur de saisie détectée</p>
                  <p className="font-medium text-amber-900 leading-relaxed normal-case text-left">
                    Tu as écrit un point (<span className="font-mono">.</span>) au lieu d'une
                    virgule (<span className="font-mono">,</span>). Corrige ta réponse avant de
                    valider.
                  </p>
                </div>
              )}

            {/* Actions Footer row */}
            <div className="flex gap-4">
              {!isCurrentValidated ? (
                <button
                  onClick={handleVerify}
                  className="w-full py-3.5 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 active:scale-[0.99] transition-all cursor-pointer text-center"
                  id="btn-verify"
                >
                  Vérifier ma réponse
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 active:scale-[0.99] transition-all cursor-pointer text-center flex items-center justify-center gap-2"
                  id="btn-next"
                >
                  <span>{currentIndex < 9 ? 'Question suivante' : 'Voir mon score'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Results dashboard screen */}
        {screen === 'score' && (
          <motion.div
            key="score"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-6 md:p-8 space-y-6"
            id="score-card"
          >
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
                Entraînement Terminé
              </h2>
              <p className="text-slate-500 text-sm md:text-base leading-relaxed px-4">
                {score === 10
                  ? 'Impressionnant ! Tu maîtrises parfaitement les conversions mathématiques.'
                  : score >= 7
                  ? 'Félicitations ! Un très bon score qui prouve ta logique des mathématiques.'
                  : score >= 5
                  ? 'Pas mal du tout ! Avec un peu plus de rigueur, tu obtiendras la note parfaite.'
                  : "Courage ! Relis bien les fiches de cours et réessaie pour t'améliorer."}
              </p>

              {/* Score visualization circle */}
              <div className="flex justify-center py-4">
                <div className="w-32 h-32 rounded-full border-4 border-indigo-600 flex flex-col items-center justify-center bg-indigo-50/20 shadow-md">
                  <span
                    className="font-display tabular-nums text-4xl font-black text-indigo-700"
                    id="score-counter"
                  >
                    {score}/10
                  </span>
                  <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-widest mt-1">
                    Note de la série
                  </span>
                </div>
              </div>
            </div>

            <ConceptLegend />

            {/* Review list */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Bilan détaillé des exercices :
              </h3>

              <div className="max-h-64 overflow-y-auto space-y-2 border border-slate-100 p-3 rounded-2xl bg-slate-50/50">
                {questions.map((q, idx) => {
                  const expectedFract = `${q.triplet.numerator}/${q.triplet.denominator}`;
                  const expectedDec = q.triplet.decimal.toString().replace('.', ',');
                  const expectedPct = `${q.triplet.percentage.toString().replace('.', ',')}%`;

                  return (
                    <div
                      key={q.id}
                      className="p-3 bg-white border border-slate-100 rounded-xl flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-500 tabular-nums">
                            Question {idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-bold ${
                              q.allCorrect ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {q.allCorrect ? 'Juste' : 'Erreur'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-normal">
                          Départ :{' '}
                          <strong
                            className={`font-mono ${
                              q.givenFormat === 'percentage'
                                ? 'text-sky-700'
                                : q.givenFormat === 'fraction'
                                ? 'text-emerald-700'
                                : 'text-amber-800'
                            }`}
                          >
                            {q.givenFormat === 'percentage'
                              ? expectedPct
                              : q.givenFormat === 'fraction'
                              ? expectedFract
                              : expectedDec}
                          </strong>{' '}
                          · Attendus :{' '}
                          <span className="font-mono font-semibold text-sky-700">
                            {expectedPct}
                          </span>{' '}
                          /{' '}
                          <span className="font-mono font-semibold text-emerald-700">
                            {expectedFract}
                          </span>{' '}
                          /{' '}
                          <span className="font-mono font-semibold text-amber-800">
                            {expectedDec}
                          </span>
                        </p>
                      </div>
                      {q.allCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={() => startSession(difficulty)}
                className="py-3.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-2xl active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-retry"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Refaire une série</span>
              </button>
              <button
                onClick={() => setScreen('welcome')}
                className="py-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-2xl active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-home"
              >
                <Home className="w-4 h-4" />
                <span>Choisir un niveau</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
