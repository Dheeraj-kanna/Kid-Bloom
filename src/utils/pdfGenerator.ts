import { ParentUser } from '../types';

export interface PDFReportData {
  user: ParentUser;
  assessmentDate: string;
  speechScore: number;
  behaviourScore: number;
  listeningScore: number;
  pronunciationScore: number;
  confidenceScore: number;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

export function generatePDFReport(data: PDFReportData) {
  const {
    user,
    assessmentDate,
    strengths,
    improvements,
    recommendations
  } = data;

  // Strictly limit max score to 100%
  const speechScore = Math.min(100, Math.max(0, data.speechScore));
  const behaviourScore = Math.min(100, Math.max(0, data.behaviourScore));
  const listeningScore = Math.min(100, Math.max(0, data.listeningScore));
  const pronunciationScore = Math.min(100, Math.max(0, data.pronunciationScore));
  const confidenceScore = Math.min(100, Math.max(0, data.confidenceScore));

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>KidBloom - Growth & Progress Report</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Inter:wght@400;500;600;700&display=swap');
          body {
            font-family: 'Inter', sans-serif;
            margin: 0;
            padding: 40px;
            color: #1e293b;
            background-color: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #10b981;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-family: 'Fredoka', sans-serif;
            font-size: 32px;
            font-weight: 700;
            color: #059669;
            letter-spacing: -0.5px;
          }
          .logo span {
            color: #8b5cf6;
          }
          .tagline {
            font-size: 12px;
            font-weight: 600;
            color: #64748b;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .title {
            font-size: 24px;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 5px;
          }
          .date {
            font-size: 13px;
            color: #64748b;
          }
          .profile-card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 30px;
          }
          .profile-item label {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            color: #64748b;
            display: block;
            margin-bottom: 3px;
          }
          .profile-item span {
            font-size: 15px;
            font-weight: 700;
            color: #0f172a;
          }
          .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 30px;
          }
          .section-card {
            background: #ffffff;
            border: 1px solid #cbd5e1;
            border-radius: 12px;
            padding: 20px;
          }
          .section-title {
            font-size: 16px;
            font-weight: 700;
            color: #0f172a;
            margin-top: 0;
            margin-bottom: 15px;
            display: flex;
            align-items: center;
            gap: 8px;
            border-bottom: 2px solid #f1f5f9;
            padding-bottom: 8px;
          }
          .bar-container {
            margin-bottom: 12px;
          }
          .bar-label {
            display: flex;
            justify-content: space-between;
            font-size: 13px;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .bar-bg {
            height: 10px;
            background: #e2e8f0;
            border-radius: 5px;
            overflow: hidden;
          }
          .bar-fill {
            height: 100%;
            border-radius: 5px;
          }
          .bg-emerald { background-color: #10b981; }
          .bg-sky { background-color: #0284c7; }
          .bg-purple { background-color: #8b5cf6; }
          .bg-amber { background-color: #f59e0b; }
          .bg-rose { background-color: #f43f5e; }

          ul {
            margin: 0;
            padding-left: 20px;
          }
          li {
            font-size: 13px;
            color: #334155;
            margin-bottom: 8px;
            line-height: 1.4;
          }
          .disclaimer {
            margin-top: 40px;
            padding: 15px 20px;
            background-color: #fffbebf5;
            border: 1px solid #fef3c7;
            border-left: 4px solid #f59e0b;
            border-radius: 8px;
            font-size: 11px;
            line-height: 1.5;
            color: #92400e;
          }
          .footer {
            margin-top: 30px;
            text-align: center;
            font-size: 12px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">KidBloom <span>AI</span></div>
            <div class="tagline">Therapy & Growth Monitoring System</div>
          </div>
          <div style="text-align: right;">
            <div class="title">Progress Assessment Report</div>
            <div class="date">Assessment Date: ${assessmentDate}</div>
          </div>
        </div>

        <div class="profile-card">
          <div class="profile-item">
            <label>Child Name</label>
            <span>${user.child.name}</span>
          </div>
          <div class="profile-item">
            <label>Age & Gender</label>
            <span>${user.child.age} Years • ${user.child.gender.toUpperCase()}</span>
          </div>
          <div class="profile-item">
            <label>Parent Name</label>
            <span>${user.parentName}</span>
          </div>
          <div class="profile-item">
            <label>Streak & Stars</label>
            <span>${user.streakCount} Days • ${user.stars} Stars</span>
          </div>
        </div>

        <div class="grid-2">
          <div class="section-card">
            <h3 class="section-title">📊 Core Competency Scores</h3>
            
            <div class="bar-container">
              <div class="bar-label"><span>Speech & Pronunciation</span><span>${speechScore}%</span></div>
              <div class="bar-bg"><div class="bar-fill bg-emerald" style="width: ${speechScore}%;"></div></div>
            </div>

            <div class="bar-container">
              <div class="bar-label"><span>Behavioural Learning</span><span>${behaviourScore}%</span></div>
              <div class="bar-bg"><div class="bar-fill bg-sky" style="width: ${behaviourScore}%;"></div></div>
            </div>

            <div class="bar-container">
              <div class="bar-label"><span>Listening Comprehension</span><span>${listeningScore}%</span></div>
              <div class="bar-bg"><div class="bar-fill bg-purple" style="width: ${listeningScore}%;"></div></div>
            </div>

            <div class="bar-container">
              <div class="bar-label"><span>Pronunciation Accuracy</span><span>${pronunciationScore}%</span></div>
              <div class="bar-bg"><div class="bar-fill bg-amber" style="width: ${pronunciationScore}%;"></div></div>
            </div>

            <div class="bar-container">
              <div class="bar-label"><span>Social Confidence</span><span>${confidenceScore}%</span></div>
              <div class="bar-bg"><div class="bar-fill bg-rose" style="width: ${confidenceScore}%;"></div></div>
            </div>
          </div>

          <div class="section-card">
            <h3 class="section-title">🌟 Key Strengths & Milestones</h3>
            <ul>
              ${strengths.map(s => `<li>${s}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="grid-2">
          <div class="section-card">
            <h3 class="section-title">🎯 Areas Needing Continued Practice</h3>
            <ul>
              ${improvements.map(imp => `<li>${imp}</li>`).join('')}
            </ul>
          </div>

          <div class="section-card">
            <h3 class="section-title">💡 Home Practice Recommendations</h3>
            <ul>
              ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="section-card" style="margin-bottom: 20px;">
          <h3 class="section-title">📝 Parent & AI Summary</h3>
          <p style="font-size: 13px; line-height: 1.6; color: #334155; margin: 0;">
            ${user.child.name} has demonstrated excellent engagement across therapy modules. Daily practice has significantly improved speech clarity and vocabulary recognition. Continued practice with the <em>Advanced Speech & Communication</em> modules will further build social confidence and conversational fluency.
          </p>
        </div>

        <div class="disclaimer">
          <strong>IMPORTANT NOTICE:</strong> This report is intended for parents to share with healthcare professionals if they choose. Avoid presenting it as a clinical diagnosis or official medical assessment.
        </div>

        <div class="footer">
          Generated automatically by KidBloom AI Learning World • Confidential Progress Document
        </div>
      </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  }
}
