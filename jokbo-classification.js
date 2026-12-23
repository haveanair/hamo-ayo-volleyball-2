// Auto-generated from docs/jokbo-recipe-search.json. Do not edit.
export const JOKBO_CLASSIFICATION=Object.freeze([
  {
    "name": "입문편 상",
    "kind": "base",
    "rule": "기본 공수의 대표 족보를 카드 없는 기본점수×배수의 오름차순으로 수록하였느니라.",
    "ids": [
      "rally-point",
      "rally-ace",
      "rally-power",
      "rally-toss",
      "rally-dive"
    ]
  },
  {
    "name": "입문편 하",
    "kind": "base",
    "rule": "기본 공수의 대표 족보를 카드 없는 기본점수×배수의 오름차순으로 수록하였느니라.",
    "ids": [
      "rally-air",
      "rally-wall",
      "rally-directions2",
      "rally-long"
    ]
  },
  {
    "name": "인물진형편",
    "kind": "mean",
    "rule": "한 인물의 카드 다섯 장. 동일한 22가지 랠리에서 예시 덱의 평균 배율이 낮은 것부터 실었느니라.",
    "ids": [
      "mono-kimsimin",
      "mono-powerduk",
      "mono-ayo",
      "mono-oso",
      "mono-hamo",
      "mono-nongae"
    ]
  },
  {
    "name": "배치진형편",
    "kind": "mean",
    "rule": "두 인물 이상을 섞은 인물 분포별 진형. 동일한 22가지 랠리의 평균 배율 순서니라.",
    "ids": [
      "shape-41",
      "shape-221",
      "shape-11111",
      "shape-311",
      "shape-2111",
      "shape-32"
    ]
  },
  {
    "name": "등급진형편",
    "kind": "mean",
    "rule": "같은 등급이나 네 등급을 섞은 진형. 희귀도가 아닌 22가지 랠리 평균 배율 순서니라.",
    "ids": [
      "grade-N",
      "grade-R",
      "grade-mix",
      "grade-UR",
      "grade-SR"
    ]
  },
  {
    "name": "내공편",
    "kind": "utility",
    "rule": "코인·조작·생존의 이득을 위한 비법. 점수로 우열을 정하지 않느니라.",
    "ids": [
      "tech-coin",
      "tech-control",
      "tech-life"
    ]
  },
  {
    "name": "절기편 상",
    "kind": "base",
    "rule": "고난도 동작의 대표 족보를 카드 없는 기본점수×배수 순으로 수록하였느니라.",
    "ids": [
      "rally-super",
      "rally-directions3",
      "rally-counter",
      "rally-gold",
      "rally-chain",
      "rally-perfect"
    ]
  },
  {
    "name": "절기편 하",
    "kind": "peak",
    "rule": "정해진 카드와 동작을 연계하는 기교. 동일한 22가지 랠리에서 검증한 최고점 순서니라.",
    "ids": [
      "tech-normal",
      "tech-small",
      "tech-wall",
      "tech-air"
    ]
  },
  {
    "name": "비전편",
    "kind": "secret",
    "rule": "특수 연계 중 평균 18배 이상·최고 90,000점 이상·발동 예시 100배 이상 중 한 기준을 충족한 비법만 실었느니라. 검증 최고점 순서니라.",
    "ids": [
      "tech-ace",
      "tech-copy",
      "tech-last",
      "tech-counter",
      "tech-arrangement",
      "tech-perfect"
    ]
  }
]);
export const JOKBO_RANKINGS=Object.freeze({
  "rally-point": {
    "deck": [
      3,
      13,
      35,
      36,
      39
    ],
    "score": 630,
    "oldScore": 630,
    "average": 5.34979,
    "median": 3.96552,
    "minimum": 1.79421,
    "peak": 10080,
    "ratio": 25.2,
    "objective": "condition-score"
  },
  "rally-ace": {
    "deck": [
      1,
      2,
      6,
      35,
      36
    ],
    "score": 1040,
    "oldScore": 1040,
    "average": 3.16004,
    "median": 2.39167,
    "minimum": 1.26471,
    "peak": 7475,
    "ratio": 17.333333333333332,
    "objective": "condition-score"
  },
  "rally-power": {
    "deck": [
      24,
      49,
      53,
      67,
      56
    ],
    "score": 6118,
    "oldScore": 1805,
    "average": 8.4135,
    "median": 4.5,
    "minimum": 2.5,
    "peak": 14740,
    "ratio": 40.78666666666667,
    "objective": "condition-score"
  },
  "rally-toss": {
    "deck": [
      15,
      49,
      67,
      51,
      69
    ],
    "score": 3160,
    "oldScore": 1275,
    "average": 11.95163,
    "median": 8.98276,
    "minimum": 2.83841,
    "peak": 13520,
    "ratio": 19.75,
    "objective": "condition-score"
  },
  "rally-dive": {
    "deck": [
      25,
      39,
      42,
      69,
      75
    ],
    "score": 6390,
    "oldScore": 4788,
    "average": 11.54672,
    "median": 7.07813,
    "minimum": 1.40244,
    "peak": 35190,
    "ratio": 23.666666666666668,
    "objective": "condition-score"
  },
  "shape-2111": {
    "deck": [
      83,
      67,
      68,
      73,
      75
    ],
    "score": 28080,
    "oldScore": 28080,
    "average": 22.38734,
    "median": 14.63447,
    "minimum": 4,
    "peak": 55968,
    "ratio": 78,
    "objective": "robust-shortlist"
  },
  "grade-N": {
    "deck": [
      3,
      7,
      10,
      18,
      20
    ],
    "score": 2360,
    "oldScore": 2190,
    "average": 2.14405,
    "median": 1.91379,
    "minimum": 1,
    "peak": 7140,
    "ratio": 3.4705882352941178,
    "objective": "robust-shortlist"
  },
  "rally-air": {
    "deck": [
      9,
      49,
      53,
      50,
      79
    ],
    "score": 11167,
    "oldScore": 2655,
    "average": 6.00358,
    "median": 3.66073,
    "minimum": 1,
    "peak": 17424,
    "ratio": 37.223333333333336,
    "objective": "condition-score"
  },
  "rally-wall": {
    "deck": [
      13,
      18,
      67,
      73,
      79
    ],
    "score": 6204,
    "oldScore": 3948,
    "average": 11.22984,
    "median": 5.43382,
    "minimum": 1.75,
    "peak": 16200,
    "ratio": 20.68,
    "objective": "condition-score"
  },
  "rally-directions2": {
    "deck": [
      38,
      48,
      50,
      83,
      56
    ],
    "score": 13775,
    "oldScore": 4875,
    "average": 3.49677,
    "median": 1,
    "minimum": 1,
    "peak": 17658,
    "ratio": 23.75,
    "objective": "condition-score"
  },
  "rally-long": {
    "deck": [
      55,
      58,
      67,
      73,
      79
    ],
    "score": 17280,
    "oldScore": 13500,
    "average": 11.13092,
    "median": 5.33333,
    "minimum": 1.75,
    "peak": 17280,
    "ratio": 34.56,
    "objective": "condition-score"
  },
  "shape-41": {
    "deck": [
      39,
      45,
      75,
      83,
      69
    ],
    "score": 20130,
    "oldScore": 20130,
    "average": 16.85934,
    "median": 10.8,
    "minimum": 2.07317,
    "peak": 33735,
    "ratio": 29.602941176470587,
    "objective": "robust-shortlist"
  },
  "shape-32": {
    "deck": [
      69,
      67,
      73,
      75,
      79
    ],
    "score": 41310,
    "oldScore": 41310,
    "average": 27.26101,
    "median": 17.03922,
    "minimum": 2.45427,
    "peak": 41310,
    "ratio": 114.75,
    "objective": "robust-shortlist"
  },
  "shape-311": {
    "deck": [
      45,
      67,
      68,
      69,
      75
    ],
    "score": 22512,
    "oldScore": 22512,
    "average": 20.85353,
    "median": 12.72,
    "minimum": 3.92683,
    "peak": 45312,
    "ratio": 33.10588235294118,
    "objective": "robust-shortlist"
  },
  "shape-221": {
    "deck": [
      3,
      83,
      67,
      73,
      75
    ],
    "score": 20250,
    "oldScore": 17550,
    "average": 17.08313,
    "median": 11.20713,
    "minimum": 2.5,
    "peak": 37620,
    "ratio": 56.25,
    "objective": "robust-shortlist"
  },
  "grade-R": {
    "deck": [
      25,
      36,
      38,
      39,
      42
    ],
    "score": 4290,
    "oldScore": 4050,
    "average": 4.27283,
    "median": 3.75,
    "minimum": 1.375,
    "peak": 12900,
    "ratio": 6.3088235294117645,
    "objective": "robust-shortlist"
  },
  "mono-hamo": {
    "deck": [
      25,
      49,
      55,
      73,
      79
    ],
    "score": 10206,
    "oldScore": 7686,
    "average": 7.30148,
    "median": 3.25862,
    "minimum": 1,
    "peak": 14580,
    "ratio": 28.35,
    "objective": "robust-shortlist"
  },
  "mono-ayo": {
    "deck": [
      20,
      44,
      68,
      50,
      80
    ],
    "score": 75340,
    "oldScore": 62784,
    "average": 4.08104,
    "median": 1.6,
    "minimum": 1.6,
    "peak": 75340,
    "ratio": 17.72705882352941,
    "objective": "robust-shortlist"
  },
  "mono-nongae": {
    "deck": [
      3,
      39,
      45,
      69,
      75
    ],
    "score": 16005,
    "oldScore": 16005,
    "average": 12.8266,
    "median": 8.15,
    "minimum": 1.67073,
    "peak": 28860,
    "ratio": 23.53676470588235,
    "objective": "robust-shortlist"
  },
  "mono-oso": {
    "deck": [
      10,
      22,
      70,
      76,
      82
    ],
    "score": 3120,
    "oldScore": 3120,
    "average": 4.9083,
    "median": 4.33333,
    "minimum": 2,
    "peak": 8500,
    "ratio": 10.4,
    "objective": "robust-shortlist"
  },
  "mono-powerduk": {
    "deck": [
      23,
      35,
      83,
      53,
      77
    ],
    "score": 7740,
    "oldScore": 7740,
    "average": 3.74711,
    "median": 3.11933,
    "minimum": 1.3125,
    "peak": 12650,
    "ratio": 11.382352941176471,
    "objective": "robust-shortlist"
  },
  "mono-kimsimin": {
    "deck": [
      24,
      30,
      36,
      42,
      66
    ],
    "score": 2380,
    "oldScore": 2380,
    "average": 3.25013,
    "median": 2.64224,
    "minimum": 1.375,
    "peak": 10290,
    "ratio": 7.555555555555555,
    "objective": "robust-shortlist"
  },
  "shape-11111": {
    "deck": [
      76,
      67,
      75,
      83,
      72
    ],
    "score": 81600,
    "oldScore": 81600,
    "average": 18.19305,
    "median": 16,
    "minimum": 7,
    "peak": 81600,
    "ratio": 19.2,
    "objective": "robust-shortlist"
  },
  "grade-mix": {
    "deck": [
      18,
      67,
      45,
      69,
      75
    ],
    "score": 16080,
    "oldScore": 15960,
    "average": 14.36933,
    "median": 9.57262,
    "minimum": 2.45427,
    "peak": 31860,
    "ratio": 23.647058823529413,
    "objective": "robust-shortlist"
  },
  "tech-coin": {
    "deck": [
      4,
      34,
      46,
      58,
      76
    ],
    "score": 600,
    "oldScore": 600,
    "average": 1.07219,
    "median": 1,
    "minimum": 1,
    "peak": 4250,
    "ratio": 2,
    "objective": "utility-fixed"
  },
  "tech-control": {
    "deck": [
      12,
      26,
      28,
      37,
      40
    ],
    "score": 680,
    "oldScore": 680,
    "average": 1,
    "median": 1,
    "minimum": 1,
    "peak": 4250,
    "ratio": 1,
    "objective": "utility-fixed"
  },
  "tech-normal": {
    "deck": [
      3,
      9,
      15,
      69,
      70
    ],
    "score": 4700,
    "oldScore": 4700,
    "average": 14.40784,
    "median": 10.01429,
    "minimum": 2.68902,
    "peak": 11600,
    "ratio": 6.911764705882353,
    "objective": "robust-shortlist"
  },
  "tech-small": {
    "deck": [
      83,
      70
    ],
    "score": 156,
    "oldScore": 156,
    "average": 6.2491,
    "median": 6.25,
    "minimum": 6.24,
    "peak": 26562,
    "ratio": 6.24,
    "objective": "condition-score"
  },
  "rally-super": {
    "deck": [
      53,
      67,
      68,
      43,
      49
    ],
    "score": 9216,
    "oldScore": 6750,
    "average": 9.9095,
    "median": 7.2,
    "minimum": 4,
    "peak": 21296,
    "ratio": 12.8,
    "objective": "condition-score"
  },
  "rally-directions3": {
    "deck": [
      48,
      49,
      80,
      83,
      50
    ],
    "score": 36085,
    "oldScore": 21532,
    "average": 6.94388,
    "median": 1.5,
    "minimum": 1,
    "peak": 141134,
    "ratio": 32.07555555555555,
    "objective": "condition-score"
  },
  "rally-counter": {
    "deck": [
      60,
      67,
      68,
      35,
      78
    ],
    "score": 12672,
    "oldScore": 9216,
    "average": 7.20887,
    "median": 6.4,
    "minimum": 3.46353,
    "peak": 51360,
    "ratio": 10.56,
    "objective": "condition-score"
  },
  "grade-SR": {
    "deck": [
      69,
      67,
      68,
      56,
      62
    ],
    "score": 18468,
    "oldScore": 18468,
    "average": 18.81013,
    "median": 12.72,
    "minimum": 3.55388,
    "peak": 18468,
    "ratio": 58.628571428571426,
    "objective": "robust-shortlist"
  },
  "tech-ace": {
    "deck": [
      2,
      82,
      68,
      69,
      74
    ],
    "score": 10296,
    "oldScore": 9243,
    "average": 21.07806,
    "median": 11.4,
    "minimum": 3.55388,
    "peak": 15104,
    "ratio": 171.6,
    "objective": "condition-score"
  },
  "tech-air": {
    "deck": [
      49,
      53,
      50,
      83,
      54
    ],
    "score": 20160,
    "oldScore": 20160,
    "average": 5.77062,
    "median": 2.60625,
    "minimum": 1,
    "peak": 69696,
    "ratio": 34.758620689655174,
    "objective": "condition-score"
  },
  "tech-copy": {
    "deck": [
      53,
      61,
      65,
      83,
      62
    ],
    "score": 34031,
    "oldScore": 22687,
    "average": 6.58113,
    "median": 1.675,
    "minimum": 1,
    "peak": 34031,
    "ratio": 108.03492063492064,
    "objective": "condition-score"
  },
  "tech-life": {
    "deck": [
      27,
      33,
      63,
      71,
      81
    ],
    "score": 270,
    "oldScore": 270,
    "average": 1,
    "median": 1,
    "minimum": 1,
    "peak": 4250,
    "ratio": 1,
    "objective": "utility-fixed"
  },
  "rally-gold": {
    "deck": [
      53,
      83,
      68,
      35,
      49
    ],
    "score": 15052,
    "oldScore": 10998,
    "average": 9.07701,
    "median": 7.05275,
    "minimum": 3.56,
    "peak": 30924,
    "ratio": 8.362222222222222,
    "objective": "condition-score"
  },
  "rally-chain": {
    "deck": [
      60,
      67,
      68,
      50,
      78
    ],
    "score": 70848,
    "oldScore": 39360,
    "average": 6.62109,
    "median": 5.568,
    "minimum": 3.2,
    "peak": 70848,
    "ratio": 21.6,
    "objective": "robust-shortlist"
  },
  "rally-perfect": {
    "deck": [
      82,
      75,
      80,
      83,
      72
    ],
    "score": 326400,
    "oldScore": 254400,
    "average": 21.2,
    "median": 16,
    "minimum": 7,
    "peak": 326400,
    "ratio": 76.8,
    "objective": "robust-shortlist"
  },
  "grade-UR": {
    "deck": [
      76,
      82,
      73,
      75,
      79
    ],
    "score": 25272,
    "oldScore": 10530,
    "average": 15.04872,
    "median": 5.92627,
    "minimum": 1.75,
    "peak": 25440,
    "ratio": 70.2,
    "objective": "robust-shortlist"
  },
  "tech-arrangement": {
    "deck": [
      75,
      67,
      68,
      83,
      72
    ],
    "score": 19584,
    "oldScore": 15232,
    "average": 22.00714,
    "median": 21.12,
    "minimum": 11.2,
    "peak": 97920,
    "ratio": 28.8,
    "objective": "condition-score"
  },
  "tech-wall": {
    "deck": [
      83,
      55,
      73,
      75,
      79
    ],
    "score": 30888,
    "oldScore": 30888,
    "average": 14.35197,
    "median": 2.48276,
    "minimum": 1,
    "peak": 41340,
    "ratio": 85.8,
    "objective": "condition-score"
  },
  "tech-perfect": {
    "deck": [
      55,
      75,
      80,
      83,
      72
    ],
    "score": 367200,
    "oldScore": 254400,
    "average": 13.58182,
    "median": 7.2,
    "minimum": 4,
    "peak": 367200,
    "ratio": 86.4,
    "objective": "condition-score"
  },
  "tech-counter": {
    "deck": [
      60,
      78,
      68,
      83,
      50
    ],
    "score": 95644,
    "oldScore": 95644,
    "average": 3.97547,
    "median": 1.6,
    "minimum": 1.6,
    "peak": 95644,
    "ratio": 29.159756097560976,
    "objective": "condition-score"
  },
  "tech-last": {
    "deck": [
      61,
      67,
      66,
      83,
      62
    ],
    "score": 39937,
    "oldScore": 39937,
    "average": 8.72882,
    "median": 3,
    "minimum": 1.6,
    "peak": 39937,
    "ratio": 126.78412698412698,
    "objective": "condition-score"
  }
});
export const JOKBO_BENCHMARK_SCENES=22;
export const JOKBO_RECIPE_CANDIDATES=626282;
