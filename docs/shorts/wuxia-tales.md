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
| 11 | 제작 20261217-snow-meditation | Snow Meditation | 눈보라 속에서도 눈이 쌓이지 않는 사부의 명상을 Yun이 따라 한다 | Yun은 눈사람이 되고, 사부는 뜨거운 찻주전자 위에 앉아 있었다 | Wisdom is staying warm on purpose. |
| 12 | 제작 20261223-catch-the-wind | Catch the Wind | "바람을 잡아라"는 사부의 말에 Yun이 하루 종일 허공을 벤다 | 사부가 건넨 건 연. 바람을 타는 연을 보며 깨닫는다 | Don't fight the wind. Ride it. |
| 13 | 제작 20261229-the-frozen-pond | The Frozen Pond | 얼어붙은 연못 위에서 검술 수련, Yun은 계속 미끄러진다 | 사부는 찻잔 하나 흘리지 않고 춤추듯 미끄러진다. 비결은 무릎을 낮추는 것 | Balance first. Then the sword. |
| 18 | 예정 | Hot Spring Training | 겨울 온천, Yun은 극한의 인내 수련인 줄 알고 버틴다 | 사부는 그냥 목욕이 하고 싶었을 뿐. 둘이 귤을 나눠 먹는다 | Rest is part of the training. |
| 17 | 예정 | The Lost Gourd | 사부의 호리병이 사라져 Yun이 온 산을 수색한다 | 호리병은 사부가 베고 자던 베개 속에 있었다 | Look close before you look far. |
| 15 | 예정 | Snow Master | 사부가 잠든 밤, Yun이 사부 모양 눈사람을 세워 도관을 지킨다 | 산적들이 눈사람 사부를 보고 줄행랑, 진짜 사부는 코를 곤다 | Sometimes your name does the fighting. |
| 14 | 예정 | The Fog Duel | 짙은 산안개 속, 보이지 않는 상대가 칼 부딪치는 소리를 낸다 | 소리의 정체는 사부가 처마에 달아 둔 대나무 풍경 | Fear is louder in the fog. |
| 16 | 예정 | Moon in the Pond | 연못에 비친 달을 베려는 Yun, 벨수록 달이 부서진다 | 사부가 물이 잔잔해지길 기다려 찻잔에 온전한 달을 담는다 | Stillness shows what chasing breaks. |
| 19 | 예정 | The Unbreakable Stance | Yun이 "아무도 날 못 쓰러뜨린다"며 마을에 도전장을 낸다 | 힘센 장정들은 못 했는데, 꼬마의 간지럼 한 번에 넘어진다 | Strength isn't the only way to win. |
| 20 | 예정 | The Longest Night | 동짓날 가장 긴 밤, Yun이 혼자 도관을 지키겠다고 나선다 | 새벽에 돌아보니 사부가 밤새 뒤에서 차를 끓이며 지키고 있었다 | Someone is always watching your back. |

2026-12-11 영주 요청: 11~20번 새 아이디어 목록(겨울·날씨 사건 소재 위주 — 2026-46~49 주간 리포트에서 날씨·계절 단편이 4주 연속 그 주 1위, 생일 소재는 당분간 피함). 상태 '예정'으로 바로 제작 순서에 넣음.
