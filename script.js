// script.js - Lee Pharm Core Logic with Google Gemini AI Integration

// API Configuration
const GEMINI_API_KEY = "AIzaSyDBWgYUdSXMvM0Xu1YhdG4aTIci6eVj3mE";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

let currentLang = 'ko';

// DOM Elements
const langSelect = document.getElementById('lang-select');
const analyzeBtn = document.getElementById('analyze-btn');
const loadingArea = document.getElementById('loading-area');
const resultArea = document.getElementById('result-area');
const reportContent = document.getElementById('report-content');
const downloadBtn = document.getElementById('download-btn');
const apiStatus = document.getElementById('api-status');

// Inputs
const symptomsInput = document.getElementById('symptoms');
const medsInput = document.getElementById('meds');
const suppsInput = document.getElementById('supps');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateLanguage('ko');
    checkApiConnection();
});

// Language Switcher
langSelect.addEventListener('change', (e) => {
    updateLanguage(e.target.value);
});

function updateLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    
    document.getElementById('app-title').textContent = getTranslation(lang, 'title');
    document.getElementById('app-subtitle').textContent = getTranslation(lang, 'subtitle');
    document.getElementById('label-symptoms').textContent = getTranslation(lang, 'symptomsLabel');
    symptomsInput.placeholder = getTranslation(lang, 'symptomsPlaceholder');
    document.getElementById('label-meds').textContent = getTranslation(lang, 'medsLabel');
    medsInput.placeholder = getTranslation(lang, 'medsPlaceholder');
    document.getElementById('label-supps').textContent = getTranslation(lang, 'suppsLabel');
    suppsInput.placeholder = getTranslation(lang, 'suppsPlaceholder');
    analyzeBtn.textContent = getTranslation(lang, 'analyzeBtn');
    document.getElementById('loading-text').textContent = getTranslation(lang, 'analyzing');
    downloadBtn.textContent = getTranslation(lang, 'downloadPdf');
    
    if (apiStatus.classList.contains('status-ok')) {
        apiStatus.textContent = getTranslation(lang, 'apiCheckSuccess');
    } else if (apiStatus.classList.contains('status-err')) {
        apiStatus.textContent = getTranslation(lang, 'apiCheckFail');
    }
}

// API Connection Check
async function checkApiConnection() {
    apiStatus.textContent = "API 연결 확인 중...";
    try {
        // Test Gemini API with a simple request
        const response = await fetch(GEMINI_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: "API Check" }] }] })
        });
        
        if (response.ok) {
            apiStatus.textContent = getTranslation(currentLang, 'apiCheckSuccess');
            apiStatus.className = 'status-ok';
        } else {
            throw new Error("API Key Error");
        }
    } catch (error) {
        apiStatus.textContent = getTranslation(currentLang, 'apiCheckFail');
        apiStatus.className = 'status-err';
    }
}

// Analysis Logic
analyzeBtn.addEventListener('click', async () => {
    const symptoms = symptomsInput.value.trim();
    const meds = medsInput.value.trim();
    const supps = suppsInput.value.trim();

    if (!symptoms && !meds && !supps) {
        alert("분석할 정보를 하나 이상 입력해 주세요.");
        return;
    }

    analyzeBtn.disabled = true;
    loadingArea.classList.remove('hidden');
    resultArea.classList.add('hidden');
    
    try {
        const response = await callGeminiAPI(symptoms, meds, supps);
        renderResult(response);
        resultArea.classList.remove('hidden');
    } catch (error) {
        console.error("Analysis Error:", error);
        alert(getTranslation(currentLang, 'networkError'));
    } finally {
        analyzeBtn.disabled = false;
        loadingArea.classList.add('hidden');
    }
});

async function callGeminiAPI(symptoms, meds, supps) {
    // Language-specific instructions
    const langInstructions = {
        ko: "답변은 반드시 한국어로 작성하세요.",
        en: "Answer must be in English.",
        ja: "回答は必ず日本語で作成してください。",
        zh: "回答必须使用中文。",
        vi: "Câu trả lời phải bằng tiếng Việt."
    };

    const prompt = `
당신은 전 연령층을 위한 맞춤형 영양제 및 약물 분석 서비스 '리약사(Lee Pharm)'의 수석 AI 약사입니다.
${langInstructions[currentLang] || langInstructions['ko']}

[입력 데이터]
- 현재 증상/목표: ${symptoms || '정보 없음'}
- 복용 중인 처방약: ${meds || '정보 없음'}
- 복용 예정/진행 중인 영양제: ${supps || '정보 없음'}

[핵심 원칙]
1. 안전 최우선: 심각한 부작용이나 금기 사항이 있다면 가장 먼저 강력하게 경고하고 의사/약사 상담을 권고하세요.
2. 쉬운 설명: 어려운 의학 용어 대신 초등학생도 이해할 수 있는 일상 용어로 풀어서 설명하세요.
3. 환각 방지: 확실하지 않은 상호작용에 대해서는 "현재 AI 데이터 상 명확한 상호작용은 확인되지 않으나, 주의 깊은 관찰이 필요합니다"라고 답하세요. 진단이나 처방을 내리지 마세요.

[출력 형식 - JSON]
반드시 아래 키값을 가진 JSON 형식으로만 답변하세요. 다른 텍스트는 포함하지 마세요.
{
  "status": "safe" 또는 "caution" 또는 "danger",
  "summary": "상태 요약 한 줄",
  "caution": "주의 및 부작용 상세 설명",
  "guide": "아침/점심/저녁 식전/식후 구체적인 타임라인",
  "advice": "생활 습관 및 추가 권고사항"
}
`;

    const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.2,
                topP: 0.8,
                topK: 40,
                maxOutputTokens: 1024,
            }
        })
    });

    if (!response.ok) throw new Error("Gemini API Error");

    const data = await response.json();
    let textResponse = data.candidates[0].content.parts[0].text;
    
    // Clean JSON string if AI includes markdown code blocks
    textResponse = textResponse.replace(/```json|```/g, "").trim();
    
    try {
        return JSON.parse(textResponse);
    } catch (e) {
        console.error("JSON Parse Error", textResponse);
        // Fallback in case of parsing error
        return {
            status: "caution",
            summary: "분석 중 오류가 발생했습니다.",
            caution: "AI의 답변 형식이 올바르지 않습니다. 다시 시도해 주세요.",
            guide: "데이터를 다시 확인해 주세요.",
            advice: "문제가 지속되면 관리자에게 문의하세요."
        };
    }
}

function renderResult(data) {
    const statusText = getTranslation(currentLang, data.status);
    const statusClass = `status-${data.status}`;
    const badgeClass = `bg-${data.status}`;

    const summaryTitle = getTranslation(currentLang, 'resultSummary');
    const cautionTitle = getTranslation(currentLang, 'resultCaution');
    const guideTitle = getTranslation(currentLang, 'resultGuide');
    const adviceTitle = getTranslation(currentLang, 'resultAdvice');

    reportContent.innerHTML = `
        <div class="report-card ${statusClass}">
            <div class="result-section">
                <h3>🟢 ${summaryTitle}</h3>
                <p><span class="status-badge ${badgeClass}">${statusText}</span>: <strong>${data.summary}</strong></p>
            </div>

            <div class="result-section">
                <h3>⚠️ ${cautionTitle}</h3>
                <p>${data.caution}</p>
            </div>

            <div class="result-section">
                <h3>✅ ${guideTitle}</h3>
                <p>${data.guide}</p>
            </div>

            <div class="result-section">
                <h3>💡 ${adviceTitle}</h3>
                <p>${data.advice}</p>
            </div>
        </div>
    `;
}

// PDF Download
downloadBtn.addEventListener('click', () => {
    const element = document.getElementById('report-content');
    const opt = {
        margin:       1,
        filename:     'LeePharm_Analysis_Report.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    const reportContainer = document.createElement('div');
    const titleElement = document.createElement('h1');
    titleElement.style.textAlign = 'center';
    titleElement.style.color = '#1b5e20';
    titleElement.style.marginBottom = '2rem';
    titleElement.textContent = getTranslation(currentLang, 'title');
    reportContainer.appendChild(titleElement);
    reportContainer.appendChild(element.cloneNode(true));

    html2pdf().set(opt).from(reportContainer).save();
});
