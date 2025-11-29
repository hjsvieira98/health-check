# npm-health-check

🔍 **Project health checker** - A complete CLI tool to analyze your Node.js project health with a single command.

## ✨ Features

- 🔒 **Vulnerability detection** - Identifies vulnerable dependencies using `npm audit`
- 🧹 **Dead code detection** - Finds unused files and exports
- 📦 **Bundle size analysis** - Checks `node_modules` and build bundle sizes
- 💡 **Improvement suggestions** - Automatic recommendations based on results

## 🚀 Installation

```bash
npm install -g npm-health-check
```

Or use with `npx` without installing:

```bash
npx npm-health-check
```

## 📖 Usage

### Basic usage

```bash
npm-health-check
```

Or use the short alias:

```bash
nhc
```

### Options

```bash
npm-health-check [options]

Options:
  -p, --path <path>              Project path (default: current directory)
  --skip-vulnerabilities         Skip vulnerability check
  --skip-dead-code               Skip dead code detection
  --skip-bundle-size             Skip bundle size check
  --json                         Output in JSON format
  -V, --version                  Show version
  -h, --help                     Show help
```

### Examples

```bash
# Check current project
npm-health-check

# Check specific project
npm-health-check -p ./my-project

# Only check vulnerabilities
npm-health-check --skip-dead-code --skip-bundle-size

# JSON output for integration with other tools
npm-health-check --json > report.json
```

## 📊 Example Output

```
═══════════════════════════════════════════════════
          PROJECT HEALTH REPORT
═══════════════════════════════════════════════════

❌ Vulnerabilities: 3 vulnerability(ies) found
   Critical: 1
   High: 2

✅ Dead code: No dead code detected!

📦 Bundle size:
   node_modules: 245.3 MB
   dist: 2.1 MB

💡 Improvement suggestions:

[High] Critical vulnerabilities detected
   Found 1 critical vulnerabilities. Run 'npm audit fix' to automatically fix them.
   Command: npm audit fix

[Medium] node_modules is very large (245.3 MB). Consider using lighter dependencies or code splitting.
```

## 🛠️ Development

### Local installation

```bash
git clone https://github.com/yourusername/npm-health-check.git
cd npm-health-check
npm install
```

### Build

```bash
npm run build
```

### Run locally

```bash
npm start
```

Or in development mode:

```bash
npm run dev
```

### Tests

```bash
npm test
```

## 📝 How it works

### 1. Vulnerability Detection
- Uses `npm audit` to check for known vulnerabilities
- Classifies by severity (critical, high, moderate, low)
- Provides links for more information

### 2. Dead Code Detection
- Analyzes imports and exports in all JavaScript/TypeScript files
- Identifies never imported files
- Detects unused exports

### 3. Bundle Size Analysis
- Calculates total size of `node_modules`
- Identifies largest packages
- Checks build directory sizes (dist, build, out)

### 4. Improvement Suggestions
- Generates recommendations based on results
- Prioritizes suggestions by importance
- Provides ready-to-run commands

## 🏗️ Built with TypeScript

This project is built with TypeScript for better type safety and developer experience.

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the project
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [npm](https://www.npmjs.com/) - Package manager
- [chalk](https://github.com/chalk/chalk) - Terminal colors
- [ora](https://github.com/sindresorhus/ora) - Elegant spinners
- [commander](https://github.com/tj/commander.js) - CLI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety

## 📧 Contact

If you have questions or suggestions, open an issue on GitHub.

---

Made with ❤️ for the Node.js community
