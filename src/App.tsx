/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Award, BookOpen, BrainCircuit, Dumbbell } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AppSection } from './types';
import { CourseSection } from './components/CourseSection';
import { ExercisesSection } from './components/ExercisesSection';
import { CompetencySection } from './components/CompetencySection';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('cours');

  return (
    <div
      className="min-h-screen text-slate-800 flex flex-col justify-between selection:bg-indigo-100 font-sans"
      style={{ backgroundColor: '#6687e9' }}
    >
      {/* Top Navigation Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20 px-4 md:px-6 py-3 shadow-xs print:hidden">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => setActiveSection('cours')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-xs">
              <BrainCircuit className="w-5 h-5" id="logo-icon" />
            </div>
            <span className="font-display font-extrabold text-lg text-slate-900 tracking-tight">
              Défi Conversions
            </span>
          </button>

          {/* Zone 2: Navigation links */}
          <nav
            className="flex items-center gap-1 sm:gap-2 md:gap-6 text-xs sm:text-sm font-semibold"
            aria-label="Navigation principale"
          >
            <button
              onClick={() => setActiveSection('cours')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'cours'
                  ? 'text-indigo-700 bg-indigo-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-cours"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Cours & Théorie</span>
            </button>

            <button
              onClick={() => setActiveSection('exercices')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'exercices'
                  ? 'text-indigo-700 bg-indigo-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-exercices"
            >
              <Dumbbell className="w-4 h-4 shrink-0" />
              <span>Exercices</span>
            </button>

            <button
              onClick={() => setActiveSection('competence')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === 'competence'
                  ? 'text-indigo-700 bg-indigo-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-competence"
            >
              <Award className="w-4 h-4 shrink-0" />
              <span>Évaluation</span>
            </button>
          </nav>

          {/* Zone 3: Primary CTA */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              onClick={() =>
                setActiveSection(activeSection === 'competence' ? 'exercices' : 'competence')
              }
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeSection === 'competence'
                ? "Aller à l'entraînement"
                : 'Valider la compétence'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl w-full mx-auto p-4 md:p-6 flex-grow flex items-center justify-center">
        <AnimatePresence mode="wait">
          {activeSection === 'cours' && (
            <motion.div
              key="section-cours"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <CourseSection onNavigate={setActiveSection} />
            </motion.div>
          )}

          {activeSection === 'exercices' && (
            <motion.div
              key="section-exercices"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <ExercisesSection />
            </motion.div>
          )}

          {activeSection === 'competence' && (
            <motion.div
              key="section-competence"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              <CompetencySection />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-4 px-4 text-center text-xs text-slate-500 font-medium font-display tracking-wide select-none print:hidden">
        Réalisé par F. AIGON - Enseignant Éco-Gestion pour les sections de Commerce & de Vente en
        formation professionnelle
      </footer>
    </div>
  );
}
