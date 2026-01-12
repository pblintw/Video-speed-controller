# 🎬 Video Speed Controller

一個簡單易用的 Chrome 擴充功能，讓你可以輕鬆控制任何 HTML5 影片的播放速度。

## ✨ 功能特色

- 🎮 **快捷鍵控制** - 使用鍵盤快速調整速度
- 🖱️ **滑鼠控制** - 點擊按鈕或滾輪調整
- 📊 **速度指示器** - 即時顯示當前播放速度
- 💾 **記憶功能** - 自動記住上次的速度設定
- 🌐 **全網站支援** - 適用於 YouTube、Netflix、Bilibili 等所有網站

## ⌨️ 快捷鍵

| 按鍵 | 功能 |
|------|------|
| `D` | 加速 (+0.1x) |
| `S` | 減速 (-0.1x) |
| `R` | 重設為 1x |
| `Z` | 倒退 10 秒 |
| `X` | 快進 10 秒 |

## 📦 安裝方式

### 方法一：開發者模式安裝

1. 下載此專案的所有檔案
2. 開啟 Chrome 瀏覽器，前往 `chrome://extensions/`
3. 開啟右上角的「開發人員模式」
4. 點擊「載入未封裝項目」
5. 選擇 `video-speed-controller` 資料夾
6. 完成！擴充功能已安裝

### 方法二：打包成 .crx 檔案

1. 前往 `chrome://extensions/`
2. 開啟「開發人員模式」
3. 點擊「封裝擴充功能」
4. 選擇專案資料夾
5. 產生的 .crx 檔案可分享給他人安裝

## 🎯 使用方式

1. **透過控制面板**：將滑鼠移到影片上，右上角會出現控制面板
2. **透過快捷鍵**：在影片頁面直接按快捷鍵
3. **透過彈出視窗**：點擊工具列上的擴充功能圖示

## 📁 檔案結構

```
video-speed-controller/
├── manifest.json      # 擴充功能設定檔
├── content.js         # 內容腳本（影片控制邏輯）
├── styles.css         # 樣式表
├── popup.html         # 彈出視窗介面
├── popup.js           # 彈出視窗邏輯
├── icons/
│   ├── icon16.png     # 16x16 圖示
│   ├── icon48.png     # 48x48 圖示
│   └── icon128.png    # 128x128 圖示
└── README.md          # 說明文件
```

## ⚙️ 自訂設定

如需修改預設設定，請編輯 `content.js` 中的 `CONFIG` 物件：

```javascript
const CONFIG = {
  speedStep: 0.1,        // 每次調整的速度增量
  minSpeed: 0.1,         // 最小速度
  maxSpeed: 16,          // 最大速度
  showIndicator: true,   // 是否顯示速度指示器
  indicatorTimeout: 1000 // 指示器顯示時間（毫秒）
};
```

如需修改快捷鍵，請編輯 `SHORTCUTS` 物件：

```javascript
const SHORTCUTS = {
  speedUp: 'd',          // 加速
  speedDown: 's',        // 減速
  reset: 'r',            // 重設為 1x
  rewind: 'z',           // 倒退 10 秒
  forward: 'x'           // 快進 10 秒
};
```

## 📝 注意事項

- 某些網站可能會覆蓋快捷鍵，這時請使用滑鼠控制
- 在輸入框打字時，快捷鍵會自動停用
- 速度範圍：0.1x ~ 16x

## 📄 授權

MIT License
