import {
  HealthCheckResults,
  Suggestion,
  UnusedExport,
} from './index';

export function generateSuggestions(results: HealthCheckResults): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Suggestions based on vulnerabilities
  if (results.vulnerabilities && results.vulnerabilities.total > 0) {
    const { critical, high } = results.vulnerabilities.severity;
    
    if (critical > 0) {
      suggestions.push({
        priority: 'high',
        category: 'security',
        title: 'Critical vulnerabilities detected',
        message: `Found ${critical} critical vulnerabilities. Run 'npm audit fix' to automatically fix them.`,
        command: 'npm audit fix',
      });
    } else if (high > 0) {
      suggestions.push({
        priority: 'medium',
        category: 'security',
        title: 'High severity vulnerabilities',
        message: `Found ${high} high severity vulnerabilities.`,
        command: 'npm audit fix',
      });
    }
  }

  // Suggestions based on dead code
  if (results.deadCode && results.deadCode.total > 0) {
    const { unusedFiles, unusedExports } = results.deadCode;
    
    if (unusedFiles.length > 0) {
      suggestions.push({
        priority: 'low',
        category: 'code-quality',
        title: 'Dead code detected',
        message: `Found ${unusedFiles.length} unused files. Consider removing them to keep code clean.`,
        files: unusedFiles.slice(0, 5).map(f => f.file),
      });
    }

    if (unusedExports.length > 0) {
      suggestions.push({
        priority: 'low',
        category: 'code-quality',
        title: 'Unused exports',
        message: `Found ${unusedExports.length} unused exports.`,
        exports: unusedExports.slice(0, 5),
      });
    }
  }

  // Suggestions based on bundle size
  if (results.bundleSize) {
    const { nodeModulesSizeBytes, largestPackages, recommendations } = results.bundleSize;
    
    if (recommendations && recommendations.length > 0) {
      recommendations.forEach(rec => {
        suggestions.push({
          priority: rec.type === 'warning' ? 'medium' : 'low',
          category: 'performance',
          title: rec.message,
          message: rec.message,
          packages: rec.packages,
        });
      });
    }

    if (largestPackages.length > 0) {
      const topPackage = largestPackages[0];
      if (topPackage.size > 10 * 1024 * 1024) { // > 10MB
        suggestions.push({
          priority: 'low',
          category: 'performance',
          title: `Very large package: ${topPackage.name}`,
          message: `${topPackage.name} takes up ${topPackage.sizeFormatted}. Consider lighter alternatives.`,
        });
      }
    }
  }

  // General suggestions
  suggestions.push({
    priority: 'low',
    category: 'general',
    title: 'Keep your dependencies updated',
    message: 'Regularly run "npm outdated" to check for available updates.',
    command: 'npm outdated',
  });

  return suggestions;
}

