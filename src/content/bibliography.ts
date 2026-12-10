export interface Reference {
  id: string;
  authors: string;
  title: string;
  source: string;
  year: number;
  area: string;
  url?: string;
}

/**
 * Bibliografía de referencia. Los contenidos de DentalVerse 3D son resúmenes educativos
 * redactados a partir de estas fuentes; no sustituyen su lectura.
 */
export const BIBLIOGRAPHY: Reference[] = [
  { id: 'wheeler', authors: 'Nelson SJ', title: "Wheeler's Dental Anatomy, Physiology and Occlusion", source: '11.ª ed. Elsevier', year: 2020, area: 'Anatomía dental' },
  { id: 'tencate', authors: 'Nanci A', title: "Ten Cate's Oral Histology: Development, Structure, and Function", source: '9.ª ed. Elsevier', year: 2018, area: 'Histología y embriología' },
  { id: 'netter', authors: 'Norton NS', title: "Netter's Head and Neck Anatomy for Dentistry", source: '3.ª ed. Elsevier', year: 2017, area: 'Anatomía de cabeza y cuello' },
  { id: 'iso3950', authors: 'International Organization for Standardization', title: 'ISO 3950: Dentistry — Designation system for teeth and areas of the oral cavity', source: 'ISO', year: 2016, area: 'Nomenclatura', url: 'https://www.iso.org/standard/68292.html' },
  { id: 'lindhe', authors: 'Berglundh T, Giannobile WV, Lang NP, Sanz M (eds.)', title: "Lindhe's Clinical Periodontology and Implant Dentistry", source: '7.ª ed. Wiley-Blackwell', year: 2021, area: 'Periodoncia e implantología' },
  { id: 'caton2018', authors: 'Caton JG, Armitage G, Berglundh T, et al.', title: 'A new classification scheme for periodontal and peri-implant diseases and conditions – Introduction and key changes from the 1999 classification', source: 'J Clin Periodontol 45(Suppl 20):S1–S8', year: 2018, area: 'Periodoncia', url: 'https://doi.org/10.1111/jcpe.12935' },
  { id: 'tonetti2018', authors: 'Tonetti MS, Greenwell H, Kornman KS', title: 'Staging and grading of periodontitis: Framework and proposal of a new classification and case definition', source: 'J Clin Periodontol 45(Suppl 20):S149–S161', year: 2018, area: 'Periodoncia', url: 'https://doi.org/10.1111/jcpe.12945' },
  { id: 'cohen', authors: 'Berman LH, Hargreaves KM (eds.)', title: "Cohen's Pathways of the Pulp", source: '12.ª ed. Elsevier', year: 2020, area: 'Endodoncia' },
  { id: 'aae2009', authors: 'American Association of Endodontists', title: 'AAE Consensus Conference Recommended Diagnostic Terminology', source: 'J Endod 35(12):1634', year: 2009, area: 'Endodoncia', url: 'https://doi.org/10.1016/j.joen.2009.09.035' },
  { id: 'pitts2017', authors: 'Pitts NB, Zero DT, Marsh PD, et al.', title: 'Dental caries', source: 'Nat Rev Dis Primers 3:17030', year: 2017, area: 'Cariología', url: 'https://doi.org/10.1038/nrdp.2017.30' },
  { id: 'icdas', authors: 'Ismail AI, Sohn W, Tellez M, et al.', title: 'The International Caries Detection and Assessment System (ICDAS): an integrated system for measuring dental caries', source: 'Community Dent Oral Epidemiol 35(3):170–178', year: 2007, area: 'Cariología', url: 'https://doi.org/10.1111/j.1600-0528.2007.00347.x' },
  { id: 'marsh2003', authors: 'Marsh PD', title: 'Are dental diseases examples of ecological catastrophes?', source: 'Microbiology 149(2):279–294', year: 2003, area: 'Microbiología', url: 'https://doi.org/10.1099/mic.0.26082-0' },
  { id: 'socransky1998', authors: 'Socransky SS, Haffajee AD, Cugini MA, et al.', title: 'Microbial complexes in subgingival plaque', source: 'J Clin Periodontol 25(2):134–144', year: 1998, area: 'Microbiología', url: 'https://doi.org/10.1111/j.1600-051X.1998.tb02419.x' },
  { id: 'malamed', authors: 'Malamed SF', title: 'Handbook of Local Anesthesia', source: '7.ª ed. Elsevier', year: 2019, area: 'Farmacología' },
  { id: 'ada2019', authors: 'Lockhart PB, Tampi MP, Abt E, et al.', title: 'Evidence-based clinical practice guideline on antibiotic use for the urgent management of pulpal- and periapical-related dental pain and intraoral swelling', source: 'J Am Dent Assoc 150(11):906–921', year: 2019, area: 'Farmacología', url: 'https://doi.org/10.1016/j.adaj.2019.08.020' },
  { id: 'craig', authors: 'Sakaguchi R, Ferracane J, Powers J', title: "Craig's Restorative Dental Materials", source: '14.ª ed. Elsevier', year: 2018, area: 'Materiales dentales' },
  { id: 'sturdevant', authors: 'Ritter AV, Boushell LW, Walter R', title: "Sturdevant's Art and Science of Operative Dentistry", source: '7.ª ed. Elsevier', year: 2018, area: 'Operatoria dental' },
  { id: 'proffit', authors: 'Proffit WR, Fields HW, Larson BE, Sarver DM', title: 'Contemporary Orthodontics', source: '6.ª ed. Elsevier', year: 2018, area: 'Ortodoncia' },
  { id: 'hupp', authors: 'Hupp JR, Tucker MR, Ellis E', title: 'Contemporary Oral and Maxillofacial Surgery', source: '7.ª ed. Elsevier', year: 2019, area: 'Cirugía oral' },
  { id: 'white', authors: 'Mallya SM, Lam EWN', title: "White and Pharoah's Oral Radiology: Principles and Interpretation", source: '8.ª ed. Elsevier', year: 2018, area: 'Radiología' },
  { id: 'neville', authors: 'Neville BW, Damm DD, Allen CM, Chi AC', title: 'Oral and Maxillofacial Pathology', source: '4.ª ed. Elsevier', year: 2015, area: 'Patología oral' },
  { id: 'ada-eruption', authors: 'American Dental Association', title: 'Tooth eruption charts (primary and permanent)', source: 'MouthHealthy / ADA', year: 2023, area: 'Odontopediatría' },
  { id: 'asa', authors: 'American Society of Anesthesiologists', title: 'ASA Physical Status Classification System', source: 'ASA (última actualización 2020)', year: 2020, area: 'Semiología', url: 'https://www.asahq.org/standards-and-practice-parameters/statement-on-asa-physical-status-classification-system' },
  { id: 'okeson', authors: 'Okeson JP', title: 'Management of Temporomandibular Disorders and Occlusion', source: '8.ª ed. Elsevier', year: 2019, area: 'Oclusión y ATM' },
];

export const refById = (id: string) => BIBLIOGRAPHY.find((r) => r.id === id);
