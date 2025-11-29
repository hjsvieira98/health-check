import fs from 'fs-extra';
import path from 'path';
import { BundleSizeResults, PackageSize, BundleInfo, BundleRecommendation } from '../index';

export async function checkBundleSize(projectPath: string): Promise<BundleSizeResults> {
  const packageJsonPath = path.join(projectPath, 'package.json');
  
  if (!fs.existsSync(packageJsonPath)) {
    return {
      error: 'package.json not found',
      nodeModulesSize: '0 B',
      nodeModulesSizeBytes: 0,
      largestPackages: [],
      bundleInfo: [],
      recommendations: [],
    };
  }

  const nodeModulesPath = path.join(projectPath, 'node_modules');
  
  let totalSize = 0;
  const packageSizes: PackageSize[] = [];

  // Calculate node_modules size
  if (fs.existsSync(nodeModulesPath)) {
    totalSize = await calculateDirectorySize(nodeModulesPath);
  }

  // Find largest packages
  if (fs.existsSync(nodeModulesPath)) {
    const packages = fs.readdirSync(nodeModulesPath).filter(p => !p.startsWith('.'));
    
    for (const pkg of packages) {
      const pkgPath = path.join(nodeModulesPath, pkg);
      if (fs.statSync(pkgPath).isDirectory()) {
        try {
          const size = await calculateDirectorySize(pkgPath);
          packageSizes.push({
            name: pkg,
            size,
            sizeFormatted: formatSize(size),
          });
        } catch (error) {
          // Ignore errors
        }
      }
    }
  }

  // Sort by size
  packageSizes.sort((a, b) => b.size - a.size);

  // Check for build bundles
  const buildDirs = ['dist', 'build', 'out'];
  const bundleInfo: BundleInfo[] = [];

  for (const dir of buildDirs) {
    const buildPath = path.join(projectPath, dir);
    if (fs.existsSync(buildPath)) {
      const size = await calculateDirectorySize(buildPath);
      bundleInfo.push({
        directory: dir,
        size,
        sizeFormatted: formatSize(size),
      });
    }
  }

  return {
    nodeModulesSize: formatSize(totalSize),
    nodeModulesSizeBytes: totalSize,
    largestPackages: packageSizes.slice(0, 10),
    bundleInfo,
    recommendations: generateBundleRecommendations(totalSize, packageSizes),
  };
}

async function calculateDirectorySize(dirPath: string): Promise<number> {
  let totalSize = 0;
  
  try {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      const itemPath = path.join(dirPath, item);
      const stats = fs.statSync(itemPath);
      
      if (stats.isDirectory()) {
        totalSize += await calculateDirectorySize(itemPath);
      } else {
        totalSize += stats.size;
      }
    }
  } catch (error) {
    // Ignore access errors
  }
  
  return totalSize;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function generateBundleRecommendations(
  totalSize: number,
  packageSizes: PackageSize[]
): BundleRecommendation[] {
  const recommendations: BundleRecommendation[] = [];
  const sizeInMB = totalSize / (1024 * 1024);

  if (sizeInMB > 500) {
    recommendations.push({
      type: 'warning',
      message: `node_modules is very large (${formatSize(totalSize)}). Consider using lighter dependencies or code splitting.`,
    });
  }

  const veryLargePackages = packageSizes.filter(p => p.size > 50 * 1024 * 1024); // > 50MB
  if (veryLargePackages.length > 0) {
    recommendations.push({
      type: 'info',
      message: `Found ${veryLargePackages.length} very large packages. Consider lighter alternatives.`,
      packages: veryLargePackages.slice(0, 5).map(p => p.name),
    });
  }

  return recommendations;
}

