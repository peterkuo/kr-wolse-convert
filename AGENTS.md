# kr-wolse-convert 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes kr-wolse-convert`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。
- 只有本產品負責窗口可依授權改本產品。直接討論、指定文件化、疑慮、取捨與回顧依共用庫的私人工作紀錄規範辦理。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及共用庫 `stability-lint.mjs kr-wolse-convert`、`stability-smoke.mjs kr-wolse-convert`，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與例外（(A) 類硬地區限定）

- **地區代碼（ISO 3166-1 alpha-2）**：`KR`（韓國住宅租賃專用）。屬 `webapp-kit/languages.md` 定義之 **(A) 硬法規／硬格式地區限定 App**，於 `webApps` 公開清單標記 `data-region="KR"`。
- **Beta 期介面語系豁免**：依 `languages.md`「(A) 類硬地區限定 App」條款，Beta 期內產品 UI 僅提供韓文（`ko`）＋英文（`en`），其餘語系依首選安全回退至 `en`；轉正前再評估是否補齊全 18 語系 UI。`tools/directory-names.json` 仍維持完整 18 語系簡短名稱並註明適用地區（韓國）。
- **法規與免責聲明**：計算依據為韓國《주택임대차보호법 시행령》第 9 條（法定轉換率上限 = `min(10%, 韓國銀行基準利率 + 2.0%p)`，預設 2026-11-26 基準利率 `3.25%` → 上限 `5.25%`），結果區與「？」說明頁須保留「僅供本機試算參考，非正式法律／稅務意見」免責聲明。
- **版本狀態**：目前為 `v001 · Beta`（`version.js` 維持標準格式 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta` + `by TaiOne`）。
