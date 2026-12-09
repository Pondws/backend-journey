#!/usr/bin/env bash
BASE="${BASE:-http://localhost:3000}"
J="Content-Type: application/json"
EMAIL="test$RANDOM@example.com"

echo "--- สมัครและล็อกอินด้วย $EMAIL ---"
curl -s -o /dev/null -w "register: %{http_code}\n" -X POST "$BASE/auth/register" -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"password123\"}"
TOKEN=$(curl -s -X POST "$BASE/auth/login" -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"password123\"}" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
  echo "⚠️ ล็อกอินไม่สำเร็จ (อาจโดน rate limit) หยุดทดสอบ"
  exit 1
fi
A="Authorization: Bearer $TOKEN"

check() {
  local expected=$1; shift
  local label=$1; shift
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$@")
  if [ "$code" = "$expected" ]; then echo "✅ $code  $label"; else echo "❌ $code  $label  (ควรได้ $expected)"; fi
}

echo "--- สร้างโน้ตสำหรับทดสอบ ---"
RES=$(curl -s -X POST "$BASE/notes" -H "$J" -H "$A" -d '{"text":"curl test","id":1,"done":true}')
echo "$RES"
ID=$(echo "$RES" | grep -o '"id":[0-9]*' | cut -d: -f2)
[ -z "$ID" ] && { echo "⚠️ สร้างโน้ตไม่สำเร็จ"; exit 1; }
echo

echo "--- auth ---"
check 200 "me"                         "$BASE/auth/me" -H "$A"
check 401 "me ไม่มี token"               "$BASE/auth/me"
check 401 "notes ไม่มี token"            "$BASE/notes"

echo "--- GET ---"
check 200 "health"                     "$BASE/health"
check 200 "list ทั้งหมด"                "$BASE/notes" -H "$A"
check 200 "list ?done=true"            "$BASE/notes?done=true" -H "$A"
check 400 "list ?done=maybe"           "$BASE/notes?done=maybe" -H "$A"
check 200 "get by id"                  "$BASE/notes/$ID" -H "$A"
check 400 "get id ไม่ใช่ตัวเลข"          "$BASE/notes/abc" -H "$A"
check 404 "get id ที่ไม่มีอยู่"           "$BASE/notes/999999" -H "$A"

echo "--- POST ---"
check 400 "text ว่าง"                   -X POST "$BASE/notes" -H "$J" -H "$A" -d '{"text":""}'
check 400 "JSON พัง"                    -X POST "$BASE/notes" -H "$J" -H "$A" -d 'not json'

echo "--- PATCH ---"
check 200 "แก้ done"                    -X PATCH "$BASE/notes/$ID" -H "$J" -H "$A" -d '{"done":true}'
check 400 "body ว่าง {}"                 -X PATCH "$BASE/notes/$ID" -H "$J" -H "$A" -d '{}'
check 404 "id ที่ไม่มีอยู่"               -X PATCH "$BASE/notes/999999" -H "$J" -H "$A" -d '{"done":true}'

echo "--- remind ---"
check 202 "ตั้งเตือน 10 วินาที"            -X POST "$BASE/notes/$ID/remind" -H "$J" -H "$A" -d '{"delaySeconds":10}'

echo "--- DELETE ---"
check 204 "ลบ"                         -X DELETE "$BASE/notes/$ID" -H "$A"
check 404 "ลบซ้ำ"                       -X DELETE "$BASE/notes/$ID" -H "$A"

echo "--- อื่น ๆ ---"
check 404 "route ที่ไม่มีอยู่"            "$BASE/hello"