export enum PropertyType {
  RESIDENTIAL_BUILDING = 'RESIDENTIAL_BUILDING', // Edificio de departamentos
  MIXED_USE_BUILDING = 'MIXED_USE_BUILDING', // Comercial + departamentos
  COMMERCIAL_BUILDING = 'COMMERCIAL_BUILDING', // Solo oficinas/locales

  HOUSE = 'HOUSE', // Casa independiente
  RESIDENTIAL_COMPLEX = 'RESIDENTIAL_COMPLEX', // Condominio / condominio cerrado
  GATED_COMMUNITY = 'GATED_COMMUNITY', // Barrio privado

  COMMERCIAL_GALLERY = 'COMMERCIAL_GALLERY', // Galería / centro comercial pequeño
  WAREHOUSE_COMPLEX = 'WAREHOUSE_COMPLEX', // Conjunto de galpones

  LAND = 'LAND', // Terreno en general
  LOT = 'LOT', // Lote en urbanización
}
