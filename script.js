// script.js - Lee Pharm Core Logic

// API Configuration (Simulated for demonstration)
const API_KEY = "sk-lee-pharm-ai-pharmacist-2026"; // Mock API Key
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
    
    // Update Text Content using translations from i18n.js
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
    // Also update API status text if it has been set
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
        // Simulating an API check by waiting 1 second
        await new Promise(resolve => setTimeout(resolve, 1000));
        // On success:
        apiStatus.textContent = getTranslation(currentLang, 'apiCheckSuccess');
        apiStatus.className = 'status-ok';
    } catch (error) {
        // On failure:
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

    // Show Loading
    analyzeBtn.disabled = true;
    loadingArea.classList.remove('hidden');
    resultArea.classList.add('hidden');
    
    try {
        const response = await callPharmacistAPI(symptoms, meds, supps);
        renderResult(response);
        resultArea.classList.remove('hidden');
    } catch (error) {
        console.error("Analysis Error:", error);
        alert(getTranslation(currentLang, 'networkError'));
    } finally {
        // Hide loading
        analyzeBtn.disabled = false;
        loadingArea.classList.add('hidden');
    }
});

// Mock API Call to simulate AI response
async function callPharmacistAPI(symptoms, meds, supps) {
    console.log("Calling Mock API with:", { symptoms, meds, supps });
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    // This is where you would construct the real prompt for the LLM
    const prompt = `
[현재 증상/목표]: ${symptoms}
[복용 중인 처방약]: ${meds}
[복용 예정/진행 중인 영양제]: ${supps}

위 정보를 바탕으로, 아래 형식에 맞춰 분석 결과를 생성해줘.

🟢 [상태 요약]
⚠️ [주의 및 부작용 (기전 분석)]
✅ [리약사의 맞춤 섭취 설계]
💡 [목표 달성을 위한 권고사항]
`;

    console.log("Generated Prompt:", prompt);

    // --- Mock AI Logic --- 
    let status = 'safe';
    let summary, caution, guide, advice;

    const lowerMeds = meds.toLowerCase();
    const lowerSupps = supps.toLowerCase();

    if (lowerMeds.includes('와파린') || lowerMeds.includes('warfarin')) {
        if (lowerSupps.includes('오메가') || lowerSupps.includes('omega-3') || lowerSupps.includes('비타민k') || lowerSupps.includes('vitamin k')) {
            status = 'danger';
        }
    }
    else if (lowerMeds.includes('혈압') || lowerMeds.includes('blood pressure')) {
         if (lowerSupps.includes('홍삼') || lowerSupps.includes('ginseng') || lowerSupps.includes('감초') || lowerSupps.includes('licorice')) {
            status = 'caution';
        }
    }

    switch(status) {
        case 'danger':
            summary = "심각한 상호작용 위험이 감지되었습니다.";
            caution = "와파린과 같은 항응고제와 오메가3, 비타민K를 함께 복용하면 출혈 위험이 크게 증가할 수 있습니다. 이는 혈액 응고 과정에 서로 영향을 주기 때문입니다. 즉시 의사 또는 약사와 상담하여 복용 여부를 결정해야 합니다.";
            guide = "임의로 복용을 중단하거나 시작하지 마시고, 반드시 전문가의 지시에 따라주세요.";
            advice = "현재 조합은 매우 위험하므로, 생활 습관 교정 이전에 약물 상호작용 문제를 먼저 해결해야 합니다.";
            break;
        case 'caution':
            summary = "주의가 필요한 조합이 포함되어 있습니다.";
            caution = "고혈압 환자가 홍삼이나 감초를 섭취할 경우, 혈압이 상승할 수 있습니다. 이는 해당 성분들이 체내 나트륨과 수분 배출에 영향을 주어 혈압약의 효과를 방해할 수 있기 때문입니다. 주기적으로 혈압을 측정하며 변화를 관찰하세요.";
            guide = "아침 식후: 영양제 (홍삼 등)\n점심 식후: 처방약 (혈압약)\n*서로 최소 4시간 간격을 두는 것을 권장합니다.";
            advice = "저염식 식단을 유지하고, 꾸준한 유산소 운동(걷기, 조깅 등)을 병행하는 것이 혈압 관리에 큰 도움이 됩니다.";
            break;
        default: // safe
            summary = "현재 조합은 대체로 안전해 보입니다.";
            caution = "현재 AI 데이터 상 명확한 상호작용은 확인되지 않으나, 새로운 약이나 영양제를 추가할 때는 항상 주의 깊은 관찰이 필요합니다. 위장 장애 예방을 위해 모든 약과 영양제는 식사 후에 섭취하는 것을 권장합니다.";
            guide = "아침 식후: 비타민C, 유산균\n점심 식후: 처방약 (해당 시)\n저녁 식후: 오메가3, 마그네슘";
            advice = "피로 회복과 눈 건조 개선을 위해, 하루 7시간 이상 충분한 수면을 취하고, 1시간에 5분씩은 눈을 감고 휴식하는 습관을 들이는 것이 좋습니다.";
            break;
    }

    return { status, summary, caution, guide, advice };
}

function renderResult(data) {
    const statusText = getTranslation(currentLang, data.status);
    const statusClass = `status-${data.status}`;
    const badgeClass = `bg-${data.status}`;

    // Using the keys from the translation file for titles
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

// PDF Download Functionality
downloadBtn.addEventListener('click', () => {
    const element = document.getElementById('report-content');
    const opt = {
        margin:       1,
        filename:     'LeePharm_Analysis_Report.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    // To ensure the report title is included in the PDF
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
