# Wuxia Tales — 무협·동양 판타지 단편

> 상태: **승인·제작 중 (2026-11-01, 영주)**. 계획·고정 출연진 시트 모두 승인. noon 레인에서 매일 번갈아 제작한다.

`config/series.json`: `wuxia-tales` · kind anthology · noon 레인 · 고정 태그 `#무협 #동양판타지 #wuxia`.
무대: 안개 낀 산 위 작은 도관, 대나무 숲, 산 아래 찻집·장터. 먹색 산 + 옥색·주홍 포인트(수묵 느낌의 단색 면).
공식: 의욕 넘치는 제자의 '무림 대결' → 졸고만 있는 사부의 엉뚱한 한 수 → 진짜 고수는 따로 있었다는 반전. 싸움은 코믹하게, 피·부상 묘사 없음.

## 고정 출연진 (시트 필요)

| 이름 | 설명 | 색 | 시트 |
| --- | --- | --- | --- |
| Yun | 12살 견습 검객 소녀. 높이 묶은 머리에 옥색 머리끈, 옥색 무복 + 주홍 허리띠, 목검. 의욕은 천하제일, 실력은 아직 | 무복 옥색 #4FA58E · 허리띠 주홍 #E0603A · 머리 먹색 #2B2735 | 승인 (2026-11-01, 영주; `characters/yun.js` · 시트 `characters/sheets/yun-sheet.png`; 표정 8 · 동작 11: run·guard·slash·salute 포함) |
| 사부 Gu | 작고 동그란 노사부. 정수리에 작은 상투 하나, 늘 감은 눈, 허리에 찻물 든 호리병. 늘 졸지만 무림 최강 | 회색 도포 #8C8FA3 · 호리병 #C98B4A · 흰 눈썹 | 승인 (2026-11-01, 영주; `characters/gu.js` · 시트 `characters/sheets/gu-sheet.png`; 표정 7 · 동작 10: sip·doze·poke·meditate 포함) |
| 무림인·산적·찻집 손님 | 실루엣·뒷모습 | — | 불필요 |

피할 것: 길게 늘어진 흰 눈썹·수염의 노고수(유명 영화 캐릭터), 동물 사부, 유명 작품의 검법 이름·문파 이름.

## 아이디어 목록

교훈+코미디 공식(2026-11-01 영주 승인): 웃긴 시도 2~3번 → 반전 → 마지막 문장이 교훈 한 줄. `episode.json` 의 `lesson` 에 교훈(영어, 카드 2줄·약 60자 이내)을 넣으면 끝 2.4초에 TODAY'S LESSON 카드가 뜬다.

| # | 상태 | 제목 | 로그라인 | 반전 | 교훈 (TODAY'S LESSON 카드) |
| --- | --- | --- | --- | --- | --- |
| 1 | 제작 20261101-the-sleeping-master | The Sleeping Master | 산적들이 도관을 습격하고, Yun이 사부를 깨우려 애쓴다 | 사부는 자면서 뒤척인 것만으로 산적을 전부 쓰러뜨렸다 | Calm beats panic, even in your sleep. |
| 2 | 제작 20261106-one-thousand-steps | One Thousand Steps | 무공을 배우려면 계단 천 개를 매일 오르라는 사부 | 계단 끝 찻집에서 사부가 매일 시킨 건 찻값 심부름 | The training was hidden in the chores. |
| 3 | 제작 20261109-the-sword-that-bowed | The Sword That Bowed | 결투를 신청한 떠돌이 검객에게 Yun이 맞선다 | 상대 검이 먼저 고개를 숙인다. 사부가 아침에 찻잔으로 휘어 놓은 검 | True strength doesn't need to show off. |
| 4 | 제작 20261112-bamboo-leaf-duel | Bamboo Leaf Duel | 떨어지는 대나무 잎 백 장을 베는 수련 | Yun은 하나도 못 벴는데, 사부 찻잔 위엔 잎 백 장이 가지런히 | Stop chasing. Let it come to you. |
| 5 | 제작 20261115-the-teahouse-rumor | The Teahouse Rumor | 찻집에서 "천하제일 고수가 이 마을에 산다"는 소문 | 손님들이 가리킨 건 늘 외상만 하는 졸린 노인, 사부 Gu | Don't judge a master by his naps. |
| 6 | 제작 20261118-lightness-skill | Lightness Skill | 경공을 배워 지붕 위를 달리고 싶은 Yun | 첫 성공은 사부의 호리병을 쫓다가. 본인은 모른다 | You learn fastest when you forget to worry. |
| 7 | 제작 20261121-the-secret-manual | The Secret Manual | 사부의 비급서를 몰래 펼친 Yun | 비급서에 적힌 건 찻잎 우리는 법. 그대로 했더니 내공이 늘었다 | No secret. Just tea, patience, and every day. |
| 8 | 제작 20261124-rain-without-getting-wet | Rain Without Getting Wet | 빗속을 젖지 않고 걷는 사부 | 비법은 무공이 아니라 Yun이 몰래 받쳐 준 우산이었다 | Even masters stay dry because someone holds the umbrella. |
| 9 | 제작 20261127-the-challenger | The Challenger | 무림 고수가 사부에게 도전하러 산에 오른다 | 사부 대신 나간 Yun에게 지고, 고수는 제자로 들어오고 싶어 한다 | Respect wins more than victory. |
| 10 | 제작 20261205-masters-birthday | Master's Birthday | Yun이 사부 생일 선물로 첫 검무를 준비한다 | 엉망인 검무를 끝까지 본 사부가 처음으로 눈을 뜬다 | Effort is the best gift. |
