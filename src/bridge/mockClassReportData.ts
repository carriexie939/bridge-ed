/** Demo data for class report wizard (exam / mid-term summaries). */

export type GradeBand = 'HD' | 'D' | 'C' | 'P' | 'F';

export interface GradeSlice {
  band: GradeBand;
  label: string;
  count: number;
  color: string;
}

/** 30 students — distribution for pie chart */
export const DEFAULT_GRADE_SLICES: GradeSlice[] = [
  { band: 'HD', label: 'HD (High distinction)', count: 6, color: '#0f766e' },
  { band: 'D', label: 'D (Distinction)', count: 10, color: '#14b8a6' },
  { band: 'C', label: 'C (Credit)', count: 8, color: '#5eead4' },
  { band: 'P', label: 'P (Pass)', count: 4, color: '#cbd5e1' },
  { band: 'F', label: 'F (Fail)', count: 2, color: '#94a3b8' },
];

export const DEFAULT_KNOWLEDGE_POINTS = ['圆周率 π 与周长', '勾股定理', '一次函数的图像与性质'] as const;

export interface StudentReportRow {
  rank: number;
  name: string;
  score: number;
  prevScore: number;
  /** Positive = improved vs last assessment */
  delta: number;
}

const NAMES = [
  'Alex Wang',
  'Betty Li',
  'Carol Zhang',
  'David Chen',
  'Emma Liu',
  'Frank Wu',
  'Grace Huang',
  'Henry Zhou',
  'Ivy Yang',
  'Jack Ma',
  'Kelly Xu',
  'Leo Sun',
  'Mia Guo',
  'Noah He',
  'Olivia Jiang',
  'Peter Lin',
  'Quinn Deng',
  'Ryan Shen',
  'Sophie Tao',
  'Tom Yuan',
  'Una Cai',
  'Victor Bi',
  'Wendy Luo',
  'Xander Peng',
  'Yara Hong',
  'Zoe Wei',
  'Aaron Qiu',
  'Bella Fang',
  'Chris Ying',
  'Diana Kong',
] as const;

/** Fixed demo roster — ranks and scores sorted for display */
export function mockStudentReportRows(): StudentReportRow[] {
  const baseScores = [
    96, 94, 93, 92, 91, 90, 89, 88, 87, 86, 85, 84, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 72, 70, 68, 66, 64, 62, 58, 52,
  ];
  const prev = [
    92, 93, 91, 90, 92, 88, 87, 89, 85, 84, 86, 83, 82, 81, 80, 79, 78, 77, 76, 75, 74, 73, 72, 71, 70, 65, 63, 60, 55, 50,
  ];
  return NAMES.map((name, i) => {
    const score = baseScores[i] ?? 70;
    const prevScore = prev[i] ?? score - 2;
    return {
      rank: i + 1,
      name,
      score,
      prevScore,
      delta: score - prevScore,
    };
  });
}
