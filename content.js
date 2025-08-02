// =========================
// 🚀 Utility Functions
// =========================

// Get code from LeetCode editor
function getCode() {
    const codeLines = Array.from(document.querySelectorAll('.view-line'))
        .map(line => line.textContent)
        .join('\n');
    return codeLines || '// No code found';
}

// Detect programming language from UI
function detectLanguage() {
    const langButton = document.querySelector('button[data-cy="lang-select"]');
    if (langButton) {
        const lang = langButton.textContent.trim().toLowerCase();
        if (lang.includes('python')) return 'python';
        if (lang.includes('java')) return 'java';
        if (lang.includes('c++') || lang.includes('cpp')) return 'cpp';
        if (lang.includes('javascript') || lang.includes('js')) return 'javascript';
    }
    return 'javascript'; // Default fallback
}

// Wait for DOM ready
function onDOMReady(callback) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', callback);
    } else {
        callback();
    }
}

// =========================
// 🎨 Global Styles (Button, Loader, Animations)
// =========================
function addGlobalStyles() {
    const style = document.createElement('style');
    style.textContent = `
        /* Floating Button */
        #complexity-analyzer-btn {
            position: fixed;
            top: 50%;
            right: 20px;
            transform: translateY(-50%);
            z-index: 10000;
            width: 56px;
            height: 56px;
            background: rgba(0,0,0,0.7); /* Solid dark button */
            border: none;
            border-radius: 50%;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 4px 20px rgba(0,0,0,0.25);
            transition: all 0.25s ease;
        }
        #complexity-analyzer-btn:hover {
            background: rgba(0,0,0,0.85);
            transform: translateY(-50%) scale(1.08);
        }
        #complexity-analyzer-btn:active {
            transform: translateY(-50%) scale(0.95);
        }

        /* Icon inside button */
        #complexity-analyzer-btn img {
            width: 24px;
            height: 24px;
            object-fit: contain;
            pointer-events: none;
        }

        /* Tooltip */
        #complexity-analyzer-btn::before {
            content: attr(data-tooltip);
            position: absolute;
            right: 70px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(0,0,0,0.75);
            color: white;
            padding: 6px 10px;
            border-radius: 6px;
            opacity: 0;
            transition: opacity 0.3s ease;
            white-space: nowrap;
        }
        #complexity-analyzer-btn:hover::before {
            opacity: 1;
        }

        /* Backdrop (NO BLUR) */
        .complexity-backdrop {
            position: fixed;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); /* Only dark overlay */
            z-index: 10001;
            animation: fadeIn 0.3s ease;
        }

        /* Loader Modal */
        #analysis-loader, .analysis-modal {
            position: fixed;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            background: #fff;
            padding: 32px;
            border-radius: 16px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.15);
            z-index: 10002;
            animation: scaleIn 0.3s ease;
        }

        /* Animations */
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; } }
        @keyframes scaleIn { from { opacity: 0; transform: translate(-50%, -50%) scale(0.8); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
        @keyframes spin { to { transform: rotate(360deg); } }
    `;
    document.head.appendChild(style);
}

// =========================
// 🖱️ Button Injection
// =========================
let button = null;
function createButton() {
    if (button && document.body.contains(button)) return button;

    button = document.createElement('button');
    button.id = 'complexity-analyzer-btn';
    button.setAttribute('data-tooltip', 'Analyze Complexity');

    const icon = document.createElement('img');
    icon.src = chrome.runtime.getURL('black128.png');
    icon.alt = 'Analyze';
    icon.onerror = () => {
        icon.remove();
        button.innerHTML = '⚡';
    };
    button.appendChild(icon);

    button.onclick = handleAnalyzeClick;
    return button;
}

function injectButton() {
    if (!document.getElementById('complexity-analyzer-btn')) {
        document.body.appendChild(createButton());
    }
}

// =========================
// 🔄 Loader Modal
// =========================
function showLoader() {
    createBackdrop();
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#ffffff' : '#000000';
    const bgColor = isDark ? '#1a1a1a' : '#ffffff';
    const borderColor = isDark ? '#444' : '#f3f3f3';
    
    const loaderDiv = document.createElement('div');
    loaderDiv.id = 'analysis-loader';
    loaderDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${bgColor};
        padding: 20px 30px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 10002;
        text-align: center;
    `;
    
    loaderDiv.innerHTML = `
        <div style="
            border: 4px solid ${borderColor};
            border-top: 4px solid #1a73e8;
            border-radius: 50%;
            width: 50px;
            height: 50px;
            margin: 0 auto 15px;
            animation: spin 1s linear infinite;
        "></div>
        <p style="margin: 0; font-weight: 600; color: ${textColor};">Analyzing...</p>
    `;
    
    document.body.appendChild(loaderDiv);
}
function removeLoader(callback) {
    const loader = document.getElementById('analysis-loader');
    if (loader) {
        loader.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => loader.remove(), 300);
    }
    if (callback) callback();
}

// =========================
// 📊 Analysis Result Modal
// =========================
function createBackdrop() {
    if (!document.querySelector('.complexity-backdrop')) {
        const backdrop = document.createElement('div');
        backdrop.className = 'complexity-backdrop';
        backdrop.onclick = closeModals;
        document.body.appendChild(backdrop);
    }
}

function closeModals() {
    // Remove all modal and backdrop elements
    document.querySelectorAll('.complexity-backdrop, .analysis-modal').forEach(el => el.remove());
    
    // Restore body styles
    document.body.style.overflow = '';
    document.body.style.position = '';
    
    // Force reflow/repaint to ensure styles are applied
    document.body.style.display = 'none';
    document.body.offsetHeight; // Trigger reflow
    document.body.style.display = '';
}

function showAnalysisResults(result) {
    const isDark = document.documentElement.classList.contains('dark');
    const bgColor = isDark ? '#000000' : '#ffffff';
    const textColor = isDark ? '#ffffff' : '#000000';

    removeLoader();

    const resultDiv = document.createElement('div');
    resultDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${bgColor};
        color: ${textColor};
        padding: 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
        z-index: 10002;
        width: 90%;
        max-width: 500px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    resultDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="margin: 0; font-size: 20px; font-weight: 700;">Complexity Analysis</h3>
            <button id="close-analysis" style="background: none; border: none; font-size: 22px; cursor: pointer; color: ${textColor};">×</button>
        </div>
        <div style="margin-bottom: 12px; padding: 14px; background: ${isDark ? '#111' : '#f8f9ff'}; border-radius: 8px; border-left: 4px solid #1a73e8;">
            <div style="font-weight: 600; margin-bottom: 4px;">⏱️ Time Complexity</div>
            <div style="color: #1a73e8; font-size: 18px; font-weight: 600;">${result.timeComplexity || 'N/A'}</div>
        </div>
        <div style="margin-bottom: 12px; padding: 14px; background: ${isDark ? '#112' : '#f0fff4'}; border-radius: 8px; border-left: 4px solid #28a745;">
            <div style="font-weight: 600; margin-bottom: 4px;">💾 Space Complexity</div>
            <div style="color: #28a745; font-size: 18px; font-weight: 600;">${result.spaceComplexity || 'N/A'}</div>
        </div>
        <div style="padding: 14px; background: ${isDark ? '#111' : '#f8f9fa'}; border-radius: 8px;">
            <div style="font-weight: 600; margin-bottom: 6px;">📝 Explanation</div>
            <div style="font-size: 13px; line-height: 1.4;">${result.explanation || 'No explanation available.'}</div>
        </div>
    `;

    // Add analysis-modal class for consistent modal handling
    resultDiv.classList.add('analysis-modal');
    
    // Create backdrop using the centralized function
    createBackdrop();
    
    // Add the result div to the body
    document.body.appendChild(resultDiv);
    
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    
    // Set up close handlers
    document.getElementById('close-analysis').onclick = closeModals;
    document.querySelector('.complexity-backdrop').onclick = closeModals;
}


// =========================
// ⚠️ Error Toast
// =========================
function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: fixed; top: 30px; right: 30px;
        background: linear-gradient(135deg,#dc3545,#c82333);
        color:white; padding:14px 18px; border-radius:8px;
        z-index:10003; font-size:14px; box-shadow:0 8px 16px rgba(220,53,69,0.3);
        animation: slideInRight 0.3s ease;
    `;
    errorDiv.innerHTML = `⚠️ ${message}`;
    document.body.appendChild(errorDiv);
    setTimeout(() => errorDiv.remove(), 4000);
}

// =========================
// ▶️ Handle Button Click
// =========================
async function handleAnalyzeClick() {
    showLoader();
    const btn = document.getElementById('complexity-analyzer-btn');
    btn.disabled = true;
    try {
        const { default: codeAnalyzer } = await import(chrome.runtime.getURL('analyzer.js'));
        const result = await codeAnalyzer.analyzeCode(getCode(), detectLanguage());
        showAnalysisResults(result);
    } catch (err) {
        console.error(err);
        removeLoader();
        showErrorMessage('Error analyzing code.');
    } finally {
        btn.disabled = false;
    }
}

// =========================
// 🚀 Init
// =========================
function init() {
    addGlobalStyles();
    injectButton();

    new MutationObserver(() => {
        if (!document.getElementById('complexity-analyzer-btn')) injectButton();
    }).observe(document.body, { childList: true, subtree: true });
}

onDOMReady(init);
