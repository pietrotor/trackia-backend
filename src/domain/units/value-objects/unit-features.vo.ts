export interface ResidentialFeatures {
  furnished?: boolean;
  petsAllowed?: boolean;
  parkingSpaces?: number;
  hasBalcony?: boolean;
  hasGarden?: boolean;
}

export interface CommercialFeatures {
  loadingDock?: boolean;
  ceilingHeight?: number;
  zoningCode?: string;
  hasEletricalThreePhase?: boolean;
  parkingSpaces?: number;
}

export interface UnitFeatures extends ResidentialFeatures, CommercialFeatures {
  [key: string]: string | number | boolean | undefined;
}
