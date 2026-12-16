# 長衫旗袍設計模擬器 Cheongsam Maker

EdU Space 的長衫／旗袍 3D 設計模擬器：單一 `index.html`，無需 build step，可直接部署到 GitHub Pages。

## 功能

- 長衫（下襬較寬、直身）／旗袍（臀部以下明顯收窄）參數化 3D 預覽（Three.js），三圍自動調整曲線，cm/inch 切換。
- 全面客製化：衣長、開衩（長度／單雙側／直線或弧形撇衩／衩頭三角套結）、布料材質、立領（圓領、方領、元寶領、低領、高領、V領、水滴領、無領）、袖（十字袖、長袖、短袖、四分袖、無袖、蓋袖、喇叭袖、泡泡袖）、襟（斜襟、方襟、圓襟、直襟、雙襟、琵琶襟、如意襟、無襟）、緄邊行數、扣合系統（隱藏花鈕、金屬暗扣＋腰側隱形拉鏈、正面無扣背拉鏈／背鈕、傳統花鈕）與十種花鈕款式（一字扣、枝葉型、盤長結、回紋／方形、如意結、葫蘆、蝴蝶、梅花、壽字、雙喜）。
- 姿勢：站立、行走、優雅坐姿、斜放雙腿、翹二郎腿（風險示範），附爆衩／走光啟發式風險指標（非統計概率）。
- 花紋工作室：預設花紋（牡丹、雲紋、回紋幾何、竹葉、素色暗紋）、上傳圖片（檔案或拖放）、繪圖編輯器（畫筆／橡皮擦／直線／矩形／圓形／填滿／復原／鏡像對稱）、平鋪縮放旋轉偏移與混合模式。
- Gemini AI 生成花紋：使用者自備 API key（頁面不預置 key），預設模型 `gemini-2.5-flash-image`，可選以目前花紋為底圖修改。
- NeDO 布料物理模擬（見下）。
- 輸出：預覽 PNG、花紋 PNG、設計 JSON 匯出／匯入、裁縫規格表複製／列印。
- 教學內容：長衫旗袍特點與歷史、製作方法（量身、剪裁、歸拔／拔衩／撇衩、衩頭加固、領、緄邊、花鈕、內襯試身）、優雅坐姿步驟、爆衩與走光風險分析。

## 部署 Deployment（GitHub Pages）

1. 將本資料夾內容（`index.html`、`README.md`、`llms.txt`）上傳到 GitHub repo 根目錄（或子目錄）。
2. Repo → Settings → Pages → Deploy from a branch，選 `main` / root。
3. 如用自訂網域（例如 `cheongsam.eduspace.space`），在 repo 根目錄加 `CNAME` 檔案並於 Cloudflare 加 CNAME 記錄指向 `<user>.github.io`；兩層子網域（如 `www.cheongsam`）須用 DNS only（灰雲），避免 Cloudflare 免費 Universal SSL 不涵蓋兩層主機名而破壞 HTTPS（與書架仔 Book Shalf 相同經驗）。
4. 頁面經 CDN 載入 Three.js 與 NeDO，訪客需連網；本機測試可用 `python3 -m http.server` 後開啟 `http://localhost:8000`（importmap 與 module 需要 http(s)，不能用 `file://`）。

## Gemini API Key

- 在頁面「花紋工作室 → Gemini AI 生成花紋」填入 key，稍後填上亦可；預設不儲存，勾選「記住 key」才存入該瀏覽器的 localStorage。
- ⚠ 切勿把 key 硬編碼進公開網站的程式碼。公開部署時建議：在 Google AI Studio 為 key 設定 HTTP referrer 限制（只允許你的網域），或經自己的後端 proxy 呼叫並在伺服器保管 key。
- 呼叫方式：`POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`，header `x-goog-api-key`，`generationConfig.responseModalities: ["TEXT","IMAGE"]`；回應圖片取自 `candidates[0].content.parts` 的 `inlineData`。

## NeDO 布料模擬

- 使用 [NeDO-Web-Sim](https://github.com/scottstts/NeDO-Web-Sim)（npm `nedo-web-sim@0.6.1`，Apache-2.0），經 jsDelivr importmap 動態載入，按「啟動 NeDO 布料模擬」才下載。
- 以目前衣身網格建立 cloth（pinned 肩部頂行），膠囊碰撞體近似軀幹／臀／腿，加地面；材質由所選布料映射至 `ClothPresets`（silk/cotton/denim）並自訂 density、triKe、triKa、edgeKe、friction、dampingRate、strainDamping（SI 單位）。
- Three.js 使用 WebGLRenderer，`createWorld` 不傳 device，NeDO 以 headless WebGPU + async ring bridge 同步；`fixedDt 1/300`、`solverIterations 5`、`precision 'auto'`、`contact.refreshMode 'dat-exact'`、`analyticSurfaceContact true`。
- 需要 WebGPU（桌面版 Chrome／Edge 最佳）；不支援時會顯示提示並保留參數化預覽。改動款式時會自動（debounce）重建布料。

## 授權

NeDO-Web-Sim 為 Apache-2.0；Three.js 為 MIT。本站內容為 EdU Space 教學與設計工具，尺寸與風險指標僅供參考。
