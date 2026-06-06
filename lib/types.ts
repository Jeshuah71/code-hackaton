export type Severity = "mild" | "moderate" | "serious";

export type Drug = {
  id: string;
  name: string;
  genericName: string;
  brandNames: string[];
  category: string;
  isOTC: boolean;
  commonFor: string[];
};

export type Interaction = {
  id: string;
  severity: Severity;
  plainEnglish: string;
  clinicalNote: string;
  askDoctorAbout: string;
};

export type InteractionResult = Interaction & {
  drugA: Drug;
  drugB: Drug;
};

export type SearchDrugHit = Pick<
  Drug,
  "id" | "name" | "genericName" | "brandNames" | "category" | "isOTC"
> & {
  objectID: string;
};

export type InteractionsResponse = {
  interactions: InteractionResult[];
  safe: Drug[];
};
