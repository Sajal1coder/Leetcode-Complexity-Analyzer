// Gemini-based Code Analyzer (Backend Proxy Approach)
class CodeAnalyzer {
    constructor() {
        this.backendUrl = 'https://gemini-backdoor-production.up.railway.app/analyze'; // ✅ Change to deployed backend in prod
    }

    async analyzeCode(code, language) {
        try {
            const response = await fetch(this.backendUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code, language })
            });

            if (!response.ok) {
                throw new Error(`Backend error: ${response.status}`);
            }

            const data = await response.json();

            // ✅ Extract text from Gemini structure
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (!text) throw new Error('Empty Gemini response');

            // ✅ Remove ```json fences & parse
            const cleanText = text.replace(/```json|```/gi, '').trim();

            let parsed;
            try {
                parsed = JSON.parse(cleanText);
            } catch (err) {
                console.error('Failed to parse Gemini JSON:', cleanText);
                parsed = {
                    timeComplexity: 'Unknown',
                    spaceComplexity: 'Unknown',
                    explanation: 'Parsing failed. Raw output: ' + cleanText
                };
            }

            return parsed;

        } catch (error) {
            console.error('Backend analysis failed:', error);
            return {
                timeComplexity: 'Unknown',
                spaceComplexity: 'Unknown',
                explanation: 'Failed to connect to backend.'
            };
        }
    }
}

// Singleton export
const codeAnalyzer = new CodeAnalyzer();
export { codeAnalyzer as default };
