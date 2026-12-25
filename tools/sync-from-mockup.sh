#!/bin/sh
# 把設計稿（variant-slant2 和 variant-dark）的樣式、腳本和圖片放進佈景 themes/kumaki，並改好路徑。設計改了就再跑一次。
#
#   tools/sync-from-mockup.sh             複製，並列出設計稿的標記有哪些地方變了
#   tools/sync-from-mockup.sh --now       同上，但不等設計稿十分鐘沒有變動（確定做完了才用）
#   tools/sync-from-mockup.sh --accept    標記已經照著改好，記住這一版
#   （圖檔小得可疑時會停下來，看過沒問題再加 --small）
#
# 全部檢查過才寫入。少一張圖、有檔案只寫了一半，都會停下來，佈景保持原樣。
#
# 其他資料夾：tools/sync-from-mockup.sh <設計稿> --dark <暗色>。只要亮色的部分：--no-dark。
#
# 不要直接改這些檔案，下次會被蓋掉：
#   source/css/{style,theme-dark,theme-dark-nojs,daynight}.css
#   source/js/{covers,quotes,home,post,covers-dark,daynight}.js
#   source/img/{hero,thumb,wash}-*.webp、lib/pictures.json（每張圖加入的日期）
#   layout/_partial/{dark-head,dark-button}.ejs
# 自己的樣式寫在 source/css/pages.css。
# 設計稿的 Google 字型連結不會抄過來，網站建置時自己做字型（themes/kumaki/scripts/fonts.js）。
set -eu
exec node "$(dirname "$0")/sync-from-mockup.js" "$@"
