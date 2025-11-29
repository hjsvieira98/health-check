#!/usr/bin/env node

import { program } from 'commander';
import path from 'path';
import { runHealthCheck } from './index';

program
  .name('npm-health-check')
  .description('Project health checker')
  .version('1.0.0')
  .option('-p, --path <path>', 'Project path (default: current directory)', process.cwd())
  .option('--skip-vulnerabilities', 'Skip vulnerability check')
  .option('--skip-dead-code', 'Skip dead code detection')
  .option('--skip-bundle-size', 'Skip bundle size check')
  .option('--json', 'Output in JSON format')
  .parse(process.argv);

const options = program.opts();

async function main() {
  try {
    const projectPath = path.resolve(options.path as string);
    const config = {
      skipVulnerabilities: options.skipVulnerabilities || false,
      skipDeadCode: options.skipDeadCode || false,
      skipBundleSize: options.skipBundleSize || false,
      json: options.json || false,
    };

    await runHealthCheck(projectPath, config);
  } catch (error) {
    const err = error as Error;
    console.error('Error running health check:', err.message);
    process.exit(1);
  }
}

main();

