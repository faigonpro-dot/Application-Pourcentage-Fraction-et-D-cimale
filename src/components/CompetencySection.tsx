/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import {
  ArrowRight,
  Binary,
  BookOpen,
  CheckCircle2,
  Download,
  HelpCircle,
  Home,
  Percent,
  RotateCcw,
  UserCheck,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { CompetencyStatus, ExerciseState, StudentProfile } from '../types';
import {
  generateCompetencyExercises,
  validateDecimal,
  validateFraction,
  validatePercentage,
} from '../utils';
import { ProportionVisual } from './ProportionVisual';
import { ConceptLegend } from './ConceptLegend';

const CLASS_OPTIONS = [
  '2nde MRC (Métiers de la Relation Client)',
  '1ère MCV (Métiers du Commerce et de la Vente)',
  'Terminale MCV (Métiers du Commerce et de la Vente)',
  'CAP EPC (Équipier Polyvalent du Commerce)',
  '1ère AGOrA (Assistance à la Gestion)',
  'Terminale AGOrA (Assistance à la Gestion)',
  'BTS MCO / NDRC',
  'Autre classe',
];

function getCompetencyMastery(score: number, total: number): {
  status: CompetencyStatus;
  label: string;
  badgeText: string;
  summary: string;
  colorClass: string;
  pdfColor: [number, number, number];
} {
  const pct = (score / total) * 100;
  if (pct >= 80) {
    return {
      status: 'tres_satisfaisante',
      label: 'Très bien maîtrisée',
      badgeText: 'Compétence validée avec excellence',
      summary:
        'Tu convertis avec rapidité et précision entre fractions, pourcentages et nombres décimaux dans des situations simples et commerciales.',
      colorClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      pdfColor: [4, 120, 87],
    };
  }
  if (pct >= 60) {
    return {
      status: 'satisfaisante',
      label: 'Maîtrisée',
      badgeText: 'Compétence validée',
      summary:
        'La compétence est acquise. Quelques imprécisions persistent sur certaines conversions : continue de t’exercer pour viser l’excellence.',
      colorClass: 'bg-sky-50 border-sky-200 text-sky-900',
      pdfColor: [3, 105, 161],
    };
  }
  if (pct >= 40) {
    return {
      status: 'fragile',
      label: 'Insuffisamment maîtrisée',
      badgeText: 'En cours d’acquisition',
      summary:
        'Les bases sont présentes mais restent fragiles sur certains formats. Relis attentivement le cours puis refais une série d’entraînement.',
      colorClass: 'bg-amber-50 border-amber-200 text-amber-900',
      pdfColor: [180, 83, 9],
    };
  }
  return {
    status: 'insuffisante',
    label: 'Non maîtrisée',
    badgeText: 'Compétence non validée',
    summary:
      'Le passage entre fraction, pourcentage et nombre décimal nécessite encore du travail. Reprends le cours et les exercices de niveau Facile.',
    colorClass: 'bg-rose-50 border-rose-200 text-rose-900',
    pdfColor: [190, 18, 60],
  };
}

export function CompetencySection() {
  const [phase, setPhase] = useState<'form' | 'assessment' | 'results'>('form');

  // Student Identification Form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [selectedClassOption, setSelectedClassOption] = useState(CLASS_OPTIONS[0]);
  const [customClass, setCustomClass] = useState('');
  const [formError, setFormError] = useState('');

  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [completedAt, setCompletedAt] = useState<string>('');

  // 20 Exercises state (evaluated silently until the end)
  const [questions, setQuestions] = useState<ExerciseState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // Current answer inputs
  const [percentageInput, setPercentageInput] = useState('');
  const [numeratorInput, setNumeratorInput] = useState('');
  const [denominatorInput, setDenominatorInput] = useState('');
  const [decimalInput, setDecimalInput] = useState('');

  // Results filter
  const [reviewFilter, setReviewFilter] = useState<'all' | 'errors' | 'correct'>('all');

  const loadInputsForQuestion = (q: ExerciseState) => {
    setPercentageInput(
      q.givenFormat === 'percentage' ? q.triplet.percentage.toString().replace('.', ',') : ''
    );
    setNumeratorInput(q.givenFormat === 'fraction' ? q.triplet.numerator.toString() : '');
    setDenominatorInput(q.givenFormat === 'fraction' ? q.triplet.denominator.toString() : '');
    setDecimalInput(
      q.givenFormat === 'decimal' ? q.triplet.decimal.toString().replace('.', ',') : ''
    );
  };

  const handleStartAssessment = (e: FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const resolvedClass =
      selectedClassOption === 'Autre classe' ? customClass.trim() : selectedClassOption;

    if (!cleanFirst || !cleanLast || !resolvedClass) {
      setFormError('Merci de renseigner ton prénom, ton nom et ta classe pour démarrer.');
      return;
    }

    setFormError('');
    setStudent({
      firstName: cleanFirst,
      lastName: cleanLast.toUpperCase(),
      classLevel: resolvedClass,
    });

    const generated = generateCompetencyExercises();
    setQuestions(generated);
    setCurrentIndex(0);
    setScore(0);
    setShowQuitConfirm(false);
    setReviewFilter('all');
    loadInputsForQuestion(generated[0]);
    setPhase('assessment');
  };

  // Record answer silently and advance to next exercise (or finish)
  const handleSubmitAndNext = () => {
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

    const updated = [...questions];
    updated[currentIndex] = {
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

    const nextScore = allCorrect ? score + 1 : score;
    setQuestions(updated);
    setScore(nextScore);

    if (currentIndex < questions.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      loadInputsForQuestion(updated[nextIdx]);
    } else {
      const now = new Date();
      setCompletedAt(
        now.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
      setPhase('results');
    }
  };

  const calcSkillStats = () => {
    const pItems = questions.filter((q) => q.givenFormat !== 'percentage');
    const fItems = questions.filter((q) => q.givenFormat !== 'fraction');
    const dItems = questions.filter((q) => q.givenFormat !== 'decimal');

    return {
      percentage: {
        ok: pItems.filter((q) => q.isCorrectPercentage).length,
        total: pItems.length,
      },
      fraction: {
        ok: fItems.filter((q) => q.isCorrectFraction).length,
        total: fItems.length,
      },
      decimal: {
        ok: dItems.filter((q) => q.isCorrectDecimal).length,
        total: dItems.length,
      },
    };
  };

  // Direct PDF export with jsPDF
  const handleDownloadPDF = () => {
    if (!student) return;
    const total = questions.length;
    const mastery = getCompetencyMastery(score, total);
    const pct = Math.round((score / total) * 100);
    const note20 = ((score / total) * 20).toFixed(1).replace('.', ',');
    const stats = calcSkillStats();

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;
    let y = 16;

    // Header bar
    doc.setFillColor(79, 70, 229);
    doc.roundedRect(margin, y, contentWidth, 22, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text("BILAN D'ÉVALUATION DES COMPÉTENCES", margin + 5, y + 9);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Conversions mathématiques : Pourcentage · Fraction · Décimal', margin + 5, y + 16);

    y += 28;

    // Student info & score
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`${student.firstName} ${student.lastName}`, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`Classe : ${student.classLevel}`, margin, y + 5.5);
    doc.text(`Date : ${completedAt}`, margin, y + 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(67, 56, 202);
    doc.text(`Score : ${score} / ${total} (${pct}%)`, pageWidth - margin, y + 1, {
      align: 'right',
    });
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(`Note indicative : ${note20} / 20`, pageWidth - margin, y + 7, { align: 'right' });

    y += 17;

    // Mastery box
    doc.setDrawColor(mastery.pdfColor[0], mastery.pdfColor[1], mastery.pdfColor[2]);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margin, y, contentWidth, 21, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(mastery.pdfColor[0], mastery.pdfColor[1], mastery.pdfColor[2]);
    doc.text(`Compétence : ${mastery.label} (${mastery.badgeText})`, margin + 4, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    const summaryLines = doc.splitTextToSize(mastery.summary, contentWidth - 8);
    doc.text(summaryLines, margin + 4, y + 12.5);

    y += 26;

    // Skill summary line
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(3, 105, 161);
    doc.text(
      `Pourcentage : ${stats.percentage.ok}/${stats.percentage.total}`,
      margin,
      y
    );
    doc.setTextColor(4, 120, 87);
    doc.text(`Fraction : ${stats.fraction.ok}/${stats.fraction.total}`, margin + 62, y);
    doc.setTextColor(180, 83, 9);
    doc.text(`Décimal : ${stats.decimal.ok}/${stats.decimal.total}`, margin + 120, y);

    y += 6;

    // Table header for the 20 exercises
    const drawTableHeader = (startY: number) => {
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, startY, contentWidth, 7.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
      doc.text('N°', margin + 2, startY + 5);
      doc.text('Départ', margin + 12, startY + 5);
      doc.text('Réponse élève', margin + 36, startY + 5);
      doc.text('Corrigé attendu (% · Fract · Déc)', margin + 92, startY + 5);
      doc.text('Résultat', pageWidth - margin - 2, startY + 5, { align: 'right' });
      return startY + 8.5;
    };

    y = drawTableHeader(y);

    questions.forEach((q, idx) => {
      if (y > 272) {
        doc.addPage();
        y = 16;
        y = drawTableHeader(y);
      }

      const expectedFract = `${q.triplet.numerator}/${q.triplet.denominator}`;
      const expectedDec = q.triplet.decimal.toString().replace('.', ',');
      const expectedPct = `${q.triplet.percentage.toString().replace('.', ',')}%`;

      const givenStr =
        q.givenFormat === 'percentage'
          ? expectedPct
          : q.givenFormat === 'fraction'
          ? expectedFract
          : expectedDec;

      const studentParts: string[] = [];
      if (q.givenFormat !== 'percentage') {
        studentParts.push(`${q.userPercentage ? `${q.userPercentage}%` : 'vide'}`);
      }
      if (q.givenFormat !== 'fraction') {
        const fTxt =
          q.userNumerator || q.userDenominator
            ? `${q.userNumerator || '?'}/${q.userDenominator || '?'}`
            : 'vide';
        studentParts.push(fTxt);
      }
      if (q.givenFormat !== 'decimal') {
        studentParts.push(q.userDecimal || 'vide');
      }
      const studentStr = studentParts.join(' · ');
      const expectedAll = `${expectedPct} · ${expectedFract} · ${expectedDec}`;

      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4.2, contentWidth, 6.8, 'F');
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`${idx + 1}`, margin + 2, y);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(30, 41, 59);
      doc.text(givenStr, margin + 12, y);

      doc.setFont('helvetica', 'normal');
      doc.text(doc.splitTextToSize(studentStr, 52)[0] || '', margin + 36, y);

      doc.setTextColor(51, 65, 85);
      doc.text(expectedAll, margin + 92, y);

      doc.setFont('helvetica', 'bold');
      if (q.allCorrect) {
        doc.setTextColor(4, 120, 87);
        doc.text('Juste', pageWidth - margin - 2, y, { align: 'right' });
      } else {
        doc.setTextColor(190, 18, 60);
        doc.text('Erreur', pageWidth - margin - 2, y, { align: 'right' });
      }

      y += 6.8;
    });

    // Footer on last page
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Réalisé par F. AIGON - Enseignant Éco-Gestion pour les sections de Commerce & de Vente en formation professionnelle',
      pageWidth / 2,
      288,
      { align: 'center' }
    );

    doc.save(`Bilan_Competence_${student.lastName}_${student.firstName}.pdf`);
  };

  const currentQuestion = questions[currentIndex];

  return (
    <div className="w-full flex justify-center">
      <AnimatePresence mode="wait">
        {/* PHASE 1: Student Identification Form */}
        {phase === 'form' && (
          <motion.div
            key="comp-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-6 md:p-8 space-y-6"
          >
            <div className="space-y-2 border-b border-slate-100 pb-5">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                Évaluation de la compétence
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Maintenant que tu t’es bien imprégné des notions et que tu as compris les concepts de
                pourcentage, de fraction et de résultat, prépare-toi à réaliser cette évaluation de
                20 exercices. À la fin de cette évaluation, tu obtiendras un bilan de maîtrise de la
                compétence ainsi qu’un corrigé téléchargeable au format PDF.
              </p>
            </div>

            <form onSubmit={handleStartAssessment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-firstname"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Prénom de l'élève *
                  </label>
                  <input
                    id="student-firstname"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="ex : Lucas"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="student-lastname"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Nom de l'élève *
                  </label>
                  <input
                    id="student-lastname"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="ex : MARTIN"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="student-class" className="block text-xs font-bold text-slate-700">
                  Niveau / Classe *
                </label>
                <select
                  id="student-class"
                  value={selectedClassOption}
                  onChange={(e) => setSelectedClassOption(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              {selectedClassOption === 'Autre classe' && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="student-custom-class"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Précise ta classe *
                  </label>
                  <input
                    id="student-custom-class"
                    type="text"
                    value={customClass}
                    onChange={(e) => setCustomClass(e.target.value)}
                    placeholder="ex : 3ème Prépa-Métiers, CAP 2..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/15 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                id="btn-start-competency"
              >
                <span>Démarrer les 20 exercices</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}

        {/* PHASE 2: 20-Exercise Assessment (no immediate answers/score revealed) */}
        {phase === 'assessment' && currentQuestion && student && (
          <motion.div
            key={`comp-q-${currentIndex}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-5 md:p-8 space-y-5 relative"
          >
            <AnimatePresence>
              {showQuitConfirm && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 bg-white/95 rounded-3xl z-30 flex flex-col items-center justify-center p-6 text-center space-y-6"
                >
                  <div className="space-y-2 max-w-sm">
                    <h3 className="font-display font-extrabold text-xl text-slate-800">
                      Interrompre l'évaluation ?
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      Si tu quittes maintenant, ta progression sur les 20 exercices ne sera pas
                      enregistrée.
                    </p>
                  </div>
                  <div className="flex gap-4 w-full max-w-xs justify-center pt-2">
                    <button
                      onClick={() => setShowQuitConfirm(false)}
                      className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Continuer
                    </button>
                    <button
                      onClick={() => {
                        setShowQuitConfirm(false);
                        setPhase('form');
                      }}
                      className="flex-1 py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Quitter
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Student + Progress Top Info (NO running score shown during evaluation) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>
                    {student.firstName} {student.lastName}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-500 truncate max-w-[220px]">{student.classLevel}</span>
                </div>

                <button
                  onClick={() => setShowQuitConfirm(true)}
                  className="px-2.5 py-1 text-[11px] text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-500 rounded-md border border-rose-100 transition-all font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Home className="w-3 h-3" />
                  <span>Quitter</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span className="text-indigo-600">
                  {currentIndex < 10
                    ? 'Étape 1 · Fondamentaux (1–10)'
                    : 'Étape 2 · Approfondissement & Taux (11–20)'}
                </span>
                <span className="tabular-nums">
                  Exercice {currentIndex + 1} sur {questions.length}
                </span>
              </div>

              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 transition-all duration-300 rounded-full"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <ConceptLegend showRate />

            {/* Visual Helper */}
            <div className="p-5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-slate-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Proportion à convertir :
                  </h3>
                </div>
                {currentQuestion.triplet.label && (
                  <span className="text-xs font-semibold text-indigo-700">
                    {currentQuestion.triplet.label}
                  </span>
                )}
              </div>

              <div className="py-1 flex items-center justify-center">
                <ProportionVisual triplet={currentQuestion.triplet} />
              </div>

              {currentQuestion.triplet.commerceContext && (
                <div className="p-2.5 rounded-xl bg-violet-50/70 border border-violet-200/80 text-xs text-violet-950 text-center">
                  <strong className="text-violet-800">Contexte commerce :</strong>{' '}
                  {currentQuestion.triplet.commerceContext}
                </div>
              )}
            </div>

            {/* Triple Color-Coded Input Form */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-600 text-center uppercase tracking-wide">
                Complète les deux écritures manquantes :
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {/* Percent Block (SKY) */}
                <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200 flex flex-col items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[11px] text-sky-800 font-bold tracking-wider uppercase mb-3">
                    <Percent className="w-3.5 h-3.5 text-sky-600" />
                    <span>Pourcentage</span>
                  </div>

                  {currentQuestion.givenFormat === 'percentage' ? (
                    <div className="w-full px-4 py-3 rounded-xl bg-sky-100/80 border border-sky-200 text-center font-mono text-lg font-bold text-sky-800 select-none tabular-nums">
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
                          className="w-full px-4 py-3 rounded-xl border border-sky-200 bg-white text-center font-mono tabular-nums text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sky-600 font-mono text-base font-bold pointer-events-none">
                          %
                        </span>
                      </div>
                      {percentageInput.includes('.') && (
                        <div className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">
                          Utilise une virgule (,) !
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
                    <div className="flex flex-col items-center justify-center w-full max-w-[100px] bg-emerald-100/80 py-2 border border-emerald-200 rounded-xl select-none">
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
                        className="w-full px-2 py-2 rounded-xl border border-emerald-200 bg-white text-center font-mono tabular-nums text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <div className="h-0.5 bg-emerald-500 w-full my-2 rounded-full" />
                      <input
                        type="text"
                        placeholder="Dén."
                        value={denominatorInput}
                        onChange={(e) => setDenominatorInput(e.target.value)}
                        className="w-full px-2 py-2 rounded-xl border border-emerald-200 bg-white text-center font-mono tabular-nums text-base font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                    <div className="w-full px-4 py-3 rounded-xl bg-amber-100/80 border border-amber-200 text-center font-mono text-lg font-bold text-amber-900 select-none tabular-nums">
                      {currentQuestion.triplet.decimal.toString().replace('.', ',')}
                    </div>
                  ) : (
                    <div className="w-full">
                      <input
                        type="text"
                        placeholder="ex: 0,25"
                        value={decimalInput}
                        onChange={(e) => setDecimalInput(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-amber-200 bg-white text-center font-mono tabular-nums text-lg font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                      />
                      {decimalInput.includes('.') && (
                        <div className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">
                          Utilise une virgule (,) !
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Single Submit & Next Button (no immediate answer reveal) */}
            <div className="pt-1">
              <button
                onClick={handleSubmitAndNext}
                className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 active:scale-[0.99] transition-all cursor-pointer text-center flex items-center justify-center gap-2"
              >
                <span>
                  {currentIndex < questions.length - 1
                    ? `Exercice suivant (${currentIndex + 2}/${questions.length})`
                    : "Terminer l'évaluation et voir les résultats"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* PHASE 3: Competency Validation Report & Full Correction */}
        {phase === 'results' && student && (
          <motion.div
            key="comp-results"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-3xl bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-900/10 p-6 md:p-8 space-y-6"
          >
            {(() => {
              const total = questions.length;
              const mastery = getCompetencyMastery(score, total);
              const pct = Math.round((score / total) * 100);
              const note20 = ((score / total) * 20).toFixed(1).replace('.', ',');
              const stats = calcSkillStats();

              const filteredQuestions = questions
                .map((q, idx) => ({ q, idx }))
                .filter(({ q }) => {
                  if (reviewFilter === 'errors') return !q.allCorrect;
                  if (reviewFilter === 'correct') return q.allCorrect;
                  return true;
                });

              return (
                <>
                  {/* Student Header Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        Bilan de compétence · {total} exercices
                      </p>
                      <h2 className="font-display text-2xl font-bold text-slate-900 mt-0.5">
                        {student.firstName} {student.lastName}
                      </h2>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {student.classLevel} · Évalué le {completedAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200/80">
                      <div className="text-center">
                        <span className="block font-mono tabular-nums text-2xl font-extrabold text-indigo-700">
                          {score}/{total}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500">
                          Réussite ({pct}%)
                        </span>
                      </div>
                      <div className="h-8 w-px bg-slate-200" />
                      <div className="text-center">
                        <span className="block font-mono tabular-nums text-2xl font-extrabold text-slate-800">
                          {note20}/20
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500">
                          Note indicative
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mastery Verdict Box (4 exact levels) */}
                  <div className={`p-5 rounded-2xl border space-y-2 ${mastery.colorClass}`}>
                    <div className="flex items-center gap-2.5">
                      {mastery.status === 'tres_satisfaisante' ||
                      mastery.status === 'satisfaisante' ? (
                        <CheckCircle2 className="w-6 h-6 shrink-0" />
                      ) : mastery.status === 'fragile' ? (
                        <AlertTriangle className="w-6 h-6 shrink-0" />
                      ) : (
                        <XCircle className="w-6 h-6 shrink-0" />
                      )}
                      <div>
                        <span className="font-display font-bold text-lg block leading-tight">
                          Compétence : {mastery.label}
                        </span>
                        <span className="text-xs font-semibold opacity-90">
                          {mastery.badgeText}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs md:text-sm leading-relaxed pt-1">{mastery.summary}</p>
                  </div>

                  {/* Color-coded Skill Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1">
                      <span className="text-xs font-bold text-sky-800 flex items-center gap-1.5">
                        <Percent className="w-3.5 h-3.5 text-sky-600" />
                        <span>Trouver le Pourcentage</span>
                      </span>
                      <div className="font-mono tabular-nums text-xl font-bold text-sky-900">
                        {stats.percentage.ok} / {stats.percentage.total}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                      <span className="text-xs font-bold text-emerald-800">
                        Trouver la Fraction
                      </span>
                      <div className="font-mono tabular-nums text-xl font-bold text-emerald-900">
                        {stats.fraction.ok} / {stats.fraction.total}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                      <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Binary className="w-3.5 h-3.5 text-amber-700" />
                        <span>Trouver le Décimal</span>
                      </span>
                      <div className="font-mono tabular-nums text-xl font-bold text-amber-950">
                        {stats.decimal.ok} / {stats.decimal.total}
                      </div>
                    </div>
                  </div>

                  {/* Full Corrigé (for ALL answers, right or wrong) */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Corrigé complet des {total} exercices :
                      </h3>
                      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                        <button
                          onClick={() => setReviewFilter('all')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            reviewFilter === 'all'
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600'
                          }`}
                        >
                          Tout ({total})
                        </button>
                        <button
                          onClick={() => setReviewFilter('errors')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            reviewFilter === 'errors'
                              ? 'bg-white text-rose-700 shadow-xs'
                              : 'text-slate-600'
                          }`}
                        >
                          Erreurs ({total - score})
                        </button>
                        <button
                          onClick={() => setReviewFilter('correct')}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            reviewFilter === 'correct'
                              ? 'bg-white text-emerald-700 shadow-xs'
                              : 'text-slate-600'
                          }`}
                        >
                          Réussites ({score})
                        </button>
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto space-y-2.5 border border-slate-100 p-3 rounded-2xl bg-slate-50/50">
                      {filteredQuestions.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-6">
                          Aucun exercice dans cette catégorie.
                        </p>
                      ) : (
                        filteredQuestions.map(({ q, idx }) => {
                          const expectedFract = `${q.triplet.numerator}/${q.triplet.denominator}`;
                          const expectedDec = q.triplet.decimal.toString().replace('.', ',');
                          const expectedPct = `${q.triplet.percentage.toString().replace('.', ',')}%`;
                          return (
                            <div
                              key={q.id}
                              className={`p-3.5 bg-white border rounded-xl space-y-2 ${
                                q.allCorrect ? 'border-emerald-200/80' : 'border-rose-200/80'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="font-bold text-slate-600 tabular-nums">
                                    Exercice {idx + 1}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={`font-bold ${
                                      q.allCorrect ? 'text-emerald-700' : 'text-rose-700'
                                    }`}
                                  >
                                    {q.allCorrect ? 'Juste' : 'Erreur'}
                                  </span>
                                  {q.triplet.label && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-slate-500">{q.triplet.label}</span>
                                    </>
                                  )}
                                </div>
                                {q.allCorrect ? (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                                )}
                              </div>

                              <div className="text-xs text-slate-700 space-y-1">
                                <p>
                                  <span className="font-semibold text-slate-500">Départ : </span>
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
                                  </strong>
                                </p>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <span className="font-semibold text-slate-500">
                                    Tes réponses :
                                  </span>
                                  {q.givenFormat !== 'percentage' && (
                                    <span className="font-mono">
                                      <span className="text-sky-700 font-semibold">
                                        {q.userPercentage ? `${q.userPercentage}%` : 'vide'}
                                      </span>{' '}
                                      ({q.isCorrectPercentage ? 'juste' : 'faux'})
                                    </span>
                                  )}
                                  {q.givenFormat !== 'fraction' && (
                                    <span className="font-mono">
                                      <span className="text-emerald-700 font-semibold">
                                        {q.userNumerator || q.userDenominator
                                          ? `${q.userNumerator || '?'}/${q.userDenominator || '?'}`
                                          : 'vide'}
                                      </span>{' '}
                                      ({q.isCorrectFraction ? 'juste' : 'faux'})
                                    </span>
                                  )}
                                  {q.givenFormat !== 'decimal' && (
                                    <span className="font-mono">
                                      <span className="text-amber-800 font-semibold">
                                        {q.userDecimal || 'vide'}
                                      </span>{' '}
                                      ({q.isCorrectDecimal ? 'juste' : 'faux'})
                                    </span>
                                  )}
                                </div>

                                <p>
                                  <span className="font-semibold text-slate-500">
                                    Corrigé attendu :{' '}
                                  </span>
                                  <span className="font-mono font-semibold text-sky-700">
                                    {expectedPct}
                                  </span>{' '}
                                  ·{' '}
                                  <span className="font-mono font-semibold text-emerald-700">
                                    {expectedFract}
                                  </span>{' '}
                                  ·{' '}
                                  <span className="font-mono font-semibold text-amber-800">
                                    {expectedDec}
                                  </span>
                                </p>
                              </div>

                              {q.triplet.explanation && (
                                <p className="text-[11px] text-slate-500 italic flex items-start gap-1.5 pt-1 border-t border-slate-100">
                                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                  <span>{q.triplet.explanation}</span>
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* PDF Download Only (+ restart button) */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      onClick={handleDownloadPDF}
                      className="flex-1 py-3.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md shadow-indigo-600/15"
                    >
                      <Download className="w-4 h-4" />
                      <span>Télécharger le bilan en PDF</span>
                    </button>
                    <button
                      onClick={() => setPhase('form')}
                      className="py-3.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Nouvelle évaluation</span>
                    </button>
                  </div>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
