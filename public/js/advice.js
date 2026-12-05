// Offline advice for common Bihar crop problems. Used when there is no network.
export const ADVICE = [
  { crop: 'rice', name: 'Rice blast', signs: 'Grey spots with brown edge on leaves.', action: 'Cut sick plants. Use less urea. Ask KVK for the right spray.' },
  { crop: 'rice', name: 'Brown planthopper', signs: 'Dry brown patches. Small insects at plant base.', action: 'Drain the field. Do not spray random poison. Ask KVK.' },
  { crop: 'wheat', name: 'Yellow rust', signs: 'Yellow powder in stripes on leaves.', action: 'Spray as per KVK advice. Pull out very sick plants.' },
  { crop: 'potato', name: 'Late blight', signs: 'Black wet patches on leaves. White mould below.', action: 'Spray as per KVK advice. Burn sick plants. Earth up the soil.' },
  { crop: 'mustard', name: 'Mustard aphid', signs: 'Tiny green insects on new shoots. Leaves curl.', action: 'Spray neem oil. Use yellow sticky traps.' },
  { crop: 'maize', name: 'Maize stem borer', signs: 'Small holes in young leaves. Centre leaf dries.', action: 'Pull out dry plants. Ask KVK for the right granules.' },
  { crop: 'other', name: 'Leaf spot', signs: 'Brown round spots on leaves.', action: 'Remove spotted leaves. Do not water from above. Ask KVK.' },
  { crop: 'other', name: 'Not enough nitrogen', signs: 'Old leaves turn pale yellow.', action: 'Add urea as per soil test. Add compost next season.' }
];

export function adviceFor(crop) {
  const hits = ADVICE.filter((a) => a.crop === crop);
  return hits.length ? hits : ADVICE.filter((a) => a.crop === 'other');
}
