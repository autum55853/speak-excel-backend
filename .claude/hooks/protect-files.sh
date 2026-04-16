#!/bin/bash
# 敏感檔案保護 hook
# 阻止 Claude 直接編輯敏感檔案

TOOL_INPUT=$(cat)
FILE_PATH=$(echo "$TOOL_INPUT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('file_path','') or d.get('path',''))" 2>/dev/null)

PROTECTED_PATTERNS=(
  "\.env$"
  "\.env\..*"
  "package-lock\.json$"
  "yarn\.lock$"
  "pnpm-lock\.yaml$"
  "\.sqlite$"
  "\.sqlite3$"
  "dist/"
)

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if echo "$FILE_PATH" | grep -qE "$pattern"; then
    echo "blocked: 禁止直接編輯敏感檔案：$FILE_PATH" >&2
    exit 2
  fi
done

exit 0
