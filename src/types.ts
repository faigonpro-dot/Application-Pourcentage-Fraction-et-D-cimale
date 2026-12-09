/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AppSection = 'cours' | 'exercices' | 'competence';

export type Difficulty = 'facile' | 'difficile';

export interface ExerciseTriplet {
  percentage: number;      // e.g. 25
  numerator: number;       // e.g. 1
  denominator: number;     // e.g. 4
  decimal: number;         // e.g. 0.25
  label?: string;          // custom visual label if needed
  explanation?: string;    // pedagogical tip
  commerceContext?: string; // optional commerce/sales context
}

export type GivenFormat = 'percentage' | 'fraction' | 'decimal';

export interface ExerciseState {
  id: number;
  triplet: ExerciseTriplet;
  givenFormat: GivenFormat;
  
  // User submissions as pure strings
  userPercentage: string;
  userNumerator: string;
  userDenominator: string;
  userDecimal: string;
  
  isValidated: boolean;
  isCorrectPercentage?: boolean;
  isCorrectFraction?: boolean;
  isCorrectDecimal?: boolean;
  allCorrect?: boolean;
}

export interface StudentProfile {
  firstName: string;
  lastName: string;
  classLevel: string;
}

export type CompetencyStatus =
  | 'tres_satisfaisante'
  | 'satisfaisante'
  | 'fragile'
  | 'insuffisante';
