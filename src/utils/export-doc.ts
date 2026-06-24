/**
 * Word Document Export Utility
 * Generates a .doc file from session data using HTML-to-DOC format
 * (Word natively opens HTML files saved as .doc with full formatting)
 */

import type {
  CaseContent,
  Member,
  Message,
  EvaluationReport,
  PersonalityProfile,
} from '@/types';

export interface ExportData {
  currentCase: CaseContent | null;
  members: Member[];
  memberProfiles: PersonalityProfile[];
  messages: Message[];
  evaluation: EvaluationReport | null;
  language: 'zh' | 'en';
  sessionId: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMessageContent(content: string): string {
  return escapeHtml(content)
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
}

function getScoreColor(score: number): string {
  if (score >= 80) return '#16A34A';
  if (score >= 60) return '#D97706';
  return '#DC2626';
}

function getScoreLabel(score: number, isZh: boolean): string {
  if (score >= 90) return isZh ? '优秀' : 'Excellent';
  if (score >= 80) return isZh ? '良好' : 'Good';
  if (score >= 70) return isZh ? '中等' : 'Fair';
  if (score >= 60) return isZh ? '及格' : 'Pass';
  return isZh ? '需改进' : 'Needs Improvement';
}

export function generateDocHtml(data: ExportData): string {
  const {
    currentCase,
    members,
    messages,
    evaluation,
    language,
    sessionId,
  } = data;
  const isZh = language === 'zh';

  const now = new Date().toLocaleString(isZh ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Filter out typing-only messages
  const displayMessages = messages.filter((m) => !m.isTyping);

  // Separate judge messages and normal messages
  const judgeMessages = displayMessages.filter((m) => m.senderId === 'judge');
  const normalMessages = displayMessages.filter((m) => m.senderId !== 'judge');

  // Get user messages
  const userMessages = normalMessages.filter((m) => m.senderId === 'user');

  // Build dimension score bars
  const dimLabels: Record<string, string> = isZh
    ? {
        participation: '参与度',
        logic: '逻辑性',
        teamwork: '团队协作',
        creativity: '创新力',
        leadership: '领导力',
        communication: '沟通表达',
      }
    : {
        participation: 'Participation',
        logic: 'Logic',
        teamwork: 'Teamwork',
        creativity: 'Creativity',
        leadership: 'Leadership',
        communication: 'Communication',
      };

  let dimensionScoresHtml = '';
  if (evaluation) {
    for (const [key, score] of Object.entries(evaluation.dimensionScores)) {
      const label = dimLabels[key] || key;
      const color = getScoreColor(score);
      const level = getScoreLabel(score, isZh);
      dimensionScoresHtml += `
      <tr>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;width:180px;background:#f8fafc;">${escapeHtml(label)}</td>
        <td style="padding:8px 12px;border:1px solid #e2e8f0;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="flex:1;height:8px;background:#e2e8f0;border-radius:4px;overflow:hidden;">
              <div style="height:100%;width:${score}%;background:${color};border-radius:4px;"></div>
            </div>
            <span style="font-weight:700;color:${color};min-width:45px;text-align:right;">${score}/100</span>
            <span style="color:#64748b;font-size:12px;min-width:50px;">${level}</span>
          </div>
        </td>
      </tr>`;
    }
  }

  // Build member list
  const memberListHtml = members
    .map(
      (m) => `
    <tr>
      <td style="padding:6px 10px;border:1px solid #e2e8f0;">
        <span style="display:inline-block;width:28px;height:28px;border-radius:6px;background:${escapeHtml(m.avatarColor)};color:white;text-align:center;line-height:28px;font-size:12px;font-weight:600;margin-right:8px;vertical-align:middle;">${escapeHtml(m.name.slice(0, 2))}</span>
        <span style="font-weight:500;">${escapeHtml(m.name)}</span>
        ${m.isUser ? `<span style="color:#2563EB;font-size:11px;margin-left:6px;">${isZh ? '（你）' : '(You)'}</span>` : ''}
      </td>
    </tr>`
    )
    .join('\n');

  // Build messages HTML - group by sender for cleaner output
  let messagesHtml = '';
  let lastSenderId = '';
  for (const msg of normalMessages) {
    const isUser = msg.senderId === 'user';
    const isSystem = msg.isSystem;
    const senderLabel = isUser
      ? isZh
        ? '你'
        : 'You'
      : msg.senderName;

    if (msg.senderId !== lastSenderId && !isSystem) {
      messagesHtml += `
    <div style="margin-top:16px;margin-bottom:4px;font-size:11px;color:#94a3b8;font-weight:600;">
      ${escapeHtml(senderLabel)}
    </div>`;
      lastSenderId = msg.senderId;
    }
    if (isSystem) {
      messagesHtml += `
    <div style="margin:8px 0;padding:8px 12px;background:#f1f5f9;border-left:3px solid #64748B;border-radius:4px;font-size:13px;color:#475569;">
      ${formatMessageContent(msg.content)}
    </div>`;
      lastSenderId = '';
    } else {
      messagesHtml += `
    <div style="margin:4px 0 4px 16px;padding:6px 10px;background:${isUser ? '#eff6ff' : '#f8fafc'};border-left:3px solid ${isUser ? '#3B82F6' : '#cbd5e1'};border-radius:4px;font-size:13px;">
      ${formatMessageContent(msg.content)}
    </div>`;
    }
  }

  // Build strengths/improvements
  let strengthsHtml = '';
  if (evaluation?.strengths?.length) {
    strengthsHtml = evaluation.strengths
      .map((s) => `<li style="margin-bottom:4px;">${escapeHtml(s)}</li>`)
      .join('\n');
  }
  let improvementsHtml = '';
  if (evaluation?.improvements?.length) {
    improvementsHtml = evaluation.improvements
      .map((s) => `<li style="margin-bottom:4px;">${escapeHtml(s)}</li>`)
      .join('\n');
  }

  // Judge evaluation HTML
  let judgeHtml = '';
  if (evaluation) {
    judgeHtml = `
    <h2 style="color:#8B5CF6;border-bottom:2px solid #8B5CF6;padding-bottom:6px;">${isZh ? 'AI 评委点评' : 'AI Judge Evaluation'}</h2>

    <h3>${isZh ? '总体评分' : 'Overall Score'}</h3>
    <div style="text-align:center;padding:20px;background:#f5f3ff;border-radius:8px;margin-bottom:16px;">
      <div style="font-size:48px;font-weight:800;color:${getScoreColor(evaluation.overallScore)};">${evaluation.overallScore}</div>
      <div style="font-size:14px;color:#6b7280;">${isZh ? '满分 100' : 'out of 100'}</div>
      <div style="font-size:14px;font-weight:600;color:${getScoreColor(evaluation.overallScore)};margin-top:4px;">${getScoreLabel(evaluation.overallScore, isZh)}</div>
    </div>

    <h3>${isZh ? '各维度评分' : 'Dimension Scores'}</h3>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
      ${dimensionScoresHtml}
    </table>`;

    if (evaluation.summaryText) {
      judgeHtml += `
    <h3>${isZh ? '综合评价' : 'Overall Assessment'}</h3>
    <div style="padding:12px 16px;background:#f8fafc;border-left:4px solid #8B5CF6;border-radius:4px;margin-bottom:16px;line-height:1.8;">
      ${formatMessageContent(evaluation.summaryText)}
    </div>`;
    }

    if (strengthsHtml) {
      judgeHtml += `
    <h3>${isZh ? '你的优势' : 'Your Strengths'}</h3>
    <ul style="line-height:1.8;">${strengthsHtml}</ul>`;
    }

    if (improvementsHtml) {
      judgeHtml += `
    <h3>${isZh ? '改进建议' : 'Areas for Improvement'}</h3>
    <ul style="line-height:1.8;">${improvementsHtml}</ul>`;
    }

    // Speech evaluations
    if (evaluation.speechEvaluations?.length) {
      const speechRows = evaluation.speechEvaluations
        .map(
          (se) => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:12px;max-width:400px;">${formatMessageContent(se.content)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;text-align:center;font-weight:700;color:${getScoreColor(se.score)};">${se.score}</td>
        <td style="padding:8px;border:1px solid #e2e8f0;font-size:12px;">${escapeHtml(se.comment)}</td>
      </tr>`
        )
        .join('\n');
      judgeHtml += `
    <h3>${isZh ? '发言逐条评分' : 'Speech-by-Speech Evaluation'}</h3>
    <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:13px;">
      <thead>
        <tr style="background:#f5f3ff;">
          <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">${isZh ? '发言内容' : 'Speech Content'}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;text-align:center;width:60px;">${isZh ? '评分' : 'Score'}</th>
          <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">${isZh ? '评语' : 'Comment'}</th>
        </tr>
      </thead>
      <tbody>${speechRows}</tbody>
    </table>`;
    }
  }

  // Build the full HTML document
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="generator" content="Group Interview Simulator">
  <title>${escapeHtml(currentCase?.title || (isZh ? '群面记录' : 'Group Interview'))}</title>
  <style>
    @page {
      size: A4;
      margin: 2cm 2.5cm;
    }
    body {
      font-family: 'Microsoft YaHei', 'Segoe UI', Arial, sans-serif;
      font-size: 14px;
      line-height: 1.7;
      color: #1e293b;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1 {
      font-size: 24px;
      color: #0f172a;
      border-bottom: 3px solid #2563EB;
      padding-bottom: 10px;
      margin-bottom: 8px;
    }
    h2 {
      font-size: 18px;
      color: #334155;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 6px;
      margin-top: 28px;
    }
    h3 {
      font-size: 15px;
      color: #475569;
      margin-top: 20px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    .meta {
      color: #64748b;
      font-size: 13px;
      margin-bottom: 20px;
    }
    .case-block {
      background: #f0f9ff;
      border-left: 4px solid #0EA5E9;
      padding: 12px 16px;
      border-radius: 4px;
      margin-bottom: 8px;
    }
    .case-block h4 {
      margin: 8px 0 4px;
      color: #0369A1;
      font-size: 13px;
    }
    .case-block p {
      margin: 4px 0;
      color: #334155;
    }
    ul {
      padding-left: 20px;
    }
    .footer {
      margin-top: 40px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      color: #94a3b8;
      font-size: 11px;
    }
  </style>
</head>
<body>

<h1>${escapeHtml(currentCase?.title || (isZh ? '群面模拟记录' : 'Group Interview Record'))}</h1>
<div class="meta">
  ${isZh ? '会话ID' : 'Session ID'}: ${escapeHtml(sessionId)}<br>
  ${isZh ? '导出时间' : 'Exported'}: ${now}<br>
  ${isZh ? '语言' : 'Language'}: ${isZh ? '中文' : 'English'}
</div>

<!-- Case Information -->
<h2>${isZh ? '案例信息' : 'Case Information'}</h2>
<div class="case-block">
  <p><strong>${isZh ? '类型' : 'Type'}:</strong> ${escapeHtml(currentCase?.typeLabel || '')}</p>
  <h4>${isZh ? '背景' : 'Background'}</h4>
  <p>${formatMessageContent(currentCase?.background || '')}</p>
  <h4>${isZh ? '任务' : 'Task'}</h4>
  <p>${formatMessageContent(currentCase?.task || '')}</p>
  ${currentCase?.hints?.length ? `
  <h4>${isZh ? '提示' : 'Hints'}</h4>
  <ul>${currentCase.hints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
  ` : ''}
</div>

<!-- Team Members -->
<h2>${isZh ? '团队成员' : 'Team Members'} (${members.length} ${isZh ? '人' : 'people'})</h2>
<table>
  <tbody>${memberListHtml}</tbody>
</table>

<!-- Discussion Transcript -->
<h2>${isZh ? '讨论记录' : 'Discussion Transcript'} (${normalMessages.length} ${isZh ? '条消息' : 'messages'})</h2>
<div style="margin-bottom:24px;">
  ${messagesHtml}
</div>

<!-- User Speech Summary -->
<h3>${isZh ? '你的发言统计' : 'Your Speech Summary'}</h3>
<div class="case-block">
  <p>${isZh ? '共发言' : 'Total speeches'}: <strong>${userMessages.length}</strong> ${isZh ? '次' : 'time(s)'}</p>
</div>

<!-- AI Judge Evaluation -->
${judgeHtml}

<div class="footer">
  <p>${isZh ? '由群面模拟练习系统自动生成' : 'Generated by Group Interview Simulator'}</p>
  <p>${isZh ? '本报告仅供学习参考' : 'This report is for learning reference only'}</p>
</div>

</body>
</html>`;
}

/**
 * Trigger download of the generated .doc file
 */
export function downloadDoc(data: ExportData): void {
  const html = generateDocHtml(data);
  const blob = new Blob(['\ufeff' + html], {
    type: 'application/msword',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;

  const isZh = data.language === 'zh';
  const caseTitle = data.currentCase?.title || (isZh ? '群面记录' : 'Group Interview');
  const safeName = caseTitle.replace(/[\\/:*?"<>|]/g, '_').slice(0, 50);
  link.download = `${safeName}_${isZh ? '群面报告' : 'Report'}.doc`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
