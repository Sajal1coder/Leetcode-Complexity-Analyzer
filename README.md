# LeetCode Code Analyzer

A Chrome extension that helps you analyze the time and space complexity of your LeetCode solutions directly in the browser using Tree-sitter.

## Features

- 🔍 Analyzes time and space complexity of your code
- 🚀 Supports multiple programming languages (Python, Java, C++)
- 🎯 Works directly on LeetCode's coding interface
- 📊 Displays detailed analysis results in a clean modal
- ⚡ Lightweight and easy to use

## Installation

### From Chrome Web Store
*(Coming soon)*

### Manual Installation
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in the top-right corner)
4. Click "Load unpacked" and select the extension directory
5. The extension should now be installed and active

## How to Use

1. Open any coding problem on [LeetCode](https://leetcode.com/)
2. Write or paste your solution in the code editor
3. Click the "Analyze" button that appears in the top-right corner of the editor
4. Wait for the analysis to complete (usually takes a few seconds)
5. View the detailed complexity analysis in the popup

## Supported Languages

- Python
- Java
- C++

## How It Works

The extension uses Tree-sitter to parse your code and analyze its structure to determine time and space complexity. It works by:

1. Extracting your code from LeetCode's editor
2. Detecting the programming language
3. Parsing the code into an abstract syntax tree (AST)
4. Analyzing the AST to determine complexity
5. Displaying the results in an easy-to-read format

## Development

### Prerequisites

- Google Chrome (latest version)
- Node.js (for development)

### Building

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Load the `dist` directory as an unpacked extension in Chrome

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you find this extension helpful, consider giving it a ⭐️ on GitHub!
