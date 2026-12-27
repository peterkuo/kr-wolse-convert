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
