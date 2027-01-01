# 星命秘境 PRO MAX（免會員版）

## 使用方式
- 不需要會員、註冊或登入。
- 個人命盤資料保存在目前裝置瀏覽器的 localStorage。
- AI API 由伺服器端呼叫，API key 不會放進前端。

## 本機啟動
1. 安裝 Node.js 20 或更新版本。
2. 在專案目錄執行 `npm install`。
3. 複製 `.env.example` 為 `.env`，設定 `OPENAI_API_KEY` 與 `OPENAI_MODEL`。
4. 執行 `npm run server` 與 `npm run dev`。
5. 開啟 Vite 顯示的網址。

## 功能狀態與重要限制
- OpenAI Responses API：已接線；需設定伺服器端 API key 與可用模型。API 費用與 ChatGPT 訂閱分開計算。
- 國曆轉農曆：使用 `lunar-javascript`；正式使用仍需測試時區、節氣與換日邊界。
- 塔羅：78 張牌義資料庫，含正位及逆位。
- 姓名五格：計算器要求提供經核對的康熙筆畫資料；不會杜撰筆畫。
- 紫微：未接入經驗證的十四主星排盤引擎前，會拒絕產生虛構星曜。
- 每日、每月、每年運勢：由伺服器端 AI API 生成反思型解讀。
- 免會員資料保存：使用瀏覽器 localStorage；清除瀏覽器網站資料可能導致資料遺失。
- 公開部署 AI API 前，必須加上速率限制、用量上限、濫用監控及必要的隱私告知，避免匿名端點被濫用產生 API 費用。
- 命理解讀僅供娛樂與自我反思，不是醫療、法律或投資建議。


## Netlify + Render 部署
1. 將整個 `xingming-pro-max` 資料夾推送到 GitHub repository。
2. 在 Render 建立 New > Blueprint，選擇該 repository，Render 會讀取 `render.yaml`。
3. Render 服務建立後，在 Environment 設定：
   - `OPENAI_API_KEY`：OpenAI API key（只放 Render，不放 GitHub/Netlify）。
   - `OPENAI_MODEL`：你 API 帳戶可用的模型名稱。
   - `APP_ORIGIN`：Netlify 網站網址，例如 `https://你的網站.netlify.app`。
4. 在 Netlify 新增網站，選擇 Import an existing project，連接同一個 GitHub repository。
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
5. Netlify 部署完成後，取得 `https://....netlify.app` 網址。
6. 把 `netlify.toml` 裡 `REPLACE-WITH-YOUR-RENDER-SERVICE.onrender.com` 換成 Render 實際服務網域，重新推送 GitHub；Netlify 會自動重新部署。
7. 開啟 Netlify 網站，測試 `/api/health`。若 AI 顯示未設定，檢查 Render 的 `OPENAI_API_KEY` 和 `OPENAI_MODEL`。
8. 公開匿名 AI API 前，請先在 Render/代理層加上速率限制與費用上限，避免被濫用。

注意：Render 免費方案可能休眠，首次請求會較慢；方案與限制以 Render 當前頁面為準。
