/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExerciseTriplet } from './types';

export const TRIPLETS_FACILE: ExerciseTriplet[] = [
  {
    percentage: 50,
    numerator: 1,
    denominator: 2,
    decimal: 0.5,
    label: "La moitié",
    explanation: "La moitié de quelque chose correspond à diviser en 2 parties égales. En pourcentage, c'est la moitié de 100%, soit 50%.",
    commerceContext: "Soldes à -50% : le prix est divisé par 2."
  },
  {
    percentage: 25,
    numerator: 1,
    denominator: 4,
    decimal: 0.25,
    label: "Le quart",
    explanation: "Le quart s'obtient en divisant par 4. C'est la moitié de la moitié (la moitié de 50%, soit 25%).",
    commerceContext: "Remise d'un quart du prix, ou 25% d'acompte à la commande."
  },
  {
    percentage: 75,
    numerator: 3,
    denominator: 4,
    decimal: 0.75,
    label: "Les trois quarts",
    explanation: "Trois quarts représentent trois fois un quart (3 x 25% = 75%). En décimal, c'est 0,75.",
    commerceContext: "75% de l'objectif mensuel atteint représente les 3/4 des ventes prévues."
  },
  {
    percentage: 10,
    numerator: 1,
    denominator: 10,
    decimal: 0.1,
    label: "Un dixième",
    explanation: "Un dixième s'obtient en divisant par 10. En pourcentage, c'est 10% (10 pour 100).",
    commerceContext: "Remise fidélité de 10% : on retire un dixième du montant."
  },
  {
    percentage: 20,
    numerator: 1,
    denominator: 5,
    decimal: 0.2,
    label: "Un cinquième",
    explanation: "Un cinquième équivaut à 20% car 5 x 20 = 100. En décimal, 1 divisé par 5 donne 0,2.",
    commerceContext: "Taux normal de TVA en France : 20% du prix HT (soit 1/5 en plus)."
  },
  {
    percentage: 30,
    numerator: 3,
    denominator: 10,
    decimal: 0.3,
    label: "Trois dixièmes",
    explanation: "Trois dixièmes représentent trois dixièmes de la totalité, soit 30% ou 0,3.",
    commerceContext: "Démarque de -30% en première semaine de soldes."
  },
  {
    percentage: 40,
    numerator: 2,
    denominator: 5,
    decimal: 0.4,
    label: "Deux cinquièmes",
    explanation: "Deux cinquièmes représentent le double d'un cinquième (2 x 20% = 40%). C'est égal à 0,4.",
    commerceContext: "40% de marge commerciale sur un article de maroquinerie."
  },
  {
    percentage: 60,
    numerator: 3,
    denominator: 5,
    decimal: 0.6,
    label: "Trois cinquièmes",
    explanation: "Trois cinquièmes représentent trois fois 20%, soit 60%. En décimal, c'est 0,6.",
    commerceContext: "Après -40% de remise, le client paie encore 60% du prix initial (× 0,6)."
  },
  {
    percentage: 70,
    numerator: 7,
    denominator: 10,
    decimal: 0.7,
    label: "Sept dixièmes",
    explanation: "Sept dixièmes équivalent à 70% (70 pour 100), soit 0,7 en écriture décimale.",
    commerceContext: "70% des clients entrent en boutique le samedi."
  },
  {
    percentage: 80,
    numerator: 4,
    denominator: 5,
    decimal: 0.8,
    label: "Quatre cinquièmes",
    explanation: "Quatre cinquièmes représentent quatre fois 20%, soit 80% ou 0,8.",
    commerceContext: "Après une remise de 20%, il reste 80% à payer (× 0,8)."
  },
  {
    percentage: 90,
    numerator: 9,
    denominator: 10,
    decimal: 0.9,
    label: "Neuf dixièmes",
    explanation: "Neuf dixièmes équivalent à 90%. Presque la totalité du tout (90 pour 100).",
    commerceContext: "Avec 10% de réduction, le prix à payer représente 90% du prix affiché (× 0,9)."
  },
  {
    percentage: 5,
    numerator: 1,
    denominator: 20,
    decimal: 0.05,
    label: "Un vingtième",
    explanation: "Un vingtième correspond à diviser par 20. En pourcentage, 100 divisé par 20 donne 5%.",
    commerceContext: "Escompte de 5% pour paiement comptant ou commission vendeur de 5%."
  },
  {
    percentage: 15,
    numerator: 3,
    denominator: 20,
    decimal: 0.15,
    label: "Trois vingtièmes",
    explanation: "Trois fois un vingtième (3 x 5% = 15%). En écriture décimale, c'est 0,15.",
    commerceContext: "Remise commerciale de 15% pour un achat en gros."
  },
  {
    percentage: 100,
    numerator: 1,
    denominator: 1,
    decimal: 1.0,
    label: "La totalité",
    explanation: "Un entier complet représente 100%. En fraction, on l'écrit 1/1 ou n'importe quelle fraction où le numérateur égale le dénominateur.",
    commerceContext: "100% du stock vendu signifie que tout le lot a été écoulé."
  }
];

export const TRIPLETS_DIFFICILE: ExerciseTriplet[] = [
  {
    percentage: 12.5,
    numerator: 1,
    denominator: 8,
    decimal: 0.125,
    label: "Un huitième",
    explanation: "Un huitième est la moitié d'un quart (la moitié de 25% = 12,5%). En décimal, c'est 0,125.",
    commerceContext: "Partage d'un lot de 8 cartons : chaque carton vaut 12,5% du lot."
  },
  {
    percentage: 37.5,
    numerator: 3,
    denominator: 8,
    decimal: 0.375,
    label: "Trois huitièmes",
    explanation: "Trois huitièmes correspondent à trois fois 12,5%, ce qui donne 37,5% ou 0,375."
  },
  {
    percentage: 62.5,
    numerator: 5,
    denominator: 8,
    decimal: 0.625,
    label: "Cinq huitièmes",
    explanation: "Cinq huitièmes équivalent à 5 x 12,5% = 62,5%. En écriture décimale, c'est 0,625."
  },
  {
    percentage: 87.5,
    numerator: 7,
    denominator: 8,
    decimal: 0.875,
    label: "Sept huitièmes",
    explanation: "Sept huitièmes représentent 7 x 12,5% = 87,5%, soit presque un tout complet à un huitième près."
  },
  {
    percentage: 33.3,
    numerator: 1,
    denominator: 3,
    decimal: 0.333,
    label: "Un tiers",
    explanation: "Un tiers est obtenu en divisant par 3. La division 1 / 3 de façon exacte ne s'arrête jamais (0,333...), soit environ 33,3%.",
    commerceContext: "Offre « 2 achetés = le 3e offert » correspond à environ 33,3% de remise sur le lot."
  },
  {
    percentage: 66.7,
    numerator: 2,
    denominator: 3,
    decimal: 0.667,
    label: "Deux tiers",
    explanation: "Deux tiers correspondent à deux fois un tiers, soit environ 66,7% ou 0,667 (arrondi pédagogique de 0,666...)."
  },
  {
    percentage: 16.7,
    numerator: 1,
    denominator: 6,
    decimal: 0.167,
    label: "Un sixième",
    explanation: "Un sixième est la moitié d'un tiers (la moitié de 33,3%). 1 divisé par 6 donne environ 0,167."
  },
  {
    percentage: 8,
    numerator: 2,
    denominator: 25,
    decimal: 0.08,
    label: "Huit centièmes",
    explanation: "8% correspond à 8/100, qui se simplifie par 4 pour donner la fraction irréductible de 2/25."
  },
  {
    percentage: 16,
    numerator: 4,
    denominator: 25,
    decimal: 0.16,
    label: "Seize centièmes",
    explanation: "16% correspond à 16/100, se simplifiant par 4 pour donner 4/25. En décimal, c'est 0,16."
  },
  {
    percentage: 35,
    numerator: 7,
    denominator: 20,
    decimal: 0.35,
    label: "Trente-cinq centièmes",
    explanation: "35% correspond à 35/100, qui se simplifie par 5 pour donner 7/20, équivalent au décimal 0,35.",
    commerceContext: "Taux de marque de 35% sur le prix de vente HT."
  },
  {
    percentage: 45,
    numerator: 9,
    denominator: 20,
    decimal: 0.45,
    label: "Quarante-cinq centièmes",
    explanation: "45% correspond à 45/100, qui se simplifie en divisant par 5 pour donner 9/20."
  },
  {
    percentage: 55,
    numerator: 11,
    denominator: 20,
    decimal: 0.55,
    label: "Cinquante-cinq centièmes",
    explanation: "55% correspond à 55/100, qui se simplifie par 5 pour donner 11/20, soit 0,55."
  },
  {
    percentage: 65,
    numerator: 13,
    denominator: 20,
    decimal: 0.65,
    label: "Soixante-cinq centièmes",
    explanation: "65% correspond à 65/100, qui se simplifie par 5 pour donner 13/20, soit 0,65."
  },
  {
    percentage: 85,
    numerator: 17,
    denominator: 20,
    decimal: 0.85,
    label: "Quatre-vingt-cinq centièmes",
    explanation: "85% correspond à 85/100, qui se simplifie par 5 pour donner 17/20, soit 0,85."
  },
  {
    percentage: 2,
    numerator: 1,
    denominator: 50,
    decimal: 0.02,
    label: "Deux centièmes",
    explanation: "2% = 2/100, qui se simplifie par 2 pour donner 1/50, soit 0,02 en écriture décimale.",
    commerceContext: "Escompte bancaire ou frais de paiement par carte de 2%."
  },
  {
    percentage: 4,
    numerator: 1,
    denominator: 25,
    decimal: 0.04,
    label: "Quatre centièmes",
    explanation: "4% = 4/100 = 1/25, soit 0,04 en décimal."
  },
  {
    percentage: 12,
    numerator: 3,
    denominator: 25,
    decimal: 0.12,
    label: "Douze centièmes",
    explanation: "12% = 12/100, qui se simplifie par 4 pour donner 3/25, soit 0,12."
  },
  {
    percentage: 120,
    numerator: 6,
    denominator: 5,
    decimal: 1.2,
    label: "Un tout et un cinquième",
    explanation: "Un pourcentage au-delà de 100% indique une valeur supérieure à 1. 120% = 120/100 = 6/5 = 1,2.",
    commerceContext: "Coefficient multiplicateur de TVA à 20% : multiplier par 1,20 (soit 120% du prix HT)."
  },
  {
    percentage: 150,
    numerator: 3,
    denominator: 2,
    decimal: 1.5,
    label: "Un tout et demi",
    explanation: "150% représente une fois et demie la valeur de base. Sa fraction simplifiée est 3/2, soit 1,5 en décimal.",
    commerceContext: "Hausse des ventes de +50% : on atteint 150% du chiffre initial (× 1,5)."
  },
  {
    percentage: 200,
    numerator: 2,
    denominator: 1,
    decimal: 2.0,
    label: "Le double",
    explanation: "200% correspond à deux fois la valeur de départ (200/100 = 2/1 = 2).",
    commerceContext: "Multiplier le prix d'achat par 2 (coefficient 2,00) revient à appliquer 200%."
  }
];
