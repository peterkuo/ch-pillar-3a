# ch-pillar-3a 接手紀錄

## 專案定位與地區標記
- **產品名稱**：瑞士 Pillar 3a 節稅與分年提領（CH Pillar 3a Tax & Stagger）
- **Slug / Repo**：`ch-pillar-3a` / `peterkuo/ch-pillar-3a`（尚未建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`CH`**（Switzerland，公開清單 `webApps` 投遞標記 `data-region="CH"`）。
- **語系政策**：產品內文 UI 支援 `de`（德語）與 `en`（英語），其餘首選語系依 `webapp-kit/languages.md` 回退 `en`；`tools/directory-names.json` 已填齊全 18 語系簡短在地名稱並註明適用瑞士（CH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示（`icons/app-180.png`, `192.png`, `512.png`）。
- 已執行 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`（含完整 MIT License，僅保留 `#moreApps` 與 `#feedback` 兩項白名單外部連結）。

## 雙導流按鈕配置（R053）
- **作品主頁連結（`#moreApps`）**：固定指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，不帶參數），僅置於「？」彈窗底部（`#feedback` 旁），主頁不放置。
- **分享按鈕（`#share`）**：具試算結果對比分享動機，依 R053 置於主頁結果動作列（Web Share API ＋ 剪貼簿降級提示）。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-pillar-3a --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-pillar-3a
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成本機獨立 Git 初始化與乾淨提交（`main` 分支），**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（嚴禁各開發對話各自呼叫 `gh repo create` 或卡 `gh-throttle` 冷卻）。
- **預計目標**：
  - GitHub 儲存庫：`https://github.com/peterkuo/ch-pillar-3a`（Public，主分支 `main`）
  - Pages 正式網址：`https://peterkuo.github.io/ch-pillar-3a/`（`main` `/` 根目錄部署，HTTPS）
  - 公開清單標記：`data-region="CH"`、`Beta` 標籤
- **Local 測試清單**：已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add ch-pillar-3a "CH Pillar 3a Tax & Stagger"` 登記。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2025–2026 BVG/無 BVG 上限、2025+ 追溯補繳上限、6 邦分年提領單調性與排序、`de`+`en` 語系回退、18 語系 `directory-names.json`、雙導流白名單、`offline.html` 與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-pillar-3a --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-pillar-3a`：PASS（5/5 gates：clean load、corrupt `localStorage` self-heal、3 viewports overflow、offline op、rapid clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：瑞士 BSV 2025–2026 年度官方上限（有 BVG：`CHF 7,258`；無 BVG：淨所得 `20%` 上限 `CHF 36,288`）、聯邦委員會 2025+ 追溯補繳條例（2025 起算缺口、2026 起可執行、滾動 10 年窗、須先繳滿當年一般額度、每年補繳上限 `CHF 7,258`）、與 6 大代表邦（ZG, ZH, VD, BE, GE, BS）單身無教會稅資本提領累進基準曲線。

## 已知限制與下一步
- 各市鎮（Gemeinde）乘數、已婚合併計稅與教會稅未細分納入，僅供代表邦基準試算。
- 待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`。
- 未來轉正（移除 `Beta`）前可評估擴充法語（`fr`）／義語（`it`）或全 18 語系並執行 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:26:02.505Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-pillar-3a（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-pillar-3a/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-pillar-3a --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v004 法規修復與 `calculator-kit v1.2` 升級（2027-01-01）
- **T3-LOW #14 法規修復**：升級至 `calculator-kit v1.2`（鎖定 `v1.1.0-shell`），以 `tools/calculator-kit/descriptor.json` 單一真相源編譯 `calc.js` ＋ `calc-descriptor.js`，全面採用整數 Rappen（`CHF 1.00 = 100`）與 `HALF_UP` 進位，修正 `docs/LAW-SPEC.md` Case 5 稅額節省四捨五入為整數 `CHF 1,815` 之誤差（現精確為 `CHF 1,814.50`），`docs/LAW-SPEC.md` 晉升為 `R0-VERIFIED`。
- **語系與功能保留**：保留原有 18 語系 `tools/directory-names.json`、瑞士品牌色 `#2f5746`、2025+ 追溯補繳（上限 CHF 7,258）與六大代表邦（`ZG/ZH/VD/BE/GE/BS`）1–5 帳戶分年提領試算，並擴充為四語介面（`de-CH` 預設、`fr-CH`、`en`、`zh-TW`），含 CSV 匯出、A4 列印與 opt-in V2 瀏覽器儲存。
- **測試與驗收**：已建立 `tools/test-profile.json`（`v004`, `confirmed`）與 34 組獨立手算 Oracle（`tools/oracles/compact.json` → `index.json` ＋ `r230-probes.json`），通過 `run-all-gates.mjs` 8/8 硬防線與獨立唯讀評審團 2.2 驗收。
