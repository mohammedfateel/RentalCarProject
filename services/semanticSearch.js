const { pipeline } = require('@xenova/transformers');

let embeddingPipeline = null;
let carEmbeddings = new Map();
let carSemanticMeta = new Map();

const CATEGORY_SYNONYMS = {
  SUV: ['suv', 'sport utility', 'crossover', '4x4', 'high clearance', 'family suv'],
  Economy: ['economy', 'entry level', 'budget car', 'fuel saver', 'daily commuter'],
  Compact: ['compact', 'city car', 'easy parking', 'lightweight'],
  'Mid-size': ['mid size', 'balanced', 'family sedan', 'comfortable ride'],
  'Full-size': ['full size', 'spacious sedan', 'highway cruiser'],
  Premium: ['premium', 'executive', 'business ready', 'high spec'],
  Luxury: ['luxury', 'prestige', 'flagship', 'high end'],
  Van: ['van', 'people mover', 'cargo friendly', 'shuttle']
};

const FUEL_DESCRIPTORS = {
  Petrol: ['petrol', 'gasoline', 'traditional fuel'],
  Diesel: ['diesel', 'torque rich', 'long range'],
  Electric: ['electric', 'ev', 'zero emission', 'quiet drive'],
  Hybrid: ['hybrid', 'fuel efficient', 'eco friendly']
};

/* ------------------ Model Loader ------------------ */
async function getEmbeddingPipeline() {
  if (!embeddingPipeline) {
    console.log('Loading AI embedding model (paraphrase-MiniLM)...');
    embeddingPipeline = await pipeline(
      'feature-extraction',
      'Xenova/paraphrase-MiniLM-L3-v2'
    );
    console.log('AI embedding model loaded!');
  }
  return embeddingPipeline;
}

/* ------------------ Helpers ------------------ */
function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getEmbedding(text) {
  const pipe = await getEmbeddingPipeline();
  const output = await pipe(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;

  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] ** 2;
    magB += b[i] ** 2;
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

const intentRules = [
  {
    keywords: ['luxury', 'premium', 'executive', 'business', 'high end', 'prestige'],
    evaluate: car => {
      const price = typeof car.pricePerDay === 'number' ? car.pricePerDay : 0;
      return (['Luxury', 'Premium'].includes(car.category) || price >= 85) ? 0.15 : 0;
    }
  },
  {
    keywords: ['budget', 'cheap', 'affordable', 'economy', 'low cost'],
    evaluate: car => {
      const price = typeof car.pricePerDay === 'number' ? car.pricePerDay : Infinity;
      return price <= 45 ? 0.15 : 0;
    }
  },
  {
    keywords: ['family', 'kids', 'group', 'third row', '7 seats', 'seven seats', 'minivan'],
    evaluate: car => car.seats >= 6 ? 0.12 : 0
  },
  {
    keywords: ['suv', 'crossover', '4x4', 'offroad', 'off road', 'adventure'],
    evaluate: car => car.category === 'SUV' || (car.features || []).some(f => /awd|4wd|off/i.test(f)) ? 0.10 : 0
  },
  {
    keywords: ['sport', 'performance', 'fast', 'coupe', 'muscle'],
    evaluate: car => (['Premium', 'Luxury'].includes(car.category) || (car.features || []).some(f => /sport|performance/i.test(f))) ? 0.10 : 0
  },
  {
    keywords: ['electric', 'ev', 'zero emission', 'hybrid', 'eco'],
    evaluate: car => ['Electric', 'Hybrid'].includes(car.fuelType) ? 0.12 : 0
  },
  {
    keywords: ['german', 'germany', 'deutsch'],
    evaluate: car => {
      const germanBrands = ['bmw', 'mercedes', 'mercedes-benz', 'audi', 'volkswagen', 'porsche', 'mercedes benz'];
      return germanBrands.some(brand => car.make.toLowerCase().includes(brand)) ? 0.25 : 0;
    }
  },
  {
    keywords: ['japanese', 'japan'],
    evaluate: car => {
      const japaneseBrands = ['toyota', 'honda', 'nissan', 'mazda', 'lexus', 'subaru', 'mitsubishi'];
      return japaneseBrands.some(brand => car.make.toLowerCase().includes(brand)) ? 0.25 : 0;
    }
  },
  {
    keywords: ['american', 'usa', 'america'],
    evaluate: car => {
      const americanBrands = ['chevrolet', 'ford', 'dodge', 'jeep', 'tesla', 'cadillac'];
      return americanBrands.some(brand => car.make.toLowerCase().includes(brand)) ? 0.25 : 0;
    }
  }
];

function buildCarDescriptors(car) {
  const descriptors = [];

  // Add brand origin
  const germanBrands = ['bmw', 'mercedes', 'mercedes-benz', 'audi', 'volkswagen', 'porsche', 'mercedes benz'];
  const japaneseBrands = ['toyota', 'honda', 'nissan', 'mazda', 'lexus', 'subaru', 'mitsubishi'];
  const americanBrands = ['chevrolet', 'ford', 'dodge', 'jeep', 'tesla', 'cadillac'];
  
  const makeLower = car.make.toLowerCase();
  if (germanBrands.some(brand => makeLower.includes(brand))) {
    descriptors.push('german car', 'german brand', 'german engineering', 'made in germany', 'deutschland');
  } else if (japaneseBrands.some(brand => makeLower.includes(brand))) {
    descriptors.push('japanese car', 'japanese brand', 'japanese engineering', 'made in japan', 'reliability');
  } else if (americanBrands.some(brand => makeLower.includes(brand))) {
    descriptors.push('american car', 'american brand', 'american muscle', 'made in usa');
  }

  if (car.location) {
    descriptors.push(`${car.location} pickup`, `${car.location} location`);
  }

  if (car.seats) {
    descriptors.push(`${car.seats} seats`, `${car.seats}-seater`);
    if (car.seats >= 7) {
      descriptors.push('seven seats', 'third row', 'family hauler', 'group travel', 'people mover');
    } else if (car.seats === 5) {
      descriptors.push('five seats', 'family friendly', 'daily driver');
    } else if (car.seats <= 4) {
      descriptors.push('sporty', 'two door', 'coupe', 'weekend car');
    }
  }

  if (car.doors) {
    descriptors.push(`${car.doors} doors`);
  }

  if (car.transmission) {
    const transmission = car.transmission.toLowerCase();
    descriptors.push(`${transmission} transmission`);
    descriptors.push(transmission === 'automatic' ? 'easy to drive' : 'engaging drive');
  }

  if (car.fuelType) {
    descriptors.push(...(FUEL_DESCRIPTORS[car.fuelType] || []));
  }

  if (typeof car.pricePerDay === 'number') {
    descriptors.push(`${car.pricePerDay} bhd per day`);
    if (car.pricePerDay <= 40) {
      descriptors.push('budget friendly', 'low cost', 'affordable');
    } else if (car.pricePerDay <= 70) {
      descriptors.push('mid range', 'value option');
    } else if (car.pricePerDay <= 90) {
      descriptors.push('premium rate', 'executive choice');
    } else {
      descriptors.push('luxury tier', 'high end');
    }
  }

  if (car.category && CATEGORY_SYNONYMS[car.category]) {
    descriptors.push(...CATEGORY_SYNONYMS[car.category]);
  }

  if ((car.features || []).some(f => /awd|4wd|all wheel|four wheel/i.test(f))) {
    descriptors.push('awd', '4wd', 'all wheel drive', 'four wheel drive', 'grip', 'traction');
  }

  if ((car.features || []).some(f => /leather|premium|luxury/i.test(f))) {
    descriptors.push('plush interior', 'leather seats', 'upscale cabin');
  }

  return descriptors;
}

function getCarSemanticPayload(car) {
  const id = car._id.toString();
  let payload = carSemanticMeta.get(id);
  if (payload) return payload;

  const descriptors = buildCarDescriptors(car);
  const parts = [
    car.make,
    car.model,
    car.category,
    car.year,
    car.description || '',
    car.color,
    car.location,
    car.transmission,
    car.fuelType,
    car.pricePerDay,
    car.seats,
    car.doors,
    ...(car.features || []),
    ...descriptors
  ].filter(Boolean);

  const normalized = normalizeText(parts.join(' '));
  payload = {
    text: normalized,
    keywordText: normalized
  };

  carSemanticMeta.set(id, payload);
  return payload;
}

async function cacheCarEmbeddings(cars) {
  for (const car of cars) {
    const id = car._id.toString();
    if (carEmbeddings.has(id)) continue;

    const payload = getCarSemanticPayload(car);
    const embedding = await getEmbedding(payload.text);
    carEmbeddings.set(id, embedding);
  }
}

function getKeywordOverlapBoost(keywordText, tokenSet, maxBoost, car) {
  if (!tokenSet.size || !keywordText) return 0;

  let overlap = 0;
  let exactMakeMatch = false;
  let exactModelMatch = false;
  
  tokenSet.forEach(token => {
    if (token.length < 3) return;
    if (keywordText.includes(token)) {
      overlap += 1;
    }
    
    // Check for exact make/model match
    if (car.make.toLowerCase() === token) {
      exactMakeMatch = true;
    }
    if (car.model.toLowerCase().includes(token)) {
      exactModelMatch = true;
    }
  });

  let boost = overlap > 0 ? Math.min(maxBoost, overlap * 0.05) : 0;
  
  // Give significant boost for exact brand/model matches
  if (exactMakeMatch) boost += 0.15;
  if (exactModelMatch) boost += 0.10;
  
  return boost;
}

function getIntentBoost(normalizedQuery, tokenSet, car) {
  if (!tokenSet.size) return 0;

  let boost = 0;
  intentRules.forEach(rule => {
    const match = rule.keywords.some(keyword => {
      const normalizedKeyword = normalizeText(keyword);
      if (!normalizedKeyword) return false;
      if (normalizedKeyword.includes(' ')) {
        return normalizedQuery.includes(normalizedKeyword);
      }
      return tokenSet.has(normalizedKeyword);
    });

    if (match) {
      boost += rule.evaluate(car);
    }
  });

  return boost;
}

function lexicalFallback(cars, tokenSet, topK) {
  if (!tokenSet.size) {
    return cars.slice(0, topK);
  }

  const scored = cars.map(car => {
    const meta = getCarSemanticPayload(car);
    let score = 0;
    tokenSet.forEach(token => {
      if (token.length < 3) return;
      if (meta.keywordText.includes(token)) {
        score += 1;
      }
    });
    return { car, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const bestScore = scored[0]?.score || 0;

  if (!bestScore) {
    return cars.slice(0, topK);
  }

  return scored
    .filter(entry => entry.score > 0)
    .slice(0, topK)
    .map(entry => entry.car);
}

/* ------------------ Semantic Search ------------------ */
async function semanticSearch(query, cars, options = {}) {
  const {
    minScore = 0.55,
    topK = 30,
    keywordBoost = 0.25
  } = options;

  if (!cars?.length) {
    return {
      cars: [],
      stats: {
        query: normalizeText(query || ''),
        totalCompared: 0,
        totalMatched: 0,
        returned: 0,
        skipped: true
      }
    };
  }

  const normalizedQuery = normalizeText(query || '');
  if (!normalizedQuery) {
    return {
      cars,
      stats: {
        query: '',
        totalCompared: cars.length,
        totalMatched: cars.length,
        returned: cars.length,
        skipped: true
      }
    };
  }

  try {
    console.log(`\n🔍 Semantic Search Debug:`);
    console.log(`Query: "${normalizedQuery}"`);
    console.log(`Total cars to search: ${cars.length}`);
    console.log(`Min score threshold: ${minScore}`);
    
    await cacheCarEmbeddings(cars);

    const queryTokens = normalizedQuery.split(' ').filter(Boolean);
    const tokenSet = new Set(queryTokens);
    console.log(`Query tokens:`, Array.from(tokenSet));
    
    const queryEmbedding = await getEmbedding(normalizedQuery);
    console.log(`Query embedding generated, length: ${queryEmbedding?.length || 0}`);
    
    const results = [];
    const scoreBreakdown = [];

    for (const car of cars) {
      const id = car._id.toString();
      const embedding = carEmbeddings.get(id);
      if (!embedding) {
        console.warn(`Missing embedding for car ${id}`);
        continue;
      }

      const meta = getCarSemanticPayload(car);
      const baseScore = cosineSimilarity(queryEmbedding, embedding);
      const keywordBoostScore = getKeywordOverlapBoost(meta.keywordText, tokenSet, keywordBoost, car);
      const intentBoostScore = getIntentBoost(normalizedQuery, tokenSet, car);
      const finalScore = baseScore + keywordBoostScore + intentBoostScore;

      scoreBreakdown.push({
        car: `${car.make} ${car.model}`,
        base: baseScore.toFixed(3),
        keyword: keywordBoostScore.toFixed(3),
        intent: intentBoostScore.toFixed(3),
        final: finalScore.toFixed(3),
        passThreshold: finalScore >= minScore
      });

      if (finalScore >= minScore) {
        results.push({ car, score: finalScore });
      }
    }
    
    // Log top 5 scores for debugging
    scoreBreakdown.sort((a, b) => parseFloat(b.final) - parseFloat(a.final));
    console.log(`\nTop 5 scores:`);
    scoreBreakdown.slice(0, 5).forEach((item, idx) => {
      console.log(`${idx + 1}. ${item.car}: ${item.final} (base: ${item.base}, kw: ${item.keyword}, intent: ${item.intent}) ${item.passThreshold ? '✓' : '✗'}`);
    });
    console.log(`\nResults passing threshold (${minScore}): ${results.length}/${cars.length}`);

    if (!results.length) {
      console.warn(`⚠️  No results passed threshold! Using lexical fallback...`);
      const fallback = lexicalFallback(cars, tokenSet, topK);
      const fallbackCars = fallback.length ? fallback : cars;
      console.log(`Fallback returned ${fallbackCars.length} cars\n`);
      return {
        cars: fallbackCars,
        stats: {
          query: normalizedQuery,
          totalCompared: cars.length,
          totalMatched: 0,
          returned: fallbackCars.length,
          fallback: true,
          threshold: null,
          maxScore: null,
          minReturnedScore: null
        }
      };
    }

    results.sort((a, b) => b.score - a.score);
    const maxScore = results[0]?.score || 0;
    const adaptiveThreshold = Math.max(minScore, maxScore - 0.20);
    console.log(`\n✓ Semantic search successful!`);
    console.log(`Max score: ${maxScore.toFixed(3)}, Adaptive threshold: ${adaptiveThreshold.toFixed(3)}`);

    let shortlisted = results.filter(entry => entry.score >= adaptiveThreshold);
    shortlisted = (shortlisted.length ? shortlisted : results).slice(0, topK);
    console.log(`Returning ${shortlisted.length} cars after adaptive threshold\n`);

    return {
      cars: shortlisted.map(r => r.car),
      stats: {
        query: normalizedQuery,
        totalCompared: cars.length,
        totalMatched: results.length,
        returned: shortlisted.length,
        threshold: Number(adaptiveThreshold.toFixed(3)),
        maxScore: Number(maxScore.toFixed(3)),
        minReturnedScore: shortlisted.length ? Number(shortlisted[shortlisted.length - 1].score.toFixed(3)) : null,
        fallback: false,
        matches: shortlisted.map(r => ({
          carId: r.car._id.toString(),
          score: Number(r.score.toFixed(3))
        }))
      }
    };
  } catch (err) {
    console.error('Semantic search failed:', err);
    return {
      cars,
      stats: {
        query: normalizeText(query || ''),
        totalCompared: cars.length,
        totalMatched: cars.length,
        returned: cars.length,
        error: true,
        fallback: true
      }
    };
  }
}

/* ------------------ Cache Control ------------------ */
function clearCache() {
  carEmbeddings.clear();
  carSemanticMeta.clear();
  console.log('Car embedding cache cleared');
}

module.exports = {
  semanticSearch,
  clearCache
};
