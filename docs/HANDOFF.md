# kr-wolse-convert 專案交接

## 目標與使用情境
- **產品名稱**：전월세 전환율 계산기（Korea Jeonse–Wolse Converter）
- **版本狀態**：`v001 · Beta`（`version.js` 為 `v001`，頁首顯示 `v001 · Beta` + `by TaiOne`）
- **地區分類（ISO 3166-1 alpha-2）**：**(A) 類硬地區限定 App**，地區代碼 `KR`（公開清單標記 `data-region="KR"`）
- **核心功能**：
  1. **전세 → 월세**：依韓國《주택임대차보호법 시행령》第 9 條法定轉換率上限（`min(10%, 韓國銀行基準利率 + 2.0%p)`，2026-11-26 預設基準利率 `3.25%` → 上限 `5.25%`）換算合理月租，支援「套用上限」一鍵還原與超額警示。
  2. **월세 → 전세**：換算等價全租金額，若填寫比較全租金額則同步稽核實際轉換率是否超過法定上限及每月超收金額。
  3. **全租貸款利息 vs 月租比較**：依貸款／機會成本利率比較「維持全租＋貸款利息」與「轉為月租」的每月／每年成本，指出最省錢方案與損익분기（損益兩平）貸款利率。
  4. **分享與離線**：R053/R102 結果摘要複製與 `#mode=...` 深層連結分享、重置 4 秒 Top-Layer Undo Toast、100% 本機計算零上傳、單檔 `offline.html`（`Ctrl+S` / `⌘S`）。

## 語系與公開清單設定
- **產品內文 UI**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App Beta 豁免條款」，目前提供韓文（`ko`）＋英文（`en`），其餘首選語系安全回退至 `en`。
- **公開目錄 18 語系名稱**：已填妥 `tools/directory-names.json`（含 `KR`/韓國標註），待補推上線後以 `data-region="KR"` 收錄至 `webApps`。
- **意見回饋入口**：於「？」底部保留低調連結指向 `https://peterkuo.github.io/webApps/feedback/?app=kr-wolse-convert&v=v001&lang=...`。

## 檔案分工、資料保存與離線機制
- `index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`download.js`、`versions.js`、`version.js`、`sw.js`、`manifest.webmanifest`
- 本機儲存鍵：`kr-wolse-convert.language`、`kr-wolse-convert.state.v1`（`schemaVersion: 1`，僅使用 `localStorage.getItem/setItem/removeItem` 並以 `try/catch` 保護，相容 `tools/history.mjs` 封存隔離）。
- `offline.html` 由 `node tools/prepare-preview.mjs` 建置，已驗證於 `file://` 直接開啟並完成全部核心互動。

## 已通過之自動化驗收（2026-12-26）
- `node tools/prepare-preview.mjs`：`Preview v001` 成功建置 `offline.html`。
- `node --test tools/verify.mjs`：**20/20 PASS**（含法規上限／雙向換算／貸款比較單元測試、18 語系公開名稱檢查、離線單檔與意見箱白名單、SW 快取分離、GoatCounter 隱私隔離、孤兒控件檢查）。
- `node tools/stability-lint.mjs kr-wolse-convert --strict`：**PASS（0 error, 0 warn）**。
- `node tools/stability-smoke.mjs kr-wolse-convert`：**PASS（5/5 gates）**（乾淨載入、損毀 `localStorage` 自癒、桌面／手機直橫三視窗零溢位、離線互動、快速連點防呆）。
- CDP 實測：`1280×800` 與 `390×844` 全可見互動控件 Hit-Test 無遮擋／無裁切、手機按鈕觸控尺寸達標、`ko`/`en` 切換、Reset＋Undo、重整還原與 `file://offline.html` 皆正常（0 console/page error）。

## GitHub 建倉速率限制與一鍵補推指令
- **目前狀態**：本機已建立乾淨 Git repository（`main` 分支）並完成 `v001 · Beta` 提交，已登記至本機測試清單（`catalog.local`）。
- **受阻原因**：檢查共用 `gh-throttle.mjs status` 顯示目前處於全域 `createRepository` 速率限制冷卻期（`cooldownUntil: 2026-12-26T04:30:53.566Z` / 台北時間 `12:30:53`，由 `kr-jeonse-guard-dev` 登記），故依規定不強制重試建倉。
- **冷卻結束後一鍵補推與投遞佇列指令**（於 `2026-12-26T04:30:54Z` 後在 PowerShell 執行）：

```powershell
cd C:\projects\webApp\webapp-kit
node tools/gh-throttle.mjs acquire --wait 90 --owner kr-wolse-convert-publish
if ($LASTEXITCODE -ne 0) { throw "gh-throttle still in cooldown" }

cd C:\projects\webApp\kr-wolse-convert
gh repo create peterkuo/kr-wolse-convert --public --description "Korea Jeonse-to-Wolse statutory conversion rate & loan comparison calculator (KR only, Beta)" --homepage "https://peterkuo.github.io/kr-wolse-convert/" --source . --remote origin --push
gh api -X POST repos/peterkuo/kr-wolse-convert/pages -f source[branch]=main -f source[path]=/

cd C:\projects\webApp\webapp-kit
node tools/publish-app.mjs kr-wolse-convert --publish --queue
node tools/session-status.mjs set d6e0e456-64ce-4085-a65c-c93c3e8a6a87 done kr-wolse-convert "Published v001 Beta and queued webApps (data-region=KR)"
```

> 備註：供 `webApps` 公關批次收錄時，本 App 須加上 `data-region="KR"` 屬性與 `Beta` 標記（`public-directory.mjs` 支援 `repo.region = 'KR'`）。

## 本機預覽與驗證指令
```powershell
cd C:\projects\webApp\kr-wolse-convert
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T08:48:47.600Z
- **GitHub 儲存庫**：https://github.com/peterkuo/kr-wolse-convert（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/kr-wolse-convert/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs kr-wolse-convert --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- 2026-12-29 v003 本機候選修正 KR-WOLSE-CONVERT-P2-001 利率欄下的英文超額提示空缺 / KR-WOLSE-CONVERT-P3-001 說明缺少作品目錄入口。原例、恢復、離線與工具檢查見 T3 wave3 回條。未提交、未發布，待獨立複驗。

- T3 phase9 v003，本機靜態修正 css-grid-unbounded-single-col、css-top-gap-double-safe-area、header-language-select、missing-data-region。網頁與離線測試見 phase9/T3/kr-wolse-convert.json。LAW_META 與複核提示待查證，未找到原有 reviewDue，未推定日期或更動公式。未提交或發布，待獨立複驗。

## A 軌 `calculator-kit` 同位取代紀錄（`v003`，2027-01-01）
- **架構與 R0 對齊**：完成 `tools/calculator-kit/descriptor.json`（BigInt 整數 KRW＋bps 精確運算）、`tools/oracles/index.json`（13 組獨立 Oracle，含 `docs/LAW-SPEC.md` 5 組官方核對案）、`calc-kit.js`、`calc-descriptor.js` 與 16 檔單倉自含產物編譯（`engineVersion: 1.1.0`, `uiVersion: 1.2.0`, `compilerVersion: 1.1.0`），`LAW_META` 與 `reviewDue: "2027-01-01"` 同步自 `docs/LAW-SPEC.md`（`R0-VERIFIED`）並補上非阻斷式 `#lawReviewBanner` 提示（R130/R196）。
- **Parity Matrix（零功能閹割）**：
  - `preserved`：`전세 → 월세`／`월세 → 전세` 雙向換算、韓國《주택임대차보호법 시행령》第 9 條法定上限（`min(10%, 基準利率 + 2.0%p)`）、一鍵套用上限與基準利率連動、貸款利息 vs 月租比較與損益兩平利率、`만원` 輸入單位與即時 `억/만원`／`₩M` 換算、`#btnShare` 摘要與 `#mode=...` 深層連結、範例／重置 4 秒 Undo Toast、`ko`/`en` (A) 類豁免、`#moreApps`（R110）、`#feedback`、版本封存與單檔 `offline.html`、`sw.js` 離線快取（已納入 `calc-kit.js`／`calc-descriptor.js`）。
  - `improved`：以 `BigInt` 整數 KRW／bps 消除浮點漂移，修正 `j2w` 模式極小押金差時損益兩平利率之整數捨入誤差（改直接等於 `convRate`）與 `annualSavingsKrw = monthlySavingsKrw × 12` 守恆（`KR-J2W-SEOUL-300M-DEFAULT` 由浮點 `3,625,000` 校準為 `3,624,996` KRW，`만원` 顯示仍為 `362.5만원`）；採 `createRevisionSafeStorage` 無損遷移 `kr-wolse-convert.state.v1` → `kr-wolse-convert.state.v2` 並保留 `v1` 雙向鏡像；承接 `REVIEW.md` 與 `CODEX-REVIEW.md` 建議將手機結果卡置頂（`resultsTop: 188px..778px` 首屏完整呈現）、`.mini-btn`／`#toastUndo` 達 44×44px（雙端 `smallBtns: []`）、`.rates-grid` 單欄排版消除韓／英文折行與錯位、並於 `app.js` 保留 `KR-WOLSE-CONVERT-P2-001` 雙處超額提示一致修復。
  - `blocked`：無。
- **全套驗收**：
  - 三方對拍（`HEAD:app.js` × `calculator-kit` × 獨立 Oracle）：**1,061 組**（`13/13` Oracle 核對、`6,366/6,366` 不變量、`50/50` 變形測試、`14/14` 雙向突變攔截、雙向遷移回退演練 `ok`、`0` 退步、`0` 未決差異、`660` 筆僅 ≤1 KRW／≤1 bps／≤12 KRW 年差之整數捨入差異、`1` 筆 `annualSavingsKrw` 守恆修正）。
  - `node --test tools/verify.mjs`：**23/23 PASS**（原 20 項＋`LAW_META`／13 Oracle／`v1→v2` 雙向鏡像 3 項）。
  - `node tools/verify-calc-app.mjs kr-wolse-convert --require-law-spec --smoke`：**`ok: true`**（`oracleCount: 13`、`r230Checks: 6`、`stability-lint --strict`: **0 error, 0 warn**、`stability-smoke`: **8/8 gates PASS**）。
  - CDP 雙端實機截圖複驗（`1280×800` `shRatio=1.0`, `headerH=44px`, `smallBtns=[]`；`390×844` `headerH=44px`, `resultsAboveFold=true`, `smallBtns=[]`；`file://offline.html` 與 `KR-WOLSE-CONVERT-P2-001` 通過，`0` console/page error），自評 2.1：**94 / 100**（0 P0 / 0 P1）。
- **待後續評估**：`reviewDue: "2027-01-01"` 尚未順延，待獨立查證 2027 年韓國銀行基準利率與法規是否異動後再另行更新（目前 `2027-01-01` 當日不亮黃條，自 `2027-01-02` 起自動顯示非阻斷黃色覆核提示）。另有 `CODEX-REVIEW.md` 次要建議（反向換算帶入前值、利率基準日期顯示）留待後續迭代評估。
