# kr-wolse-convert 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `kr-wolse-convert` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓韓國租屋族（전세／월세／반전세 房客與房東）在 1 秒內依韓國《주택임대차보호법 시행령》第 9 條法定轉換率上限（基準利率 + 2%p，最高 10%）雙向換算全租與月租，並直接比較「전세 + 貸款利息」與「월세」何者更省錢。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`KR`)**：僅服務韓國住宅租賃制度，介面與說明須明確標註 `KR` 及《주택임대차보호법 시행령》第 9 條來源，且結果區與「？」須永遠顯示「僅供本機試算參考，非正式法律／稅務意見」。
- **零上傳與離線單檔**：所有金額與利率試算 100% 本機完成，絕不上傳、不寫入統計 URL；`offline.html` 單檔離線與桌面／手機瀏覽器功能完全一致。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Converts between Jeonse deposit and monthly Wolse rent using statutory conversion rate cap (base rate + 2%) and compares against mortgage/loan interest to find the cheapest lease structure.」
- `2026-12-26`：「介面語系：依 webapp-kit/languages.md『(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款』，產品內文 UI 只做目標國母語（`ko`）＋英文（`en`），其餘語系安全回退至 `en` 或 `ko`。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜基準利率預設值與隨時間變動｜韓國銀行基準利率會隨貨幣政策調整（2026-11-26 起為 `3.25%` → 法定上限 `5.25%`），靜態工具無法連網抓利率而不違反離線底線｜已將基準利率設為可即時編輯欄位，並提供「套用上限」一鍵按鈕，永久不依賴外網 API。
- `2026-12-26`｜金額單位採「만원（萬韓元）」｜韓國租屋市場（직방/다방/네이버 부동산）全面以 `만원` 報價（例如 3 億 = 30,000 만원）｜輸入框採 `만원` 並在下方即時顯示 `억/만원`（韓文）或 `₩M`（英文）換算提示，避免數不清 0。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜(A) 類 Beta 語系｜`locales.js` 僅含 `ko` 與 `en`，不支援語系一律依 `languages.md` 回退 `en`；`tools/directory-names.json` 仍補齊 18 語系供 `webApps` 收錄。
- `2026-12-26`｜結果分享歸類（R053/R102）｜本工具屬參數試算型，故「複製與分享結果摘要」置於主頁結果卡，輸出含試算結論與 `#mode=...` 參數網址。

### 踩坑與解法
- `2026-12-26`｜`tools/history.mjs` `fixedHTML()` 儲存隔離正則｜封存工具會將 `localStorage.getItem/setItem/removeItem(` 改寫並在結尾檢查是否殘留未改寫的 `localStorage`（例如 `localStorage.clear()`）｜`app.js` 與 `calc-kit.js` 嚴格只呼叫 `getItem/setItem/removeItem`，絕不呼叫 `localStorage.clear()`。
- `2027-01-01`｜`calculator-kit` 整數 KRW 捨入下 `j2w` 損益兩平利率誤差｜若先將月租捨入至整數韓元再反算損益兩平利率，極小押金差（如 1 韓元／1 萬元）會產生假誤差（如 `5.26%` 算成 `0%` 或 `5.28%`）｜於 `descriptor.json` 令 `j2w` 模式且 `diffDeposit > 0` 時直接取 `checkedConvRateBps`，消除反算漂移；`annualSavingsKrw` 改以 `monthlySavingsKrw × 12n` 維持嚴格守恆。
- `2027-01-01`｜`stability-lint.mjs` 對 `LAW_META` 與 `copyTextWithFallback` 介面陷阱｜R196 以靜態正則檢查 `app.js` 內的 `const LAW_META = { ... }` 字面欄位與 `reviewDue` 出現次數（≥2），故不可只寫 `const LAW_META = CalculatorDescriptor.LAW_META;`；另 `CalculatorKit.copyTextWithFallback()` 回傳 `{ ok, method }` 物件而非布林值，需讀取 `copyRes?.ok`。
- `2027-01-01`｜`.rates-grid` 雙欄＋`44px` `.mini-btn` 導致韓／英文折行與錯位｜`desktop-ko.png` 實看發現窄欄內的「적용 전환율／법정 상한 적용」被迫折行且推擠輸入框高度｜改為 `.rates-grid` 單欄與 `.mini-btn { white-space: nowrap; flex-shrink: 0; }`，保持桌機雙卡對稱且 `shRatio = 1.0`。

## 📥 第四層：近期討論收件區（待壓縮）

- `2027-01-01`｜A 軌 `calculator-kit` 同位取代已完成（`v003`）：`1,061` 組三方對拍零未決差異、`verify.mjs` 23/23、`verify-calc-app --require-law-spec --smoke` 全綠（`0 error / 0 warn`、`8/8 gates`）、雙端截圖自評 94/100。待後續查證 2027 年韓國銀行基準利率與 `reviewDue: 2027-01-01` 續期。
