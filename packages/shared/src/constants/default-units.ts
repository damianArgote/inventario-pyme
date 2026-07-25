import { UnitType } from '../enums/unit-type.js';

export interface UnitDefinition {
  name: string;
  abbreviation: string;
  type: UnitType;
}

export const DEFAULT_UNITS: UnitDefinition[] = [
  // Weight
  { name: 'Kilogram', abbreviation: 'kg', type: UnitType.WEIGHT },
  { name: 'Gram', abbreviation: 'g', type: UnitType.WEIGHT },
  { name: 'Pound', abbreviation: 'lb', type: UnitType.WEIGHT },
  { name: 'Ounce', abbreviation: 'oz', type: UnitType.WEIGHT },
  // Volume
  { name: 'Liter', abbreviation: 'L', type: UnitType.VOLUME },
  { name: 'Milliliter', abbreviation: 'mL', type: UnitType.VOLUME },
  { name: 'Gallon', abbreviation: 'gal', type: UnitType.VOLUME },
  // Length
  { name: 'Meter', abbreviation: 'm', type: UnitType.LENGTH },
  { name: 'Centimeter', abbreviation: 'cm', type: UnitType.LENGTH },
  { name: 'Inch', abbreviation: 'in', type: UnitType.LENGTH },
  // Unit
  { name: 'Unit', abbreviation: 'u', type: UnitType.UNIT },
  { name: 'Piece', abbreviation: 'pc', type: UnitType.UNIT },
  { name: 'Box', abbreviation: 'box', type: UnitType.UNIT },
  { name: 'Pack', abbreviation: 'pkg', type: UnitType.UNIT },
];
