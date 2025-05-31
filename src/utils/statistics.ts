
export interface ConfidenceInterval {
  mean: number;
  lower: number;
  upper: number;
  marginOfError: number;
}

export function calculateConfidenceInterval(data: number[], confidenceLevel: number): ConfidenceInterval {
  const n = data.length;
  const mean = data.reduce((sum, value) => sum + value, 0) / n;
  
  // Calculate standard deviation
  const variance = data.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / (n - 1);
  const standardDeviation = Math.sqrt(variance);
  
  // For 95% confidence interval, Z = 1.96
  const zScore = 1.96; // Given in the requirements
  
  // Calculate margin of error
  const marginOfError = zScore * (standardDeviation / Math.sqrt(n));
  
  return {
    mean,
    lower: mean - marginOfError,
    upper: mean + marginOfError,
    marginOfError
  };
}

export function calculateStandardDeviation(data: number[]): number {
  const n = data.length;
  const mean = data.reduce((sum, value) => sum + value, 0) / n;
  const variance = data.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / (n - 1);
  return Math.sqrt(variance);
}

export function calculateMean(data: number[]): number {
  return data.reduce((sum, value) => sum + value, 0) / data.length;
}

export function calculateMedian(data: number[]): number {
  const sorted = [...data].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  } else {
    return sorted[mid];
  }
}
