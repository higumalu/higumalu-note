---

title: pydicomRT｜"Dose 模組增強 — 更新製造商資訊與 RT Plan 序列處理"
date: 2025-10-28 12:00:00
updated: 2025-10-28 12:00:00
tags: [pydicomRT, 開發日誌]
categories: pydicomRT 開發日誌
---

## ✨ Dose 模組增強 — 更新製造商資訊與 RT Plan 序列處理

**Commit:** `5794584`  
**版本：** v0.6.1  
**日期：** 2025-10-28

---

### 📋 變動內容

這次我對 Dose 模組的 `builder.py` 進行了幾項重要的修正和增強：

1. **製造商名稱標準化** — 將 `Manufacturer` 和 `InstitutionName` 從 `"higumalu"` 更新為 `"pydicomRT"`，讓輸出的 DICOM 檔案更具專業性。

2. **RT Plan 參照序列處理** — 我新增了兩個函數 `add_rf_rt_plan_seq_from_dose_ds` 和 `add_rf_rt_plan_seq_from_plan_ds`，用於正確處理劑量資料與放射治療計畫之間的參照關係。這是 DICOM RT 標準中非常重要的環節，確保劑量資料可以正確關聯到原始的治療計畫。

3. **PixelRepresentation 修正** — 將 `PixelRepresentation` 從 `True`（布林值）改為 `1`（整數），確保符合 DICOM 標準的規範。

### 📁 受影響檔案

```
src/pydicomrt/dose/builder.py
  - 製造商名稱更新（2處）
  - 新增 RT Plan 參照處理函數（31行）
  - PixelRepresentation 修正（1處）
```

---

### 💭 熊熊的開發心得

**Q1: 為什麼 RT Plan 參照序列這麼重要？沒有正確設定會有什麼問題？**
> 這個我剛開始也沒特別注意，後來研究 DICOM 標準時才發現，RT Plan 和 Dose 之間的關聯是靠這個參照序列建立起來的。如果沒有正確設定，很多臨床軟體根本讀不出劑量和計畫之間的對應關係，等於這筆劑量資料就變成孤兒了。

**Q2: PixelRepresentation 的差異在實際應用中有影響嗎？**
> 這個問題折騰我一陣子。原本用 `True`（布林值）讓 Python 跑得很開心，但 DICOM 標準要求這是個整數欄位。送出資料時雖然 pydicom 有時會幫我自動轉換，但保險起見還是改成 `1` 比較安心，避免某些 Viewer 解讀不一致。

**Q3: 未來劑量模組的發展方向是什麼？**
> 目前 Dose 模組還有滿多可以加強的地方。劑量統計計算、DVH（劑量體積直方圖）產出、還有和 Registration 的整合——這些都是臨床上常見的需求。希望之後能把這塊做得更完整。

---

📂 **查看完整差異：** [GitHub](https://github.com/higumalu/pydicomRT/commit/5794584)