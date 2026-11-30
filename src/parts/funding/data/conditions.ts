// Source data: Mirin, A. A. (2021), "Gender Disparity in the Funding of Diseases by the U.S.
// National Institutes of Health", Journal of Women's Health 30(7), Tables 1-5.
// 74 conditions. Funding is 2019 USD (millions); burden is 2015 DALYs (millions).
// Copied from the Part 3 prototype's conditions.csv (single source of truth for Part 3).

export type Category =
  | "female-dominant"
  | "female-semidominant"
  | "male-dominant"
  | "male-semidominant"
  | "gender-neutral";

export type Condition = {
  condition: string;
  category: Category;
  funding2019MillionUSD: number;
  burden2015MillionDALYs: number;
  ratio2019: number;
};

export const CONDITIONS: Condition[] = [
  { condition: "ME/CFS", category: "female-dominant", funding2019MillionUSD: 15, burden2015MillionDALYs: 0.7244, ratio2019: 0.0610 },
  { condition: "Migraine", category: "female-dominant", funding2019MillionUSD: 28, burden2015MillionDALYs: 1.4986, ratio2019: 0.0777 },
  { condition: "Headaches", category: "female-dominant", funding2019MillionUSD: 40, burden2015MillionDALYs: 2.0544, ratio2019: 0.0941 },
  { condition: "Anorexia", category: "female-dominant", funding2019MillionUSD: 11, burden2015MillionDALYs: 0.0606, ratio2019: 0.1643 },
  { condition: "Endometriosis", category: "female-dominant", funding2019MillionUSD: 13, burden2015MillionDALYs: 0.0675, ratio2019: 0.1836 },
  { condition: "Digestive diseases—(gallbladder)", category: "female-dominant", funding2019MillionUSD: 16, burden2015MillionDALYs: 0.0824, ratio2019: 0.2034 },
  { condition: "Fibroid tumors (uterine)", category: "female-dominant", funding2019MillionUSD: 17, burden2015MillionDALYs: 0.0830, ratio2019: 0.2154 },
  { condition: "Uterine cancer", category: "female-dominant", funding2019MillionUSD: 36, burden2015MillionDALYs: 0.1733, ratio2019: 0.3099 },
  { condition: "Eating disorders", category: "female-dominant", funding2019MillionUSD: 44, burden2015MillionDALYs: 0.1804, ratio2019: 0.3708 },
  { condition: "Rheumatoid arthritis", category: "female-dominant", funding2019MillionUSD: 94, burden2015MillionDALYs: 0.6460, ratio2019: 0.4058 },
  { condition: "Anxiety disorders", category: "female-dominant", funding2019MillionUSD: 233, burden2015MillionDALYs: 1.7093, ratio2019: 0.6037 },
  { condition: "Multiple sclerosis", category: "female-dominant", funding2019MillionUSD: 111, burden2015MillionDALYs: 0.2842, ratio2019: 0.7372 },
  { condition: "Inflammatory bowel disease", category: "female-dominant", funding2019MillionUSD: 163, burden2015MillionDALYs: 0.4754, ratio2019: 0.8264 },
  { condition: "Cervical cancer", category: "female-dominant", funding2019MillionUSD: 106, burden2015MillionDALYs: 0.1802, ratio2019: 0.8940 },
  { condition: "Ovarian cancer", category: "female-dominant", funding2019MillionUSD: 168, burden2015MillionDALYs: 0.3348, ratio2019: 1.0237 },
  { condition: "Depression", category: "female-dominant", funding2019MillionUSD: 578, burden2015MillionDALYs: 3.0889, ratio2019: 1.0979 },
  { condition: "Perinatal-birth—preterm (LBW)", category: "female-dominant", funding2019MillionUSD: 374, burden2015MillionDALYs: 0.7453, ratio2019: 1.4978 },
  { condition: "Breast Cancer", category: "female-dominant", funding2019MillionUSD: 709, burden2015MillionDALYs: 1.2983, ratio2019: 2.1222 },
  { condition: "Perinatal period—Conditions Originating in Perinatal period", category: "female-dominant", funding2019MillionUSD: 784, burden2015MillionDALYs: 1.2792, ratio2019: 2.3649 },
  { condition: "Macular degeneration", category: "female-dominant", funding2019MillionUSD: 124, burden2015MillionDALYs: 0.0267, ratio2019: 2.8491 },
  { condition: "Mental illness", category: "female-dominant", funding2019MillionUSD: 3296, burden2015MillionDALYs: 7.7424, ratio2019: 3.8662 },
  { condition: "Alzheimer's disease", category: "female-dominant", funding2019MillionUSD: 2240, burden2015MillionDALYs: 2.7403, ratio2019: 4.5309 },
  { condition: "Sexually transmitted diseases/herpes", category: "female-dominant", funding2019MillionUSD: 354, burden2015MillionDALYs: 0.0577, ratio2019: 5.4268 },
  { condition: "Liver cancer", category: "male-dominant", funding2019MillionUSD: 127, burden2015MillionDALYs: 0.4981, ratio2019: 0.6284 },
  { condition: "Prostate cancer", category: "male-dominant", funding2019MillionUSD: 263, burden2015MillionDALYs: 0.6909, ratio2019: 1.0960 },
  { condition: "ADD", category: "male-dominant", funding2019MillionUSD: 64, burden2015MillionDALYs: 0.0313, ratio2019: 1.3532 },
  { condition: "Parkinson's disease", category: "male-dominant", funding2019MillionUSD: 224, burden2015MillionDALYs: 0.3079, ratio2019: 1.4264 },
  { condition: "Hepatitis-B", category: "male-dominant", funding2019MillionUSD: 67, burden2015MillionDALYs: 0.0286, ratio2019: 1.4852 },
  { condition: "Autism", category: "male-dominant", funding2019MillionUSD: 290, burden2015MillionDALYs: 0.2754, ratio2019: 1.9579 },
  { condition: "Alcoholism", category: "male-dominant", funding2019MillionUSD: 556, burden2015MillionDALYs: 0.7054, ratio2019: 2.2918 },
  { condition: "Drug abuse (NIDA only)", category: "male-dominant", funding2019MillionUSD: 1621, burden2015MillionDALYs: 2.7643, ratio2019: 3.2639 },
  { condition: "Substance abuse", category: "male-dominant", funding2019MillionUSD: 2460, burden2015MillionDALYs: 3.4697, ratio2019: 4.3964 },
  { condition: "Hepatitis", category: "male-dominant", funding2019MillionUSD: 378, burden2015MillionDALYs: 0.0413, ratio2019: 6.9055 },
  { condition: "Tuberculosis", category: "male-dominant", funding2019MillionUSD: 488, burden2015MillionDALYs: 0.0198, ratio2019: 13.1138 },
  { condition: "HIV/AIDS", category: "male-dominant", funding2019MillionUSD: 3037, burden2015MillionDALYs: 0.3608, ratio2019: 17.7953 },
  { condition: "Arthritis", category: "female-semidominant", funding2019MillionUSD: 268, burden2015MillionDALYs: 1.3058, ratio2019: 0.7998 },
  { condition: "Asthma", category: "female-semidominant", funding2019MillionUSD: 313, burden2015MillionDALYs: 0.7923, ratio2019: 1.2140 },
  { condition: "Kidney disease", category: "female-semidominant", funding2019MillionUSD: 649, burden2015MillionDALYs: 1.6624, ratio2019: 1.7063 },
  { condition: "Hodgkin's disease", category: "male-semidominant", funding2019MillionUSD: 12, burden2015MillionDALYs: 0.0403, ratio2019: 0.2220 },
  { condition: "Down syndrome", category: "male-semidominant", funding2019MillionUSD: 86, burden2015MillionDALYs: 0.0786, ratio2019: 1.1208 },
  { condition: "Brain cancer", category: "male-semidominant", funding2019MillionUSD: 359, burden2015MillionDALYs: 0.4420, ratio2019: 1.8911 },
  { condition: "Hepatitis C", category: "male-semidominant", funding2019MillionUSD: 150, burden2015MillionDALYs: 0.0015, ratio2019: 15.7733 },
  { condition: "Psoriasis", category: "gender-neutral", funding2019MillionUSD: 16, burden2015MillionDALYs: 0.4369, ratio2019: 0.0848 },
  { condition: "Digestive diseases—(peptic ulcer)", category: "gender-neutral", funding2019MillionUSD: 8, burden2015MillionDALYs: 0.1039, ratio2019: 0.0901 },
  { condition: "Sudden infant death syndrome", category: "gender-neutral", funding2019MillionUSD: 11, burden2015MillionDALYs: 0.1467, ratio2019: 0.1033 },
  { condition: "Hepatitis-A", category: "gender-neutral", funding2019MillionUSD: 3, burden2015MillionDALYs: 0.0109, ratio2019: 0.1104 },
  { condition: "Otitis media", category: "gender-neutral", funding2019MillionUSD: 13, burden2015MillionDALYs: 0.0788, ratio2019: 0.1692 },
  { condition: "Chronic obstructive pulmonary disease", category: "gender-neutral", funding2019MillionUSD: 112, burden2015MillionDALYs: 3.0311, ratio2019: 0.2149 },
  { condition: "Suicide", category: "gender-neutral", funding2019MillionUSD: 117, burden2015MillionDALYs: 1.8344, ratio2019: 0.2921 },
  { condition: "Pneumonia", category: "gender-neutral", funding2019MillionUSD: 146, burden2015MillionDALYs: 1.2474, ratio2019: 0.4463 },
  { condition: "Methamphetamine", category: "gender-neutral", funding2019MillionUSD: 47, burden2015MillionDALYs: 0.1392, ratio2019: 0.4539 },
  { condition: "Violence research", category: "gender-neutral", funding2019MillionUSD: 141, burden2015MillionDALYs: 1.0242, ratio2019: 0.4779 },
  { condition: "Heart disease—coronary heart disease", category: "gender-neutral", funding2019MillionUSD: 421, burden2015MillionDALYs: 7.7854, ratio2019: 0.4924 },
  { condition: "Prescription drug abuse", category: "gender-neutral", funding2019MillionUSD: 223, burden2015MillionDALYs: 1.8522, ratio2019: 0.5540 },
  { condition: "Lung cancer", category: "gender-neutral", funding2019MillionUSD: 419, burden2015MillionDALYs: 3.5315, ratio2019: 0.7419 },
  { condition: "Stroke", category: "gender-neutral", funding2019MillionUSD: 350, burden2015MillionDALYs: 2.2418, ratio2019: 0.7866 },
  { condition: "Colorectal cancer", category: "gender-neutral", funding2019MillionUSD: 294, burden2015MillionDALYs: 1.4603, ratio2019: 0.8273 },
  { condition: "Pancreatic cancer", category: "gender-neutral", funding2019MillionUSD: 219, burden2015MillionDALYs: 0.7975, ratio2019: 0.8464 },
  { condition: "Schizophrenia", category: "gender-neutral", funding2019MillionUSD: 263, burden2015MillionDALYs: 1.0394, ratio2019: 0.8846 },
  { condition: "Chronic liver disease and cirrhosis", category: "gender-neutral", funding2019MillionUSD: 351, burden2015MillionDALYs: 1.4976, ratio2019: 0.9747 },
  { condition: "Injury (total) Accidents/adverse effects", category: "gender-neutral", funding2019MillionUSD: 897, burden2015MillionDALYs: 8.3031, ratio2019: 1.0143 },
  { condition: "Hypertension", category: "gender-neutral", funding2019MillionUSD: 266, burden2015MillionDALYs: 0.6995, ratio2019: 1.1013 },
  { condition: "Lymphoma", category: "gender-neutral", funding2019MillionUSD: 248, burden2015MillionDALYs: 0.5891, ratio2019: 1.1236 },
  { condition: "Epilepsy", category: "gender-neutral", funding2019MillionUSD: 188, burden2015MillionDALYs: 0.2595, ratio2019: 1.3094 },
  { condition: "Heart disease", category: "gender-neutral", funding2019MillionUSD: 1443, burden2015MillionDALYs: 11.3879, ratio2019: 1.3825 },
  { condition: "Sickle cell disease", category: "gender-neutral", funding2019MillionUSD: 139, burden2015MillionDALYs: 0.0935, ratio2019: 1.6540 },
  { condition: "Diabetes", category: "gender-neutral", funding2019MillionUSD: 1099, burden2015MillionDALYs: 3.9393, ratio2019: 1.8376 },
  { condition: "Dental/oral and craniofacial disease", category: "gender-neutral", funding2019MillionUSD: 613, burden2015MillionDALYs: 1.0024, ratio2019: 2.1014 },
  { condition: "Lung", category: "gender-neutral", funding2019MillionUSD: 1946, burden2015MillionDALYs: 9.0354, ratio2019: 2.1050 },
  { condition: "Urologic diseases", category: "gender-neutral", funding2019MillionUSD: 546, burden2015MillionDALYs: 0.4913, ratio2019: 2.7209 },
  { condition: "Cancer", category: "gender-neutral", funding2019MillionUSD: 6520, burden2015MillionDALYs: 13.5445, ratio2019: 5.7034 },
  { condition: "Nutrition", category: "gender-neutral", funding2019MillionUSD: 1931, burden2015MillionDALYs: 1.2219, ratio2019: 5.9665 },
  { condition: "Digestive diseases", category: "gender-neutral", funding2019MillionUSD: 2173, burden2015MillionDALYs: 1.4896, ratio2019: 6.0517 },
  { condition: "Infertility", category: "gender-neutral", funding2019MillionUSD: 151, burden2015MillionDALYs: 0.0053, ratio2019: 8.1295 },
];
