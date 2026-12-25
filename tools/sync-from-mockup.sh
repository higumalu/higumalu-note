#!/bin/sh
# 把設計稿（variant-slant2）的樣式、腳本和圖片放進佈景 themes/kumaki，並改好路徑。設計改了就再跑一次。
#
#   tools/sync-from-mockup.sh [設計稿資料夾]                     複製，並列出設計稿的標記有哪些地方變了
#   tools/sync-from-mockup.sh [設計稿資料夾] --dark <暗色資料夾>  另外放進暗色模式（css、js、圖和按鈕）
#   tools/sync-from-mockup.sh [設計稿資料夾] --accept            標記已經照著改好，記住這一版
#
# 設計稿十分鐘內還有檔案在變就會停下來，免得抄到做一半的圖。確定做完了再加 --now。
#
# 不要直接改這些檔案，下次會被蓋掉：source/css/style.css、source/js/{covers,quotes,home,post}.js、
# source/img/{hero,thumb,wash}-*.webp、layout/_partial/{fonts,dark-head,dark-button}.ejs。自己的樣式寫在 source/css/pages.css。
set -eu
exec node "$(dirname "$0")/sync-from-mockup.js" "$@"
