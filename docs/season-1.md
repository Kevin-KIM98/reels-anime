# Season 1 — 3,650 Days (30편)

마왕을 쓰러뜨린 대마법사 Adam이 일곱 살 몸으로 회귀했다. 지식은 그대로지만 몸은 약하고, 마왕은 10년 뒤 돌아온다.
시즌 1은 첫 한 달: 몸을 단련하고, 첫 동료를 모으고, 마법학교에 들어가고, 마왕의 그림자가 다가오는 것을 알아챈다.

매일 예약 작업은 아래 표에서 **상태가 '예정'인 가장 앞 편**을 만든다. 만들고 나면 상태를 `제작 <episode id>`로 바꾼다.
제목·로그라인·반전은 출발점이다. 대본에서 더 재미있게 다듬어도 되지만, 반전 포인트와 다음 편으로 이어지는 떡밥은 지킨다.

## 시나리오 유형 (매일 바뀌게)

| 기호 | 유형 | 느낌 |
| --- | --- | --- |
| C | 코미디 | 대마법사의 지식 vs 아이 몸의 실패 개그 |
| A | 액션 | 작은 마법을 지혜로 조합해 이기는 전투 |
| M | 미스터리 | 마왕·미래와 관련된 떡밥 |
| E | 감동 | 동료·스승·가족, 전생의 후회를 이번엔 바로잡기 |
| T | 시간 반전 | 미래 지식을 써서 사건을 바꾸거나, 그 지식이 뜻밖에 빗나감 |
| D | 일상·수련 | 단련 과정, 작은 성장 |

규칙: 같은 유형을 이틀 연속 쓰지 않는다(표 순서가 이미 그렇게 짜여 있다). 매 편 마지막 문장은 '한 줄 여운' 또는 다음 편 떡밥.
벽의 날짜 눈금(3,650일 카운트다운)은 편마다 하루씩 줄어든다: N화 = `3,651 - N`일 남음.

## 등장인물

| 이름 | 설명 | 색 | 시트 상태 |
| --- | --- | --- | --- |
| Adam | 7살 몸의 대마법사. 주인공 | 보라 #7B5CD6 · 별빛 노랑 #FFD166 · 남색 #22223B | 승인 (2026-10-29; 셀 셰이딩 2026-10-30 · v2 선·눈·손 2026-10-31 승인) · **3D 승인 2026-11-25** (`characters/adam3d.js`, 시트 `characters/sheets3d/adam3d-sheet.png`) |
| Lina | 8살 울보 꼬마. 전생에서 '검성'이 된 Adam의 동료 | 머리 #E8704F · 코랄 #FF9F80 · 크림 #FFF3DC · 남색 | 승인 (2026-10-30, 시트 `characters/sheets/lina-sheet.png`; 셀 셰이딩 2026-10-30 · v2 선·눈·손 2026-10-31 승인) · **3D 승인 2026-11-25** (`characters/lina3d.js`, 시트 `characters/sheets3d/lina3d-sheet.png`) |
| Mochi | Adam의 모자를 집으로 삼은 슬라임 펫. 마왕 마나를 감지 | 민트 #7FD6C2 · 검게 변하면 #2C2A45 + 붉은 눈 | 승인 (2026-10-30, 시트 `characters/sheets/mochi-sheet.png`; 셀 셰이딩 2026-10-30 · v2 선·눈·손 2026-10-31 승인) · **3D 승인 2026-11-25** (`characters/mochi3d.js`, Adam 시트에 함께) |
| Oren | 새벽마다 산책하는 노인. 전생에서 Adam을 지키다 죽은 스승 | 회청색 목도리 #6B7FA6 · 갈색 조끼 · 흰 역삼각형 턱수염 | 승인 (2026-10-30, 역삼각형 턱수염으로 수정 후, 시트 `characters/sheets/oren-sheet.png`; 셀 셰이딩 2026-10-30 · v2 선·눈·손 2026-10-31 승인) · **3D 승인 2026-11-25** (`characters/oren3d.js`, 시트 `characters/sheets3d/oren3d-sheet.png`) |
| Cedric | 금발 곱슬 귀족 천재 소년. 라이벌에서 동료로 | 금발 #F2C94C · 초록 조끼 #3E8A65 · 망토 #2F6B4F | 승인 (2026-10-30, 시트 `characters/sheets/cedric-sheet.png`; 셀 셰이딩 2026-10-30 · v2 선·눈·손 2026-10-31 승인) · **3D 승인 2026-11-25** (`characters/cedric3d.js`, 시트 `characters/sheets3d/cedric3d-sheet.png`) |
| 마왕 | 실루엣만(뿔 둘·붉은 눈). `characters/world.js`의 `demonKing` | 검정 · 붉은 눈 | 실루엣이라 시트 불필요 |

새 캐릭터(인물·동물)는 **영주 승인 없이 자동 생성**한다(2026-11-01 영주 결정, 작업지시서 6장 '새 캐릭터 자동 생성').
'필요'인 캐릭터가 나오는 편에 도착하면 그 편 제작 중에 `characters/<이름>.js` 코드와 시트 PNG를 만들고, 이 표의 시트 칸을 '자동 승인 (날짜, auto-qa)'으로 적은 뒤 그대로 제작·자동 게시한다.
시트는 Claude가 `characters/<name>.js` + `characters/sheets/<name>-sheet.png`로 미리 만들어 둔다.

## 에피소드

### Arc 1 — Kid Body (1~7화) · 새 캐릭터 없음

| # | 상태 | 제목 | 유형 | 로그라인 | 반전·떡밥 |
| --- | --- | --- | --- | --- | --- |
| 1 | 제작 20261029-strongest-spell-kid-size | The Strongest Spell, Kid Size | C | 일곱 살 몸으로 깨어나 최강 주문 'Star Fall'을 외운다 | 떨어진 건 도토리 한 알. 벽에 3,650일 |
| 2 | 제작 20261031-zero-points-grand-mage | Zero Points, Grand Mage | C | 마을 학당 첫 수업, 대마법사 이론으로 칠판을 가득 채운다 | 문제는 '촛불 켜기'였다. 0점. 옆 아이는 성냥으로 만점 (18화에서 회수) |
| 3 | 제작 20261101-three-seconds-of-mana | Three Seconds of Mana | D | 새벽 마나 호흡, 3초 만에 기절 | 깨어 보니 손끝에 반딧불만 한 빛. 첫 성장 |
| 4 | 제작 20261101-the-kid-who-knew-the-rain | The Kid Who Knew the Rain | T | 내일 폭우를 알고 수확을 서두르자고 외치지만 아무도 안 믿는다 | 비가 온 뒤, 마을 사람들이 몰래 그 말대로 했었다. 옥수수 한 바구니 |
| 5 | 제작 20261101-three-small-spells | Three Small Spells | A | 밤길에 늑대 그림자. 큰 주문은 못 쓴다 | 미끄럼·빛·소리, 작은 주문 셋을 순서대로 엮어 쫓아낸다 |
| 6 | 제작 20261104-the-wizards-allowance | The Wizard's Allowance | C | 마도서 살 돈을 벌려고 장터에서 마법 쇼 | 관객이 웃은 건 마법이 아니라 넘어지는 Adam. 그래도 동전이 쏟아진다 |
| 7 | 제작 20261105-stars-i-couldnt-save (2026-11-07 인스타에서 삭제됨 → 11-07 05:35 재게시) | Stars I Couldn't Save | E | 밤하늘 별마다 지키지 못한 전생 동료를 떠올린다 | 옆 마을에 그 동료가 아직 어린아이로 산다는 소문 → Arc 2 |

### Arc 2 — First Companions (8~14화) · Lina, Mochi

| # | 상태 | 제목 | 유형 | 로그라인 | 반전·떡밥 |
| --- | --- | --- | --- | --- | --- |
| 8 | 제작 20261106-the-future-sword-saint-cries | The Future Sword Saint Cries | C | 미래의 검성 Lina를 찾아가니 울보 꼬마다 | 들개에게 쫓기던 Adam을 Lina가 막대기 하나로 구한다 |
| 9 | 제작 20261107-recruiting-is-hard | Recruiting Is Hard | E | 동료가 되어 달라고 설득한다 | Lina의 조건: "내 사탕 지켜 줘." 세상에서 제일 작은 계약 |
| 10 | 제작 20261108-a-slime-named-mochi | A Slime Named Mochi | C | 첫 몬스터 사냥, 마나 부족으로 슬라임에게 진다 | 슬라임이 Adam의 모자를 집으로 삼는다. 펫 Mochi |
| 11 | 제작 20261109-training-menu-from-the-future | Training Menu from the Future | D | 미래의 Lina가 했던 수련법을 그대로 시킨다 | 그 수련법을 만든 사람은 전생의 Adam 자신이었다 |
| 12 | 제작 20261110-the-bridge-that-breaks-tomorrow | The Bridge That Breaks Tomorrow | T | 내일 무너질 다리를 알고 막으려 한다 | 다리는 막지 못했지만, 아이들을 미리 대피시켜 모두 무사 |
| 13 | 제작 20261111-linas-first-swing | Lina's First Swing | A | Lina가 처음 진짜 검을 든다 | Adam이 몰래 바람 마법을 실어 준 걸 Lina가 눈치챈다. "다음엔 혼자 할 거야" |
| 14 | 제작 20261112-mochi-ate-the-map | Mochi Ate the Map | C | 보물 지도를 Mochi가 삼켰다 | Mochi가 뱉어 낸 자리가 진짜 보물 위치. 미래 지식보다 슬라임이 빠르다 |

### Arc 3 — Academy (15~21화) · Oren, Cedric

| # | 상태 | 제목 | 유형 | 로그라인 | 반전·떡밥 |
| --- | --- | --- | --- | --- | --- |
| 15 | 제작 20261121-too-young-for-the-academy | Too Young for the Academy | D | 왕립 마법학교 시험은 10살부터 | 예외는 하나, '현역 마법사의 추천서' |
| 16 | 제작 20261122-the-old-man-at-dawn | The Old Man at Dawn | E | 새벽마다 마주치는 노인 Oren | 전생에 Adam을 지키다 죽은 스승. 이번엔 살린다 |
| 17 | 제작 20261123-the-rival-with-golden-hair | The Rival with Golden Hair | C | 귀족 천재 Cedric이 Adam을 무시한다 | Cedric이 자랑한 '최신 이론'은 미래에 Adam이 쓴 책의 1장 |
| 18 | 제작 20261124-entrance-exam-light-a-candle | Entrance Exam: Light a Candle | T | 입학시험 과제가 '촛불 켜기'다 (2화 회수) | 이번엔 성냥 대신 마나로, 딱 촛불 하나. 합격 |
| 19 | 제작 20261125-duel-in-the-courtyard | Duel in the Courtyard | A | Cedric과 결투, 화력 차이가 크다 | 3초 버티기로 상대 마나를 바닥내 무승부 |
| 20 | 제작 20261126-the-spell-that-doesnt-exist-yet | The Spell That Doesn't Exist Yet | M | 도서관 고서에 Adam이 만든 마법진이 그려져 있다 | 저자 이름 'A.', 날짜는 10년 뒤 |
| 21 | 제작 20261127-grandpas-recommendation | Grandpa's Recommendation | E | Oren이 추천서를 써 준다 | 마지막 줄: "이 아이는 내 제자를 닮았다." Oren도 무언가 기억한다? |

### Arc 4 — The Shadow (22~28화)

| # | 상태 | 제목 | 유형 | 로그라인 | 반전·떡밥 |
| --- | --- | --- | --- | --- | --- |
| 22 | 제작 20261130-red-eyes-in-the-forest | Red Eyes in the Forest | M | 숲속에 붉은 눈 두 개 | 길 잃은 토끼였다. 그런데 옆 발자국은 사람 크기 |
| 23 | 제작 20261202-the-calendar-is-wrong | The Calendar Is Wrong | T | 기억보다 사건이 일찍 일어난다 | 누군가 미래를 바꾸고 있다. Adam 말고 또 한 명 |
| 24 | 제작 20261204-mochi-turns-black | Mochi Turns Black | M | Mochi가 갑자기 검게 변한다 | 마왕의 마나 냄새를 맡았다. Mochi는 탐지기 |
| 25 | 제작 20261206-lina-wont-cry | Lina Won't Cry | E | 마을에 그림자 습격, Lina가 처음으로 울지 않는다 | Adam을 지키려고. 미래의 검성이 깨어난다 |
| 26 | 제작 20261208-orens-last-lesson | Oren's Last Lesson | E | 전생에서 Oren이 죽던 바로 그날 | 이번엔 Adam이 막는다. Oren: "이번엔 내가 배웠구나" |
| 27 | 제작 20261210-cedrics-secret | Cedric's Secret | M | Cedric이 밤마다 숲에 간다 | 숭배자가 아니라 병든 동생의 약초를 구하러. 동료가 된다 |
| 28 | 제작 20261212-four-against-a-shadow | Four Against a Shadow | A | Adam·Lina·Cedric·Mochi의 첫 팀 전투 | 이긴 뒤 그림자가 남긴 말: "Long time no see, Adam." |

### Finale (29~30화)

| # | 상태 | 제목 | 유형 | 로그라인 | 반전·떡밥 |
| --- | --- | --- | --- | --- | --- |
| 29 | 제작 20261214-he-remembers-too | He Remembers Too | M | 꿈에 마왕이 나타난다 | "나도 다 기억해. 나도 단련 중이야." 시간 싸움은 양쪽에서 시작됐다 |
| 30 | 제작 20261216-3621-days-left | 3,621 Days Left | E | 벽 눈금 30개, 곁에는 동료 셋 | 어딘가에서 마왕도 벽에 같은 눈금을 긋고 있다. 시즌 2 예고 |
