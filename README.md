# 泡泡對話（AI Chat Studio）

繁體中文聊天創作工作室，使用 React、TypeScript 與 Vite。AI 對話預設使用本機內建台詞，不需要金鑰；使用者可在聊天室的「AI 模式」貼上自己的 Gemini 金鑰，由瀏覽器直接呼叫。資料與金鑰都只存在使用者裝置的 `localStorage`。

## 啟動

```bash
pnpm install
pnpm dev
```

開啟終端機顯示的本機網址。正式建置：

```bash
pnpm typecheck
pnpm build
pnpm preview
```

## 操作

- 首頁可進入 AI 創作、建立單人聊天或建立三人 AI 群組。
- 聊天泡泡可點開操作選單，支援編輯、複製、重新生成與刪除；輸入框可送出訊息並取得 Mock AI 回覆。
- 主題頁可選七種內建主題、自訂泡泡和文字顏色、上傳背景。
- 收藏館可重新開啟、複製、搜尋及刪除專案。專案變更會自動寫入瀏覽器 localStorage。
- 聊天選單中的「匯出圖片」可輸出 PNG 長圖。

## 後續接入正式 AI

目前聊天邏輯集中於 `src/App.tsx` 的 Mock 回覆與生成函式。正式接入時，將其抽至 `AIProvider` 介面並以伺服器端 API route 呼叫模型；金鑰放在伺服器環境變數，回傳符合 `Project`/`Msg` 型別的 JSON，再由聊天室元件呈現。

## 發布到 GitHub Pages

1. 將此專案推送到 GitHub repository 的 `main` 或 `master` 分支。
2. 在 repository 的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
3. 推送程式碼後，`.github/workflows/deploy-pages.yml` 會自動建置並發布 `dist`。
4. 到 repository 的 **Actions** 查看部署結果；成功後，在 **Settings → Pages** 可看到網站網址。

網站使用相對資源路徑，可放在 `https://<帳號>.github.io/<repository>/`。GitHub Pages 網站對外公開；聊天專案仍存在使用者目前裝置的瀏覽器 `localStorage`，不會上傳或跨裝置同步。
