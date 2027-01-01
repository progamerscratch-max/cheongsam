# 長衫旗袍文化館 Cheongsam & Qipao Museum

EdU Space 的長衫旗袍文化館（GitHub Pages 靜態站，無需 build step），正式網址 https://www.cheongsam.eduspace.space/（cheongsam.eduspace.space 亦可，301 轉往 www；www.cheongsam CNAME 為 DNS only 灰雲指向 progamerscratch-max.github.io，cheongsam 則經 Cloudflare 代理＋Redirect Rule 轉址，因 GitHub Pages 證書只涵蓋 canonical 主機名，而一層子網域在 Cloudflare Universal SSL 涵蓋範圍內），原設計模擬器單頁已分拆為博物館首頁與子頁：

- `/`（`index.html`）— 博物館首頁：展廳入口、長衫 vs 旗袍對照、館藏亮點、簡史；舊單頁錨點（`#about`、`#making`、`#collarWorkflow`、`#sitting`、`#risk`、`#studio`、`#pattern`、`#burstSim`）自動轉往新頁。
- `/changshan/` — 長衫展廳：特點與歷史、製作方法、「量身、刮漿、熨拔定型到立體領口縫製」、優雅坐姿、保養。
- `/qipao/` — 旗袍展廳：特點與海派歷史、布料花紋、開衩撇衩與坐姿、爆衩與走光風險。
- `/school-uniform/` — 校服展廳：香港校服長衫歷史、底裙與安全褲、開衩穿著、校園坐姿、十九校長衫圖鑑（真光四校、培道（2026-12-24 實物照片：企領斜襟三粒白色一字花鈕、無對比色滾邊、短袖至上臂中段（1940 年代採用極短袖版本）、冬季長袖至手腕附近、小開衩、背拉鏈）、英華女、協恩、聖士提反、聖保羅男女、聖馬可、庇理羅士舊校服（1930-1941；1945-1948 淺啡色、1948 綠色／1950 年代長袖均企領方襟）、李興貴、妙法寺劉金龍舊校服（企領斜襟、側面拉鏈、側襟暗扣（撳鈕）；1973–1990 年代初）、救恩兩校（企領斜襟、背部拉鏈；救恩書院側面拉鏈、側襟暗扣（撳鈕）直至2016、2017起背部拉鏈；救恩夏寶藍色滾邊，粉嶺夏冬墨綠色綑邊、救恩冬無滾邊）、瑪利諾夏滾白邊、冬滾淺藍邊、青年會（自1961年創校起女生穿著長衫校服；2008年轉直資改版加上深藍色綑邊及雙側開衩；夏側面拉鏈、側襟暗扣（撳鈕）（2026資料）／冬背部拉鏈（2018資料），未定論）、鄧肇堅、金文泰歷史長衫（1945–1949 便服與長衫並行；1951 易名規範化，夏淺藍／冬深藍，1949 年 6 月確定校徽與銅校章，扣於胸口中心、頸部下方）；搜尋／篩選、夏冬色、領袖滾邊、特色、來源；原待考逐項查核至 2026-12-24，未公開規格標明查核日期、對照表）、五款校服長衫預設（真光、培道夏季／冬季、協恩、聖士提反，深連結 `../simulator/?preset=school|pooito-summer|pooito-winter|heepyunn|ststephens`，真光別名 `truelight`）。
- `/workshop/` — 手作工作坊：陳師傅（女長衫師傅）帶領真手作，唔係訂造模擬。設計選擇置中大字（布料步：十種布真絲／織錦緞／棉／麻／羊毛呢／絲絨／蕾絲／雪紡／彈力緞／校服棉混紡，布紋色辦＋光澤垂感透氣季節難度＋場合推介；領型步：九種領標準立領／圓領／方領／元寶領／低領／高領／V領／水滴領／無領，衫身領口圖，V領無領跳過領高步；花鈕款步：十款一字扣／枝葉型／盤長結／回紋方形／如意結／葫蘆／蝴蝶／梅花／壽字／雙喜，繩結圖＋圈數難度，暗扣款亦揀頸喉花鈕，盤花鈕站圈位跟款式；顏色步：35 隻傳統色分紅粉／橙黃金／綠青／藍／紫／素色六系，按場合標示師傅推介，有布面光澤＋衫形預覽、每系師傅評語、緄邊花鈕自動配對比色，另可自訂顏色色盤／hex）；十一個工藝站親手拖動完成：量身（拖軟尺繞三圍）、剪裁（沿粉線拖剪刀、布片分離、準確度）、刮漿（刮刀覆蓋/均勻度）、盤花鈕（拖繩盤圈＋拉緊，暗扣款做頸喉花鈕，可再盤第二粒快版）、熨拔定型（拖熨斗蒸氣熨平、領片彎成弧度、停太耐燙燶）、上領（拖/轉領片對準前中心/肩點/後中心、吸附落針）、歸縫（拖珠針將袖山餘量均勻歸入袖窿、唔起摺）、拔衩（熨住衩邊向外拔長 0.5–1 cm 成撇衩、過龍荷葉邊警告）、縫製緄邊（拖針包衩邊）、衩頭加固（拖襯布貼衩頂＋密針三角套結＋拉力測試，獨立計分）、試身（拖腰/襬/衩珠針，衫形即時變形並寫入設計）。每站有手藝分、師傅即時評語、重做、師傅代工（55 分）、鍵盤替代、聲音開關（預設關）；完成揭曉逐站分數同總評級（學徒/熟手/師傅級）。進度與分數存 localStorage 可續做，完成後以 `?design=` 深連結到模擬器睇 3D，亦可儲存到「我的設計」或下載 JSON。
- `/simulator/` — 設計模擬器：原模擬器完整遷移（客製化、花紋工作室、Gemini、NeDO、爆衩模擬、我的設計 localStorage key 不變），支援 `?preset=school`（真光長衫校服，別名 `truelight`）`|pooito-summer|pooito-winter|heepyunn|ststephens|shanghai|wedding|modern|summer` 深連結。
- 共用 `assets/museum.css` 博物館導覽與版式；附 `sitemap.xml`、`robots.txt`、`.nojekyll`。部署時上傳整個資料夾內容到 repo 根目錄。

以下為設計模擬器功能說明（原 README 內容保留）。

---

EdU Space 的長衫／旗袍 3D 設計模擬器：單一 `index.html`，無需 build step，可直接部署到 GitHub Pages。

## 功能

- 長衫（下襬較寬、直身）／旗袍（臀部以下明顯收窄）參數化 3D 預覽（Three.js），三圍自動調整曲線，cm/inch 切換；前後深度分配形成自然 S 曲線（胸部向前、腰背內凹、臀部向後），而非前後鏡像的橢圓筒。
- 九款預設：校服長衫五款（真光長衫校服、培道長衫校服（夏季）、培道長衫校服（冬季）、協恩長衫校服、聖士提反長衫校服）與時裝四款（經典海派旗袍、婚嫁紅織錦、現代極簡暗扣、夏日棉麻長衫）。
- 鞋款：無鞋／低跟（約 3.5 cm，Mary Jane 繫帶）／高跟（約 7 cm，蝴蝶結），可選鞋色；跟高會抬高全身與下襬，坐姿腳掌仍平放地面，長下襬會垂在鞋面上而非穿鞋而過。
- 布料（真絲、織錦緞、棉、麻、羊毛呢、絲絨、蕾絲、雪紡、彈力緞、校服棉混紡）各有光澤、織紋凹凸與垂墜參數，蕾絲／雪紡半透並配內襯顯示；材質亦映射到 NeDO 物理參數（密度、剛度、摩擦、阻尼）。
- 全面客製化：衣長、開衩（長度／單雙側（穿著者左／右）／直線或弧形撇衩／衩頭三角套結）、布料材質、立領（圓領、方領、元寶領、低領、高領、V領、水滴領、無領）、袖（十字袖、長袖、短袖、四分袖、無袖、蓋袖、喇叭袖、泡泡袖）、襟（斜襟、方襟、圓襟、直襟、雙襟、琵琶襟、如意襟、無襟）、緄邊行數、緄邊線（無／幼／粗，預設幼緄邊線）、扣合系統（隱藏花鈕、金屬暗扣＋腰側隱形拉鏈、正面無扣背拉鏈／背鈕、傳統花鈕；花鈕／襟線可選穿著者左側或右側（以穿著者為準，非觀者視角），真光長衫校服預設為穿著者右側隱藏花鈕）與十種花鈕款式（一字扣、枝葉型、盤長結、回紋／方形、如意結、葫蘆、蝴蝶、梅花、壽字、雙喜）。
- 內衣：無／內衣褲／安全褲／開衩襯裙（全身吊帶，開衩跟隨外衣衩側）／連身襯裙，可選顏色與蕾絲花邊；完整 3D 衣物（布料厚度、鬆緊帶、肩帶、背扣、車縫線與扇形蕾絲邊），另有「只看內衣」預覽；穿於衣內，於開衩、領口與無袖袖窿自然露出，安全褲／開衩襯裙有助防走光（真光長衫校服預設配白色開衩襯裙）。設定隨我的設計／設計 JSON 儲存，並列入裁縫規格表。
- 面部：人台面部重製（眼、眉、鼻、唇、耳與髮髻），可在「其他客製化」選有臉或無臉（人台，保留髮型、無五官）；設定會隨我的設計／設計 JSON 一併儲存。
- 姿勢：站立、行走、優雅坐姿、斜放雙腿、翹二郎腿（風險示範），附爆衩／走光啟發式風險指標（非統計概率）。切換姿勢以淡入淡出＋鏡頭平滑移動過渡，行走步幅由靜止漸入、停步時漸出；坐姿後襬可選掃裙（壓在大腿與椅面之間）／不掃裙（垂椅後），布料不會穿透椅子。
- 視角：正面／側面／背面預設會按姿勢、身高與畫布比例取景（全身連鞋、椅子入鏡）並平滑移動；拖曳旋轉、滾輪／雙指縮放、平移均有範圍限制，自動旋轉在手動操作時暫停、放手後自動恢復。
- 花紋工作室：預設花紋（牡丹、雲紋、回紋幾何、竹葉、素色暗紋）、上傳圖片（檔案或拖放）、平鋪縮放旋轉偏移與混合模式。繪製／修改花紋整合 Master Create 4.2（Mastery within Creation）全屏編輯器（`assets/pattern-editor.js` + `.css`，模擬器與工作坊共用，vanilla 無 Tailwind 依賴）：十種筆刷（工作室筆／等寬筆／柔邊噴筆／6B 鉛筆／麥克筆／水彩／粉筆／金線／刺繡針步／花印章）、筆寬不透明度、色輪＋hex＋用色歷史＋傳統配色、圖層（新增／複製／刪除／顯示隱藏／不透明度／混合模式／排序）、三種橡皮擦（像素／幽靈半清／物件點走一筆）、塗抹、填滿、直線矩形圓形、鏡像對稱、壓感筆觸、復原重做、移動縮放（滾輪／雙指）、匯入圖片、匯出 PNG。花紋專用：無縫繞邊繪畫（筆觸出界自動繞到對邊）、3×3 重複與上身即時預覽、布色／透明背景、載入現有花紋修改、套用到布料並隨「我的設計」保存。工作坊花紋步另有「自己繪製花紋」選項開同一編輯器，自繪花紋帶到完成頁與模擬器（大圖經 localStorage 交接，避免 URL 過長）。未整合 Master Create 的 PSD／PDF／SVG 匯出與畫廊（避免 ag-psd/jsPDF CDN 依賴），匯出以 PNG 為主。
- Gemini AI 生成花紋：使用者自備 API key（頁面不預置 key，未填 key 時此功能不可用），預設模型 `gemini-2.5-flash-image`，可選以目前花紋為底圖修改。
- NeDO 布料物理模擬（見下）。
- 我的設計：把目前設計（全部設定連花紋，含上傳／自繪／Gemini 花紋圖片與花鈕左／右側）命名儲存到瀏覽器 localStorage，像預設一樣一按載入；可更新覆寫、改名、複製、刪除，單個或全部匯出 JSON 備份／分享並匯入還原。
- 輸出：預覽 PNG、花紋 PNG、設計 JSON 匯出／匯入、裁縫規格表複製／列印。
- 教學內容：長衫旗袍特點與歷史、製作方法（量身、剪裁、歸拔／拔衩／撇衩、衩頭加固、領、緄邊、花鈕、內襯試身）、「量身、刮漿、熨拔定型到立體領口縫製」四步工序（量身含頸圍／領高／肩斜／三圍／體型姿勢；刮漿領襯定型與現代黏合襯比較；熨拔歸拔塑形；立體領口打版、對位上領、剪口、緄邊盤扣定位與試身檢查，附領片弧線 SVG 示意圖）、優雅坐姿步驟、爆衩與走光風險分析。

## 部署 Deployment（GitHub Pages）

1. 將本資料夾內容（`index.html`、`README.md`、`llms.txt`）上傳到 GitHub repo 根目錄（或子目錄）。
2. Repo → Settings → Pages → Deploy from a branch，選 `main` / root。
3. 自訂網域已設定：repo 根目錄 `CNAME` 為 `www.cheongsam.eduspace.space`（canonical），Cloudflare `www.cheongsam` CNAME 指向 `progamerscratch-max.github.io` 且須保持 DNS only（灰雲），避免 Cloudflare 免費 Universal SSL 不涵蓋兩層主機名而破壞 HTTPS（與書架仔 Book Shalf 相同經驗），GitHub Pages 為其簽發證書；`cheongsam` CNAME 同樣指向 github.io 但開代理（橙雲，一層子網域在 Universal SSL 內），並以 Redirect Rule 將 cheongsam.eduspace.space 301 轉往 https://www.cheongsam.eduspace.space（保留路徑與 query），因 GitHub 證書不涵蓋非 canonical 主機名。
4. 頁面經 CDN 載入 Three.js 與 NeDO，訪客需連網；本機測試可用 `python3 -m http.server` 後開啟 `http://localhost:8000`（importmap 與 module 需要 http(s)，不能用 `file://`）。

## Gemini API Key

- 在頁面「花紋工作室 → Gemini AI 生成花紋」填入 key，稍後填上亦可；預設不儲存，勾選「記住 key」才存入該瀏覽器的 localStorage。
- ⚠ 切勿把 key 硬編碼進公開網站的程式碼。公開部署時建議：在 Google AI Studio 為 key 設定 HTTP referrer 限制（只允許你的網域），或經自己的後端 proxy 呼叫並在伺服器保管 key。
- 呼叫方式：`POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`，header `x-goog-api-key`，`generationConfig.responseModalities: ["TEXT","IMAGE"]`；回應圖片取自 `candidates[0].content.parts` 的 `inlineData`。

## NeDO 布料模擬

- 使用 [NeDO-Web-Sim](https://github.com/scottstts/NeDO-Web-Sim)（npm `nedo-web-sim@0.6.1`，Apache-2.0），經 jsDelivr importmap 動態載入，按「啟動 NeDO 布料模擬」才下載。
- 以目前衣身網格建立 cloth（pinned 肩部頂行），膠囊碰撞體近似軀幹／臀／腿，加地面；材質由所選布料映射至 `ClothPresets`（silk/cotton/denim）並自訂 density、triKe、triKa、edgeKe、friction、dampingRate、strainDamping（SI 單位）。
- Three.js 使用 WebGLRenderer，`createWorld` 不傳 device，NeDO 以 headless WebGPU + async ring bridge 同步；`fixedDt 1/300`、`solverIterations 5`、`precision 'auto'`、`contact.refreshMode 'dat-exact'`、`analyticSurfaceContact true`。
- 需要 WebGPU（桌面版 Chrome／Edge 最佳）；不支援、找不到 GPU adapter、下載失敗或布料網格驗證失敗時，會分別顯示原因並保留參數化預覽，不會誤報為 WebGPU 問題。啟動前會驗證布料網格（未引用頂點、退化三角形、索引越界、pinned 頂點）。改動款式時會自動（debounce）重建布料。
- 碰撞體按 S 曲線軀幹、目前姿勢的腿部與鞋尖／鞋跟建立；椅子本身不在 NeDO 模擬內，坐姿啟動時後襬可能穿椅，站立／行走效果較準確（頁面會提示）。

## 授權

NeDO-Web-Sim 為 Apache-2.0；Three.js 為 MIT。本站內容為 EdU Space 教學與設計工具，尺寸與風險指標僅供參考。
- 爆衩模擬 Slit-burst simulation: 9 actions （站立雙腿橫向開合、一字碼、粗腿張開腿坐開、高抬腿、深蹲、跨步上樓梯、盤腿、側弓步、踢腿）, per-action frequency/amplitude/force/repetitions and depth/angle/height settings, slit-top position relative to the thickest part of the thigh (risk peaks exactly there), thigh thickness, fabric strength and stitch type; heuristic strain model with per-cycle and cumulative (fatigue) burst probability （模擬估算，非統計概率）, strain heatmap and tension wrinkles at the slit top, progressive damage stages （安全 → 拉扯皺褶 → 線頭鬆脫／小裂口 → 爆衩）, fabric-specific tear shapes (silk clean rip, cotton/linen fray, stretch-satin stretch-then-snap, brocade stiff crack, lace/chiffon wide tear) extending the actual slit, seeded/random rolls, repair/reset and results log. Actions move the whole body: cross-legged sits on the ground with the garment pooling around, high leg lift carries the front panel up over the thigh, deep squat drops the hips near the heels, stair step-up strides onto the step and rises onto it, kick chambers then snaps out and recoils.
