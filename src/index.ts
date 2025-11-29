import chalk from 'chalk';
import ora from 'ora';
import { checkVulnerabilities } from './checkers/vulnerabilities';
import { checkDeadCode } from './checkers/dead-code';
import { checkBundleSize } from './checkers/bundle-size';
import { generateSuggestions } from './suggestions';
import { formatReport } from './formatter';

export interface HealthCheckConfig {
  skipVulnerabilities?: boolean;
  skipDeadCode?: boolean;
  skipBundleSize?: boolean;
  json?: boolean;
}

export interface HealthCheckResults {
  vulnerabilities: VulnerabilityResults | null;
  deadCode: DeadCodeResults | null;
  bundleSize: BundleSizeResults | null;
  suggestions: Suggestion[];
}

export interface VulnerabilityResults {
  error?: string;
  vulnerabilities: Vulnerability[];
  total: number;
  severity: {
    critical: number;
    high: number;
    moderate: number;
    low: number;
  };
}

export interface Vulnerability {
  package: string;
  severity: 'critical' | 'high' | 'moderate' | 'low';
  title: string;
  url: string;
  dependencyOf: string[];
}

export interface DeadCodeResults {
  error?: string;
  unusedFiles: UnusedFile[];
  unusedExports: UnusedExport[];
  total: number;
}

export interface UnusedFile {
  file: string;
  reason: string;
}

export interface UnusedExport {
  file: string;
  export: string;
}

export interface BundleSizeResults {
  error?: string;
  nodeModulesSize: string;
  nodeModulesSizeBytes: number;
  largestPackages: PackageSize[];
  bundleInfo: BundleInfo[];
  recommendations: BundleRecommendation[];
}

export interface PackageSize {
  name: string;
  size: number;
  sizeFormatted: string;
}

export interface BundleInfo {
  directory: string;
  size: number;
  sizeFormatted: string;
}

export interface BundleRecommendation {
  type: 'warning' | 'info';
  message: string;
  packages?: string[];
}

export interface Suggestion {
  priority: 'high' | 'medium' | 'low';
  category: 'security' | 'code-quality' | 'performance' | 'general';
  title: string;
  message: string;
  command?: string;
  files?: string[];
  packages?: string[];
  exports?: UnusedExport[];
}

export async function runHealthCheck(
  projectPath: string,
  config: HealthCheckConfig = {}
): Promise<HealthCheckResults> {
  const results: HealthCheckResults = {
    vulnerabilities: null,
    deadCode: null,
    bundleSize: null,
    suggestions: [],
  };

  const spinner = ora('Starting project health check...').start();

  try {
    // 1. Check vulnerabilities
    if (!config.skipVulnerabilities) {
      spinner.text = 'Checking dependencies for vulnerabilities...';
      results.vulnerabilities = await checkVulnerabilities(projectPath);
    }

    // 2. Detect dead code
    if (!config.skipDeadCode) {
      spinner.text = 'Searching for dead code...';
      results.deadCode = await checkDeadCode(projectPath);
    }

    // 3. Check bundle size
    if (!config.skipBundleSize) {
      spinner.text = 'Checking bundle size...';
      results.bundleSize = await checkBundleSize(projectPath);
    }

    // 4. Generate suggestions
    spinner.text = 'Generating improvement suggestions...';
    results.suggestions = generateSuggestions(results);

    spinner.succeed('Health check completed!');

    // 5. Display report
    if (config.json) {
      console.log(JSON.stringify(results, null, 2));
    } else {
      formatReport(results);
    }

    return results;
  } catch (error) {
    spinner.fail('Error during health check');
    throw error;
  }
}

