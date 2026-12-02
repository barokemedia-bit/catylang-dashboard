#!/bin/zsh
# dist/ 를 GitHub Pages(gh-pages 브랜치)에 배포합니다.
# 사용: ./publish.sh "커밋 메시지"
set -e
cd "$(dirname "$0")"
git add -A
git diff --cached --quiet || git commit -q -m "${1:-Refresh CatyLang data $(TZ=Asia/Seoul date '+%Y-%m-%d %H:%M') KST}"
git push -q github main
git push -q -f github "$(git subtree split -q --prefix dist):refs/heads/gh-pages"
echo "배포 요청 완료 → https://barokemedia-bit.github.io/catylang-dashboard/ (1~2분 뒤 반영)"
