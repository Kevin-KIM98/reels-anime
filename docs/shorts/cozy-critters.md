# Cozy Critters — 귀여운 동물 일상 단편

> 상태: **승인·제작 중 (2026-11-01, 영주)**. 계획·고정 출연진 시트 모두 승인. noon 레인에서 매일 번갈아 제작한다.

`config/series.json`: `cozy-critters` · kind anthology · noon 레인 · 고정 태그 `#귀여운동물 #힐링애니 #cuteanimation`.
무대: 할머니가 사는 작은 시골집과 마당(사람은 손·발·뒷모습만). 따뜻한 오후 햇살 톤.
그림체(2026-11-01 영주 결정): 동물은 굵은 외곽선 없이 '푹신' 그림체 — 털 그라데이션 + 털 가장자리 + 유리알 눈 + 역광(코드로만, AI 생성 도구 없음). 배경도 따뜻한 햇살·흐린 빛망울로 맞춘다.
공식: 동물의 '진지한 작전'(내레이터가 비장하게 읽어 줌) → 엉뚱한 결과 → 마지막에 귀엽거나 뭉클한 반전. 동물은 말하지 않는다.

## 고정 출연진 (시트 필요)

| 이름 | 설명 | 색 | 시트 |
| --- | --- | --- | --- |
| Tofu | 하얀 아기 고양이. 한쪽 귀 끝만 갈색, 큰 청록 눈, 꼬리가 짧고 둥글다. 호기심 많고 겁 많고 자존심 셈 | 흰 #FFF8F0 · 귀 끝 갈색 #B07A4A · 눈 청록 #3FB8A8 · 코 분홍 #F4A7A0 | 승인 (2026-11-01, 영주; '푹신' 그림체, `characters/tofu.js` · 시트 `characters/sheets/tofu-sheet.png`; 표정 8 · 동작 13) |
| Bean | 짧은 다리 갈색 강아지. 늘어진 귀, 혀를 내밀고 늘 신남, 뭐든 물어 온다 | 갈색 #C98B4A · 배·주둥이 크림 #FBE7C6 · 빨간 목줄 #D9534F | 승인 (2026-11-01, 영주; '푹신' 그림체, `characters/bean.js` · 시트 `characters/sheets/bean-sheet.png`; 표정 8 · 동작 13, fetch 는 `hold`: bone·ball·stick·glasses) |
| 할머니 | 손·발·앞치마 뒷모습만 | — | 실루엣이라 불필요 |

피할 것: 리본 단 흰 고양이(유명 캐릭터), 뚱뚱한 주황 줄무늬 고양이, 유명 강아지 캐릭터의 특징(점박이 무늬·빨간 개집 등).

## 아이디어 목록

교훈+코미디 공식(2026-11-01 영주 승인): 웃긴 시도 2~3번 → 반전 → 마지막 문장이 교훈 한 줄. `episode.json` 의 `lesson` 에 교훈(영어, 카드 2줄·약 60자 이내)을 넣으면 끝 2.4초에 TODAY'S LESSON 카드가 뜬다.

| # | 상태 | 제목 | 로그라인 | 반전 | 교훈 (TODAY'S LESSON 카드) |
| --- | --- | --- | --- | --- | --- |
| 1 | 제작 20261101-the-red-dot-heist | The Red Dot Heist | Tofu가 벽의 빨간 점을 잡으려 하루 종일 작전을 짠다 | 레이저를 쥔 건 Bean의 꼬리에 걸린 장난감. 둘 다 서로를 범인으로 안다 | Sometimes the trouble is stuck to your own tail. |
| 2 | 제작 20261105-bath-day | Bath Day | 목욕 날, Bean이 집 안 곳곳에 숨는다 | 결국 욕조에 들어간 건 따라 숨던 Tofu 혼자 | Run from a small problem, and it follows you. |
| 3 | 제작 20261108-the-box-is-mine | The Box Is Mine | 새 택배 상자를 두고 Tofu와 Bean의 영토 전쟁 | 상자 안에 든 건 둘을 위한 새 방석 두 개 | Fight over the box, and you miss the gift. |
| 4 | 제작 20261111-grandmas-knitting | Grandma's Knitting | Tofu가 털실 공을 사냥한다 | 다 풀린 털실로 할머니가 뜨던 건 Tofu의 작은 목도리 | The thing you ruin might be made for you. |
| 5 | 제작 20261114-first-snow | First Snow | 처음 눈을 본 Tofu, 하늘에서 떨어지는 적을 막는다 | 눈사람 머리 위에 올라간 Tofu, 눈사람 모자가 된다 | New things look scary until you sit on them. |
| 6 | 제작 20261117-the-midnight-fridge | The Midnight Fridge | 한밤중 Bean의 냉장고 침투 작전 | 냉장고 문을 연 건 Bean이 아니라 잠 못 든 할머니. 셋이 나눠 먹는 우유 | Snacks taste better shared than stolen. |
| 7 | 제작 20261120-mirror-rival | Mirror Rival | Tofu가 거울 속 '다른 고양이'와 결투한다 | 하루 종일 지고 나서 거울 앞에서 같이 잠든다 | The toughest rival is the one in the mirror. |
| 8 | 제작 20261123-fetch-but-make-it-weird | Fetch, But Make It Weird | Bean이 공 대신 온갖 물건을 물어 온다 | 마지막으로 물어 온 건 할머니가 찾던 안경 | Your mess can be someone's treasure. |
| 9 | 제작 20261126-the-thunder-night | The Thunder Night | 천둥 치는 밤, 겁쟁이 Bean | 이불 속 Bean을 지키겠다고 앞에 선 Tofu도 사실 떨고 있다 | Brave isn't fearless. It's staying anyway. |
| 10 | 제작 20261203-birthday-cake-mission | Birthday Cake Mission | 할머니 생일, 둘이 케이크를 '도와' 만든다 | 엉망이 된 케이크, 할머니는 그 위에 둘의 발자국을 그대로 굳혀 장식한다 | Love beats looking perfect. |
| 11 | 제작 20261215-the-frosty-window | The Frosty Window | 겨울 아침, Tofu가 유리창에 피는 성에 무늬를 잡으려 한다 | 성에를 그린 건 창밖에서 코를 대고 김을 불던 Bean | Some magic is just a friend saying hi. |
| 12 | 제작 20261221-rainy-day-walk | Rainy Day Walk | 비 때문에 산책이 취소되자 Bean이 목줄을 몇 번이고 물어 온다 | 할머니가 노란 우비를 입혀 빗속 산책을 나가고, 창가의 Tofu가 부러워한다 | Rain changes the plan, not the fun. |
| 13 | 제작 20261227-the-leaf-pile | The Leaf Pile | 할머니가 쓸어 모은 낙엽 더미를 둘이 지키기로 한다 | 먼저 뛰어든 건 지키자던 Tofu. 할머니도 갈퀴를 놓고 웃는다 | Some piles are made for jumping. |
| 14 | 제작 20270102-the-heater-spot | The Heater Spot | 추운 밤, 난로 앞 따뜻한 자리를 두고 둘이 신경전을 벌인다 | 할머니가 담요 두 장을 겹쳐 깔자 Tofu가 Bean 등 위에서 잠든다 | Warm spots get warmer when shared. |
| 16 | 예정 | The Icicle | 처마 끝 반짝이는 고드름을 Tofu가 따려고 온갖 작전을 쓴다 | 해가 뜨자 고드름이 녹아 Tofu 코끝에 똑 떨어진다 | Some things come to you if you wait. |
| 19 | 예정 | The Snowman Guard | Bean이 할머니가 만든 눈사람을 낯선 개로 알고 밤새 지킨다 | 아침에 녹은 눈사람 목도리를 물어다 할머니께 '구해 왔다' | Not every stranger is a stranger. |
| 15 | 예정 | Snow Footprints | 눈 마당에 찍힌 수상한 발자국을 Bean이 추적한다 | 마당을 한 바퀴 돈 발자국의 주인은 Bean 자신 | Sometimes you're chasing your own tail. |
| 17 | 예정 | Foggy Morning | 안개 낀 아침, 마당에서 Bean이 집을 잃어버린다 | 할머니 국 냄새를 따라 코로 길을 찾아 돌아온다 | Follow what you love, and you'll find home. |
| 18 | 예정 | Rainbow Chase | 비 갠 뒤, Tofu가 무지개 끝을 찾아 마당을 뒤진다 | 무지개 끝은 창가 유리 장식이 거실 바닥에 만든 작은 무지개 | Sometimes the treasure is already home. |
| 20 | 예정 | First Sunrise | 새해 첫 해돋이를 보겠다고 둘이 밤새 버틴다 | 해가 뜰 때 둘 다 잠들고, 할머니가 햇살 속 둘을 사진에 담는다 | The best moments don't wait for you to be ready. |

2026-12-11 영주 요청: 11~20번 새 아이디어 목록(겨울·날씨 사건 소재 위주 — 2026-46~49 주간 리포트에서 날씨·계절 단편이 4주 연속 그 주 1위, 생일 소재는 당분간 피함). 상태 '예정'으로 바로 제작 순서에 넣음.
