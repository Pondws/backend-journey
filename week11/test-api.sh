#!/usr/bin/env bash
BASE="http://localhost:3000"
J="Content-Type: application/json"
EMAIL="test$RANDOM@example.com"       # สุ่มอีเมลใหม่ทุกครั้ง จะได้ไม่ชนกับ 409

curl -s -o /dev/null -X POST "$BASE/auth/register" -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"password123\"}"
TOKEN=$(curl -s -X POST "$BASE/auth/login" -H "$J" -d "{\"email\":\"$EMAIL\",\"password\":\"password123\"}" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
A="Authorization: Bearer $TOKEN"
echo "ทดสอบด้วย $EMAIL"

check() {
  local expected=$1; shift
  local label=$1; shift
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" "$@")
  if [ "$code" = "$expected" ]; then
    echo "✅ $code  $label"
  else
    echo "❌ $code  $label  (ควรได้ $expected)"
  fi
}

echo "--- สร้างโน้ตสำหรับทดสอบ ---"
RES=$(curl -s -X POST "$BASE/notes" -H "$J" -d '{"text":"curl test","id":1,"done":true}')
echo "$RES"
ID=$(echo "$RES" | grep -o '"id":[0-9]*' | cut -d: -f2)
if [ -z "$ID" ]; then
  echo "⚠️ สร้างโน้ตไม่สำเร็จ (โน้ตอาจเต็ม MAX_NOTES แล้ว) ลบโน้ตเก่าทิ้งก่อนแล้วรันใหม่"
  exit 1
fi
echo "ได้ id = $ID  (done ต้องเป็น false)"
echo

echo "--- GET ---"
check 200 "health"                     "$BASE/health"
check 200 "list ทั้งหมด"                "$BASE/notes"
check 200 "list ?done=true"            "$BASE/notes?done=true"
check 400 "list ?done=maybe"           "$BASE/notes?done=maybe"
check 200 "get by id"                  "$BASE/notes/$ID"
check 400 "get id ไม่ใช่ตัวเลข"          "$BASE/notes/abc"
check 404 "get id ที่ไม่มีอยู่"           "$BASE/notes/999999"

echo "--- POST ---"
check 400 "text ว่าง"                   -X POST "$BASE/notes" -H "$J" -d '{"text":""}'
check 400 "text เป็นตัวเลข"              -X POST "$BASE/notes" -H "$J" -d '{"text":123}'
check 400 "JSON พัง"                    -X POST "$BASE/notes" -H "$J" -d 'not json'
check 400 "ไม่ส่ง body"                  -X POST "$BASE/notes" -H "$J"

echo "--- PATCH ---"
check 200 "แก้ done"                    -X PATCH "$BASE/notes/$ID" -H "$J" -d '{"done":true}'
check 200 "แก้ text"                    -X PATCH "$BASE/notes/$ID" -H "$J" -d '{"text":"updated"}'
check 400 "body ว่าง {}"                 -X PATCH "$BASE/notes/$ID" -H "$J" -d '{}'
check 400 "done ผิด type"               -X PATCH "$BASE/notes/$ID" -H "$J" -d '{"done":"yes"}'
check 404 "id ที่ไม่มีอยู่"               -X PATCH "$BASE/notes/999999" -H "$J" -d '{"done":true}'

echo "--- DELETE ---"
check 204 "ลบ"                         -X DELETE "$BASE/notes/$ID"
check 404 "ลบซ้ำ"                       -X DELETE "$BASE/notes/$ID"
check 404 "get หลังลบ"                  "$BASE/notes/$ID"

echo "--- อื่น ๆ ---"
check 404 "route ที่ไม่มีอยู่"            "$BASE/hello"

# Login
# J="Content-Type: application/json"
# B="http://localhost:3000"
# login() { curl -s -X POST $B/auth/login -H "$J" -d "{\"email\":\"$1\",\"password\":\"password123\"}" | grep -o '"token":"[^"]*"' | cut -d'"' -f4; }
# POND=$(login pond@example.com)
# echo "token: ${POND:0:20}..."

# curl -s -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d "{\"email\":\"pond@example.com\",\"password\":\"password1\"}"

# for i in 1 2 3; do curl -s -o /dev/null -w "%{http_code} " -X POST $B/auth/login -H "$J" -d '{"email":"pond@example.com","password":"wrong"}'; done; echo