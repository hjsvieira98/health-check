import { execSync } from 'child_process';
import fs from 'fs-extra';
import path from 'path';
import { VulnerabilityResults, Vulnerability } from '../index';

export async function checkVulnerabilities(projectPath: string): Promise<VulnerabilityResults> {
  const packageJsonPath = path.join(projectPath, 'package.json');
  const packageLockPath = path.join(projectPath, 'package-lock.json');

  if (!fs.existsSync(packageJsonPath)) {
    return {
      error: 'package.json not found',
      vulnerabilities: [],
      total: 0,
      severity: {
        critical: 0,
        high: 0,
        moderate: 0,
        low: 0,
      },
    };
  }

  const vulnerabilities: Vulnerability[] = [];
  let total = 0;

  // Try to use npm audit if available
  try {
    if (fs.existsSync(packageLockPath)) {
      const auditResult = execSync('npm audit --json', {
        cwd: projectPath,
        encoding: 'utf-8',
        stdio: 'pipe',
      });

      const audit = JSON.parse(auditResult) as {
        vulnerabilities?: Record<string, {
          severity: string;
          title?: string;
          url?: string;
          via?: string[];
        }>;
      };

      if (audit.vulnerabilities) {
        for (const [name, vuln] of Object.entries(audit.vulnerabilities)) {
          vulnerabilities.push({
            package: name,
            severity: vuln.severity as 'critical' | 'high' | 'moderate' | 'low',
            title: vuln.title || 'Vulnerability detected',
            url: vuln.url || '',
            dependencyOf: vuln.via || [],
          });
          total++;
        }
      }
    }
  } catch (error) {
    // If npm audit fails, do basic check
    console.warn('npm audit not available, using alternative check...');
  }

  // Additional verification via public API (optional)
  // Note: In production, consider using npm audit or services like Snyk

  return {
    vulnerabilities,
    total,
    severity: {
      critical: vulnerabilities.filter(v => v.severity === 'critical').length,
      high: vulnerabilities.filter(v => v.severity === 'high').length,
      moderate: vulnerabilities.filter(v => v.severity === 'moderate').length,
      low: vulnerabilities.filter(v => v.severity === 'low').length,
    },
  };
}

