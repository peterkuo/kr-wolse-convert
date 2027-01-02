'use strict';

// (A) Hard region-limited app (KR: South Korea): UI supports Korean (ko) and English (en);
// any other primary browser language falls back safely to English.
const messages = {
  "ko": {
    "name": "한국어",
    "appTitle": "전월세 전환율 계산기",
    "regionBadge": "KR",
    "regionNote": "대한민국 주택임대차보호법 기준 (KR 전용)",
    "language": "언어",
    "auto": "자동",
    "help": "도움말",
    "close": "닫기",
    "modeJ2W": "전세 → 월세",
    "modeW2J": "월세 → 전세",
    "example": "예시",
    "reset": "초기화",
    "undo": "되돌리기",
    "resetDone": "기본값으로 초기화했습니다.",
    "exampleLoaded": "서울 3억 전세 예시를 불러왔습니다.",
    "unitMan": "만원",
    "unitPercent": "%",
    "jeonseDepositLabel": "전세 보증금",
    "wolseDepositLabel": "월세 보증금",
    "monthlyRentLabel": "월세 (차임)",
    "refJeonseLabel": "비교 전세금 (선택)",
    "refJeonseHint": "시세 전세금을 입력하면 실제 전환율 적정성을 검사합니다.",
    "baseRateLabel": "한국은행 기준금리",
    "capFormula": "법정 상한: min(10%, 기준금리 + 2%p) = {cap}%",
    "convRateLabel": "적용 전환율",
    "applyCap": "법정 상한 적용",
    "loanRateLabel": "전세대출·기회비용 금리",
    "heroLabelJ2W": "전환 적정 월세",
    "heroLabelW2J": "환산 전세 보증금",
    "perMonth": "/ 월",
    "annualLabel": "연 {annual}",
    "exactWon": "{won}원",
    "capWithin": "법정 상한({cap}%) 이내",
    "capExceeded": "법정 상한({cap}%) 초과 · 월 {excess} 초과",
    "capNotApplicable": "전환 대상 보증금 차액이 0원입니다.",
    "actualRateSummary": "실제 전환율 {rate}%",
    "compareTitle": "전세대출 이자 vs 월세 비교",
    "compareJeonse": "전세 유지 (대출 이자)",
    "compareWolse": "월세 전환 (월 차임)",
    "compareDiffHint": "보증금 차액 {diff} 기준",
    "verdictJeonse": "전세 + 대출이 월 {save} 더 유리 (연 {annualSave} 절약)",
    "verdictWolse": "월세가 월 {save} 더 유리 (연 {annualSave} 절약)",
    "verdictTie": "전세 대출 이자와 월세 부담이 같습니다",
    "breakevenLine": "손익분기 대출금리: 연 {rate}%",
    "shareResult": "결과 요약 복사 · 공유",
    "copied": "결과 요약과 링크를 복사했습니다.",
    "copyFailed": "클립보드 복사에 실패했습니다.",
    "disclaimer": "※ 본 계산기는 「주택임대차보호법 시행령」 제9조(법정 전환율 상한 = min(연 10%, 기준금리 + 2.0%p))에 따른 본 기기 내 참고용 시뮬레이션이며, 공식 법률·세무 자문이 아닙니다.",
    "helpRegionTitle": "적용 지역 및 기준",
    "helpRegionBody": "이 도구는 **대한민국(KR) 주택 임대차** 전용입니다. 계약 중 보증금을 월세로 전환하거나 갱신 시 감액·증액 전환할 때 적용되는 법정 전환율 상한을 기준으로 계산합니다.",
    "helpFormulaTitle": "계산 공식 및 법적 근거",
    "helpFormulaBody": "「주택임대차보호법 시행령」 제9조에 따라 법정 전월세전환율 상한은 **연 10%**와 **한국은행 기준금리 + 연 2.0%p** 중 낮은 비율입니다. 월세 = **(보증금 차액 × 전환율) ÷ 12**, 환산 전세금 = **월세 보증금 + (월세 × 12 ÷ 전환율)**로 산출됩니다.",
    "helpLoanTitle": "전세대출 vs 월세 비교 방법",
    "helpLoanBody": "보증금 차액에 **전세대출 금리**(또는 예금 기회비용)를 적용한 월 이자와 월세를 직접 비교합니다. **대출금리가 전환율보다 낮으면 전세**, 높으면 월세가 유리합니다.",
    "helpDisclaimerTitle": "면책 고지",
    "helpDisclaimerBody": "**본 기기 내 로컬 시뮬레이션 참고용**이며, 개인별 대출 한도·중도상환수수료·세액공제·관리비 등은 포함하지 않습니다. 실제 계약 전 공인중개사 또는 법률 전문가와 확인하세요.",
    "pastTitle": "버전 기록",
    "pastCurrent": "현재 버전",
    "pastHint": "이전 버전은 새 탭에서 열리며 자동으로 업데이트되지 않습니다. 설정은 별도로 저장되며 현재 버전에는 영향을 주지 않습니다. HTML 파일도 받을 수 있습니다.",
    "openPast": "열기",
    "savePast": "다운로드",
    "pastAll": "모든 버전 표시",
    "pastLoading": "불러오는 중…",
    "pastEmpty": "사용 가능한 이전 버전이 없습니다.",
    "pastUnavailable": "인터넷 연결을 확인하고 버전 기록을 다시 여세요.",
    "installApple": "Safari에서 공유 → 홈 화면에 추가 → 추가를 탭하세요.",
    "installAndroid": "Chrome에서 ⋮ 메뉴를 열고 설치 또는 홈 화면에 추가를 선택한 다음 화면 안내를 따르세요.",
    "download": "오프라인 HTML 다운로드",
    "browserUpdates": "브라우저에서는 열 때마다 업데이트를 확인합니다.",
    "updates": "설치된 앱은 ‘업데이트 확인 및 설치’를 누를 때만 업데이트됩니다. 다음 실행부터 적용됩니다.",
    "downloadHelp": "현재 버전을 오프라인 HTML로 저장합니다. 설치된 앱은 업데이트되지 않습니다. 업데이트 후 다시 다운로드하세요.",
    "fixedVersion": "HTML 파일은 인터넷에 연결해도 자동으로 업데이트되지 않습니다. 새 버전은 다시 다운로드하세요.",
    "author": "TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.",
    "feedback": "문제 신고 / 제안 / 새 앱 요청",
    "clear": "초기화",
    "checkUpdate": "업데이트 확인 및 설치",
    "checking": "확인 중…",
    "latest": "최신 버전입니다.",
    "updated": "새 버전은 다음에 열 때 적용됩니다.",
    "updateFailed": "업데이트에 실패했습니다. 연결을 확인하고 다시 시도하세요.",
    "errorNotice": "예기치 않은 오류가 발생했습니다. 설정을 초기화해 복구할 수 있습니다.",
    "errorRecover": "초기화 후 새로고침",
    "lawReviewDue": "※ 법규 검토 예정일({date})이 지났습니다. 계산은 계속 사용할 수 있으나, 최신 법령과 한국은행 기준금리를 확인해 주세요.",
    "storageConflict": "다른 탭에서 설정이 변경되어 덮어쓰기를 중단했습니다. 새로고침해 최신 값을 확인하세요.",
    "shareApp": "이 앱 공유하기"
  },
  "en": {
    "name": "English",
    "appTitle": "Jeonse–Wolse Converter",
    "regionBadge": "KR",
    "regionNote": "South Korea Housing Lease Law (KR Only)",
    "language": "Language",
    "auto": "Auto",
    "help": "Help",
    "close": "Close",
    "modeJ2W": "Jeonse → Wolse",
    "modeW2J": "Wolse → Jeonse",
    "example": "Example",
    "reset": "Reset",
    "undo": "Undo",
    "resetDone": "Reset to default values.",
    "exampleLoaded": "Loaded Seoul 300M KRW example.",
    "unitMan": "10K ₩",
    "unitPercent": "%",
    "jeonseDepositLabel": "Full Jeonse Deposit",
    "wolseDepositLabel": "Wolse Deposit",
    "monthlyRentLabel": "Monthly Rent (Wolse)",
    "refJeonseLabel": "Reference Jeonse (Optional)",
    "refJeonseHint": "Enter market Jeonse to audit the actual conversion rate.",
    "baseRateLabel": "BOK Base Rate",
    "capFormula": "Statutory cap: min(10%, base + 2%p) = {cap}%",
    "convRateLabel": "Conversion Rate",
    "applyCap": "Use Cap",
    "loanRateLabel": "Jeonse Loan / Opportunity Rate",
    "heroLabelJ2W": "Converted Monthly Rent",
    "heroLabelW2J": "Equivalent Jeonse Deposit",
    "perMonth": "/ mo",
    "annualLabel": "{annual} / yr",
    "exactWon": "₩{won}",
    "capWithin": "Within statutory cap ({cap}%)",
    "capExceeded": "Exceeds cap ({cap}%) by {excess}/mo",
    "capNotApplicable": "Deposit difference to convert is zero.",
    "actualRateSummary": "Implied rate {rate}%",
    "compareTitle": "Jeonse Loan Interest vs. Wolse",
    "compareJeonse": "Keep Jeonse (Loan Interest)",
    "compareWolse": "Switch to Wolse (Rent)",
    "compareDiffHint": "On {diff} deposit gap",
    "verdictJeonse": "Jeonse + loan is cheaper by {save}/mo ({annualSave}/yr)",
    "verdictWolse": "Wolse is cheaper by {save}/mo ({annualSave}/yr)",
    "verdictTie": "Jeonse loan interest and Wolse cost are equal",
    "breakevenLine": "Break-even loan rate: {rate}% / yr",
    "shareResult": "Copy & Share Summary",
    "copied": "Summary and link copied.",
    "copyFailed": "Could not copy to clipboard.",
    "disclaimer": "※ Local simulation reference only, based on Korea's Housing Lease Protection Act Enforcement Decree Art. 9 (cap: min(10%, BOK base rate + 2.0%p)). Not formal legal or tax advice.",
    "helpRegionTitle": "Region & Scope",
    "helpRegionBody": "Built strictly for **South Korea (KR) residential leases**. Statutory rate limits apply when converting an existing Jeonse deposit to monthly Wolse or adjusting renewal terms.",
    "helpFormulaTitle": "Statutory Formula",
    "helpFormulaBody": "Under **Housing Lease Protection Act Enforcement Decree Art. 9**, the statutory conversion rate cap is the lower of **10% per year** or **BOK base rate + 2.0%p**. Monthly Wolse = **(Deposit Gap × Rate) ÷ 12**; Equivalent Jeonse = **Wolse Deposit + (Monthly Rent × 12 ÷ Rate)**.",
    "helpLoanTitle": "Loan vs. Wolse Comparison",
    "helpLoanBody": "Compares monthly interest on the deposit gap at your **Jeonse loan rate** (or savings opportunity cost) against monthly Wolse rent. **When loan rate < conversion rate, Jeonse wins.**",
    "helpDisclaimerTitle": "Disclaimer",
    "helpDisclaimerBody": "**For local estimation reference only.** Excludes loan origination limits, prepayment fees, tax credits, and maintenance fees. Verify contract terms with a licensed agent or legal counsel.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "clear": "Reset",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "errorNotice": "An unexpected error occurred. Reset saved settings to recover.",
    "errorRecover": "Reset & Reload",
    "lawReviewDue": "※ Statutory review date ({date}) has passed. Calculations remain open; please verify current legislation and the BOK base rate.",
    "storageConflict": "Settings were changed in another tab. Refresh to avoid overwriting newer data.",
    "shareApp": "Share this app"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
