import chalk from 'chalk';
import { table } from 'table';
import {
  HealthCheckResults,
  VulnerabilityResults,
  DeadCodeResults,
  BundleSizeResults,
  Suggestion,
} from './index';

export function formatReport(results: HealthCheckResults): void {
  console.log('\n' + chalk.bold.cyan('═══════════════════════════════════════════════════'));
  console.log(chalk.bold.cyan('          PROJECT HEALTH REPORT'));
  console.log(chalk.bold.cyan('═══════════════════════════════════════════════════\n'));

  // Vulnerabilities
  if (results.vulnerabilities) {
    formatVulnerabilities(results.vulnerabilities);
  }

  // Dead code
  if (results.deadCode) {
    formatDeadCode(results.deadCode);
  }

  // Bundle size
  if (results.bundleSize) {
    formatBundleSize(results.bundleSize);
  }

  // Suggestions
  if (results.suggestions && results.suggestions.length > 0) {
    formatSuggestions(results.suggestions);
  }

  console.log('\n' + chalk.bold.cyan('═══════════════════════════════════════════════════\n'));
}

function formatVulnerabilities(data: VulnerabilityResults): void {
  if (data.error) {
    console.log(chalk.yellow('⚠️  Vulnerabilities: ') + data.error);
    return;
  }

  const { total, severity } = data;
  
  if (total === 0) {
    console.log(chalk.green('✅ Vulnerabilities: No vulnerabilities found!'));
  } else {
    console.log(chalk.red(`❌ Vulnerabilities: ${total} vulnerability(ies) found`));
    
    if (severity.critical > 0) {
      console.log(chalk.red(`   Critical: ${severity.critical}`));
    }
    if (severity.high > 0) {
      console.log(chalk.yellow(`   High: ${severity.high}`));
    }
    if (severity.moderate > 0) {
      console.log(chalk.yellow(`   Moderate: ${severity.moderate}`));
    }
    if (severity.low > 0) {
      console.log(chalk.gray(`   Low: ${severity.low}`));
    }

    // Show some vulnerabilities
    if (data.vulnerabilities && data.vulnerabilities.length > 0) {
      console.log('\n' + chalk.bold('Top vulnerabilities:'));
      const tableData: string[][] = [
        ['Package', 'Severity', 'Title'],
      ];
      
      data.vulnerabilities.slice(0, 5).forEach(vuln => {
        const severityColor = getSeverityColor(vuln.severity);
        tableData.push([
          vuln.package,
          severityColor(vuln.severity),
          vuln.title.substring(0, 50) + (vuln.title.length > 50 ? '...' : ''),
        ]);
      });
      
      console.log(table(tableData));
    }
  }
  console.log();
}

function formatDeadCode(data: DeadCodeResults): void {
  if (data.error) {
    console.log(chalk.yellow('⚠️  Dead code: ') + data.error);
    return;
  }

  const { unusedFiles, unusedExports, total } = data;
  
  if (total === 0) {
    console.log(chalk.green('✅ Dead code: No dead code detected!'));
  } else {
    console.log(chalk.yellow(`⚠️  Dead code: ${total} item(s) found`));
    
    if (unusedFiles.length > 0) {
      console.log(chalk.yellow(`   Unused files: ${unusedFiles.length}`));
      if (unusedFiles.length <= 5) {
        unusedFiles.forEach(file => {
          console.log(chalk.gray(`     - ${file.file}`));
        });
      } else {
        unusedFiles.slice(0, 5).forEach(file => {
          console.log(chalk.gray(`     - ${file.file}`));
        });
        console.log(chalk.gray(`     ... and ${unusedFiles.length - 5} more file(s)`));
      }
    }
    
    if (unusedExports.length > 0) {
      console.log(chalk.yellow(`   Unused exports: ${unusedExports.length}`));
      if (unusedExports.length <= 5) {
        unusedExports.forEach(exp => {
          console.log(chalk.gray(`     - ${exp.export} in ${exp.file}`));
        });
      }
    }
  }
  console.log();
}

function formatBundleSize(data: BundleSizeResults): void {
  if (data.error) {
    console.log(chalk.yellow('⚠️  Bundle size: ') + data.error);
    return;
  }

  console.log(chalk.blue('📦 Bundle size:'));
  console.log(chalk.white(`   node_modules: ${chalk.bold(data.nodeModulesSize)}`));
  
  if (data.bundleInfo && data.bundleInfo.length > 0) {
    data.bundleInfo.forEach(bundle => {
      console.log(chalk.white(`   ${bundle.directory}: ${chalk.bold(bundle.sizeFormatted)}`));
    });
  }

  if (data.largestPackages && data.largestPackages.length > 0) {
    console.log(chalk.white('\n   Largest packages:'));
    data.largestPackages.slice(0, 5).forEach(pkg => {
      console.log(chalk.gray(`     - ${pkg.name}: ${pkg.sizeFormatted}`));
    });
  }
  console.log();
}

function formatSuggestions(suggestions: Suggestion[]): void {
  console.log(chalk.bold.magenta('💡 Improvement suggestions:\n'));
  
  const highPriority = suggestions.filter(s => s.priority === 'high');
  const mediumPriority = suggestions.filter(s => s.priority === 'medium');
  const lowPriority = suggestions.filter(s => s.priority === 'low');

  [highPriority, mediumPriority, lowPriority].forEach((group, index) => {
    if (group.length === 0) return;
    
    const priorityLabel = ['High', 'Medium', 'Low'][index];
    const priorityColor = [chalk.red, chalk.yellow, chalk.blue][index];
    
    group.forEach(suggestion => {
      console.log(priorityColor(`[${priorityLabel}] ${suggestion.title}`));
      console.log(chalk.white(`   ${suggestion.message}`));
      
      if (suggestion.command) {
        console.log(chalk.cyan(`   Command: ${suggestion.command}`));
      }
      
      if (suggestion.files && suggestion.files.length > 0) {
        console.log(chalk.gray('   Files:'));
        suggestion.files.forEach(file => {
          console.log(chalk.gray(`     - ${file}`));
        });
      }
      
      if (suggestion.packages && suggestion.packages.length > 0) {
        console.log(chalk.gray('   Packages:'));
        suggestion.packages.forEach(pkg => {
          console.log(chalk.gray(`     - ${pkg}`));
        });
      }
      
      console.log();
    });
  });
}

function getSeverityColor(severity: string): (text: string) => string {
  const colors: Record<string, (text: string) => string> = {
    critical: chalk.red,
    high: chalk.yellow,
    moderate: chalk.blue,
    low: chalk.gray,
  };
  return colors[severity] || chalk.white;
}

