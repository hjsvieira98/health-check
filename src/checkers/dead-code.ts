import fs from 'fs-extra';
import path from 'path';
import { glob } from 'glob';
import { DeadCodeResults, UnusedFile, UnusedExport } from '../index';

export async function checkDeadCode(projectPath: string): Promise<DeadCodeResults> {
  const packageJsonPath = path.join(projectPath, 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    return {
      error: 'package.json not found',
      unusedFiles: [],
      unusedExports: [],
      total: 0,
    };
  }

  const packageJson = await fs.readJson(packageJsonPath) as { main?: string };
  const unusedFiles: UnusedFile[] = [];
  const unusedExports: UnusedExport[] = [];
  const entryPoints = packageJson.main || 'index.js';

  // Find files that are not imported
  const jsFiles = await (glob as unknown as (
    pattern: string,
    options?: { cwd?: string; ignore?: string[] }
  ) => Promise<string[]>)('**/*.{js,jsx,ts,tsx}', {
    cwd: projectPath,
    ignore: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/*.test.{js,jsx,ts,tsx}',
      '**/*.spec.{js,jsx,ts,tsx}',
    ],
  });

  // Read all files and find imports
  const allImports = new Set<string>();
  const allFiles = new Map<string, string>();

  for (const file of jsFiles) {
    const filePath = path.join(projectPath, file);
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      allFiles.set(file, content);

      // Extract imports
      const importRegex = /import\s+.*?\s+from\s+['"](.+?)['"]|require\(['"](.+?)['"]\)/g;
      let match;
      while ((match = importRegex.exec(content)) !== null) {
        const importPath = match[1] || match[2];
        // Normalize path
        let normalizedPath = importPath;
        if (importPath.startsWith('.')) {
          normalizedPath = path.resolve(path.dirname(filePath), importPath);
          normalizedPath = path.relative(projectPath, normalizedPath);
        }
        allImports.add(normalizedPath);
      }
    } catch (error) {
      // Ignore read errors
    }
  }

  // Find unimported files (except entry points)
  for (const file of jsFiles) {
    const fileWithoutExt = file.replace(/\.(js|jsx|ts|tsx)$/, '');
    const isEntryPoint = entryPoints && file.includes(entryPoints);
    
    if (!isEntryPoint && !allImports.has(fileWithoutExt) && !allImports.has(file)) {
      // Check if it's not a config file or common utility
      const fileName = path.basename(file);
      if (!fileName.startsWith('.') && !fileName.includes('config')) {
        unusedFiles.push({
          file,
          reason: 'Never imported',
        });
      }
    }
  }

  // Detect unused exports (basic analysis)
  for (const [file, content] of allFiles.entries()) {
    const exportRegex = /export\s+(?:const|function|class|default)\s+(\w+)/g;
    const exports: string[] = [];
    let match;
    while ((match = exportRegex.exec(content)) !== null) {
      exports.push(match[1]);
    }

    // Check if exports are used in other files
    for (const exportName of exports) {
      let isUsed = false;
      for (const [otherFile, otherContent] of allFiles.entries()) {
        if (otherFile !== file && otherContent.includes(exportName)) {
          isUsed = true;
          break;
        }
      }
      if (!isUsed) {
        unusedExports.push({
          file,
          export: exportName,
        });
      }
    }
  }

  return {
    unusedFiles,
    unusedExports,
    total: unusedFiles.length + unusedExports.length,
  };
}

