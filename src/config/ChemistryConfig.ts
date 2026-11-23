/** Didaktische und fachliche Parameter. Farben vor dem Unterricht am Realversuch abgleichen. */
export const chemistry = {
  concentrationMolL: 0.01,
  sampleVolumeML: 50,
  indicator: { acid: '#ed5369', base: '#7464d9', neutral: '#68cc83', stock: '#68bf7f' },
  labels: { acid: 'Salzsäure', base: 'Natronlauge', indicator: 'Universalindikator' },
  atoms: { oxygen: '#e35d59', hydrogen: '#eef4f9', sodium: '#a497ec', chloride: '#6fc6a5' },
  ionPairsPerWorld: 4,
  showParticleLabels: true,
  waterAngleDegrees: 104.5,
  referenceLiquidHeight: 1.35,
  referenceInnerRadius: 0.78,
  mixtureInnerRadius: 0.96,
  /** Exakt zweimal das geometrische Volumen einer Referenzprobe. */
  get mixtureLiquidHeight() { return 2 * this.referenceInnerRadius ** 2 * this.referenceLiquidHeight / this.mixtureInnerRadius ** 2; }
};
