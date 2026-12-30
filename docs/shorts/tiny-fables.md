# Tiny Fables — 교훈 우화 코미디 단편

> 상태: **승인·제작 중 (2026-11-01, 영주)**. 계획과 고정 출연진 시트(Clover·Moss·Nutmeg)가 모두 승인되어 `config/series.json` 의 `tiny-fables` 가 `active` 다.

`config/series.json`: `tiny-fables` · kind anthology · noon 레인 · 고정 태그 `#우화 #교훈 #fableanimation`.
무대: 숲속 연못가 마을 Meadow Hollow — 금빛 오후 햇살, 버섯·통나무·클로버 들판·작은 연못. 그림체는 Cozy Critters 와 같은 '푹신' 그림체(털 그라데이션·털 가장자리·유리알 눈, 코드로만).
공식: 우화처럼 짧은 문제 상황 → 셋 중 하나가 고집·자랑·조급함으로 웃기게 실패 2~3번 → 반전 → 마지막 문장이 교훈 한 줄(끝 2.4초 TODAY'S LESSON 카드). 이솝 같은 옛 우화(저작권 만료)를 비틀어 쓸 수 있지만, 현대 작품의 이야기·캐릭터는 쓰지 않는다. 동물은 말하지 않고 내레이터가 읽는다(Cozy Critters 와 같음).

## 고정 출연진 (시트 필요)

| 이름 | 설명 | 색 | 시트 |
| --- | --- | --- | --- |
| Clover | 모래색 아기 토끼. 한쪽 귀가 접혀 있다. 빠르고 자랑하기 좋아하고 성급하다. 목에 작은 클로버 잎 스카프 | 털 모래색 #E8CFA8 · 배·꼬리 흰색 · 스카프 클로버 초록 #7DBB5A · 눈 호박색 | 승인 (2026-11-01, 시트 `characters/sheets/clover-sheet.png`, 코드 `characters/clover.js`; 표정 8 · 동작 13: hop·brag·loaf 포함) |
| Moss | 느릿느릿 아기 거북이. 등딱지에 이끼와 작은 흰 꽃이 자란다. 졸린 눈, 말없이 친절하다 | 피부 연두 #A8C98A · 등딱지 갈색 #8E6A44 · 이끼 #6A8D4E · 꽃 흰색 | 승인 (2026-11-01, 시트 `characters/sheets/moss-sheet.png`, 코드 `characters/moss.js`; 표정 8 · 동작 12: hide·peek·sleep 포함, onShell: cake) |
| Nutmeg | 붉은 다람쥐. 걱정 많은 계획가, 무엇이든 숨겨 두고 잊어버린다. 큰 꼬리를 우산처럼 쓴다 | 털 적갈색 #C2643A · 배 크림 · 꼬리 끝 밝은 주황 · 눈 짙은 갈색 | 승인 (2026-11-01, 시트 `characters/sheets/nutmeg-sheet.png`, 코드 `characters/nutmeg.js`; 표정 8 · 동작 15: worry·eat·dig·umbrella 포함, hold: acorn) |
| 그 밖의 숲 동물 | 실루엣·뒷모습 | — | 불필요 |

피할 것: 파란 재킷 토끼·당근 문 회색 토끼·단순한 X 입 흰 토끼(유명 캐릭터), 빨간 스카프 거북이·바다거북 캐릭터, 송곳니 다람쥐가 도토리에 집착하는 모습·쌍둥이 줄무늬 다람쥐(유명 캐릭터).

## 아이디어 목록

교훈+코미디 공식(2026-11-01 영주 승인): 웃긴 시도 2~3번 → 반전 → 마지막 문장이 교훈 한 줄. `episode.json` 의 `lesson` 에 교훈(영어, 카드 2줄·약 60자 이내).

| # | 상태 | 제목 | 로그라인 | 반전 | 교훈 (TODAY'S LESSON 카드) |
| --- | --- | --- | --- | --- | --- |
| 1 | 제작 20261101-the-shortcut | The Shortcut | Moss 와 경주하던 Clover 가 지름길로 간다 | 지름길은 덤불·진흙·연못. 결승선에서 Moss 가 차를 끓여 놓고 기다린다 | Shortcuts often take the longest. |
| 2 | 제작 20261104-hidden-too-well | Hidden Too Well | Nutmeg 가 겨울 도토리를 아무도 못 찾게 숨긴다 | 본인도 못 찾았다. 봄에 그 자리마다 작은 참나무 싹이 돋는다 | Some things you lose grow into something better. |
| 3 | 제작 20261107-moss-is-late-again | Moss Is Late Again | 소풍 날, 다들 늦는 Moss 를 기다리다 지친다 | 늦게 온 Moss 등딱지 위에 모두가 깜빡한 케이크 | Slow and steady still brings the cake. |
| 4 | 제작 20261110-the-loudest-echo | The Loudest Echo | Clover 가 동굴에 자랑을 외친다 | 메아리가 똑같이 자랑하자 화가 나서 더 크게 외친다 | What you send out comes back. |
| 5 | 제작 20261113-one-leaf-umbrella | One Leaf Umbrella | 소나기, 큰 잎사귀 하나로 Clover 와 Nutmeg 가 서로에게 양보한다 | 서로 기울여 주다 둘 다 흠뻑. 등딱지 속 Moss 만 뽀송 | Share it together, not one at a time. |
| 6 | 제작 20261116-the-bragging-contest | The Bragging Contest | 누가 최고인지 자랑 대회: 달리기 Clover, 나무 타기 Nutmeg | 마지막 종목 '낮잠'에서 Moss 압승 | Everyone is the best at something. |
| 7 | 제작 20261119-the-mushroom-that-moved | The Mushroom That Moved | 길 한가운데 커다란 '버섯'을 두고 둘이 다툰다 | 버섯은 이끼 낀 등딱지에 숨은 Moss 의 머리였다 | Look twice before you argue. |
| 8 | 제작 20261122-counting-stars | Counting Stars | Nutmeg 가 오늘 밤 안에 별을 전부 세겠다고 한다 | 세다 잠든 Nutmeg 위로 Moss 가 담요를 덮어 준다 | You don't have to finish everything tonight. |
| 9 | 제작 20261125-the-borrowed-carrot | The Borrowed Carrot | Clover 가 Moss 의 당근을 '잠깐' 빌려 다 먹는다 | 미안해서 하루 종일 땅을 파 Moss 에게 당근밭을 선물한다 | Return a little more than you borrow. |
| 10 | 제작 20261201-the-race-again | The Race, Again | 다시 경주, 이번엔 Clover 가 확실히 앞선다 | 결승선 앞에서 Moss 를 기다렸다가 같이 들어간다 | Winning together beats winning alone. |
| 11 | 제작 20261213-the-first-frost | The First Frost | 새벽 서리에 Nutmeg가 겨울이 왔다며 숲 구멍마다 도토리를 쑤셔 넣는다 | 정오가 되자 서리는 다 녹았다. 아직 가을이었다 | Don't panic before the sun is up. |
| 12 | 제작 20261219-the-giant-snowball | The Giant Snowball | Clover가 숲에서 제일 큰 눈덩이를 굴리겠다고 한다 | 혼자 못 굴려 셋이 밀다 보니 눈덩이가 셋의 눈집이 된다 | Big ideas are better built together. |
| 26 | 예정 | The Quiet Game | 낮잠 자는 Moss를 위해 둘이 조용히 하려 하지만 눈 밟는 소리·재채기로 계속 실패 | 둘이 몰래 킥킥대자 Moss가 오히려 더 깊이, 웃으며 잠든다 | Friends' noise can sound like home. |
| 14 | 제작 20261225-the-hibernation-plan | The Hibernation Plan | Moss가 겨울 내내 잔다고 하자 둘이 깨워 두려 애쓴다 | 등딱지 옆 햇볕에서 셋 다 같이 잠든다 | Rest is not a waste of time. |
| 15 | 제작 20261231-fog-hide-and-seek | Fog Hide-and-Seek | 안개 낀 날 숨바꼭질, 다들 길을 잃는다 | 한 발짝도 안 움직인 Moss 덕에 모두 Moss 곁으로 돌아온다 | Be the friend others can find. |
| 27 | 예정 | The Snow Statue | Clover가 숲 한가운데 자기 모양 눈조각상을 세우고 자랑한다 | 햇볕에 녹은 웅덩이에 셋이 함께 비친 모습이 조각상보다 훨씬 예쁘다 | Bragging melts. Friends stay. |
| 24 | 예정 | The Sled Plan | Clover는 빠른 썰매, Nutmeg는 튼튼한 썰매를 나무껍질로 만든다 | 둘 다 실패. 언덕 위에서 미끄러진 Moss 등딱지가 셋을 태운 최고의 썰매가 된다 | Use what you already have. |
| 13 | 예정 | Kite Day | Nutmeg의 연이 아무리 뛰어도 날지 않는다 | Moss가 가만히 줄을 잡고 서 있자 연이 하늘 높이 뜬다 | Every team needs someone who stays put. |
| 16 | 예정 | The Snow Angel Contest | 눈천사 대회, 팔다리가 짧은 Moss는 날개를 못 그린다 | Moss 등딱지 자국이 눈 위에 커다란 꽃무늬로 찍혀 우승 | Different shapes make beautiful marks. |
| 17 | 예정 | Thin Ice | 얼음 연못을 건너지 말라는 Nutmeg의 걱정을 Clover가 무시한다 | 금이 가는 얼음 위에서 Moss가 덩굴을 천천히 당겨 Clover를 구한다 | Sometimes the worrier is right. |
| 18 | 예정 | The Warmest Scarf | 추운 날, Clover가 자기 클로버 스카프를 떨고 있는 Moss에게 감아 준다 | 떨던 Clover를 Nutmeg가 큰 꼬리로 감싸 셋이 다 따뜻해진다 | Warmth grows when you give it away. |
| 19 | 예정 | Who Stole the Sun? | 겨울 해가 일찍 지자 Clover가 해를 훔쳐 간 범인을 찾는다 | 범인은 없다. 내일 아침 해는 Moss 등딱지 꽃 위로 다시 뜬다 | What goes away can come back. |
| 20 | 예정 | Spring Is Coming | 셋이 숲에서 올해 첫 꽃을 찾아 헤맨다 | 첫 꽃은 내내 곁에 있던 Moss 등딱지 위에서 피어 있었다 | Good things grow right where you are. |
| 21 | 예정 | The Shadow Race | 겨울 해가 낮게 떠 길어진 자기 그림자를 Clover가 떼어 내려고 전력으로 달린다 | 지쳐 Moss·Nutmeg 옆에 털썩 앉자 세 그림자가 하나로 겹쳐 커다란 꽃 모양이 된다 | Don't run from yourself. Sit with friends. |
| 22 | 예정 | The Too-Big House | Nutmeg가 겨울 내내 쓸 숲에서 제일 큰 집을 짓는다 | 너무 넓어 춥고 메아리만 울려, 셋이 작은 통나무 구멍에 꼭 붙어 따뜻하게 잔다 | Cozy beats big. |
| 23 | 예정 | The Perfect Snowflake | 셋이 Moss에게 보여 줄 '완벽한 눈송이'를 잡으려 애쓴다 | 손에 잡는 족족 녹는데, 차가운 Moss 등딱지 꽃 위에 눈송이들이 왕관처럼 내려앉는다 | Some gifts are for this moment only. |
| 25 | 예정 | The Snow Monster Tracks | 눈 위에 커다란 발자국이 빙 둘러 찍혀 있어 Nutmeg가 괴물이라며 떤다 | 발자국은 아침에 셋이 같은 자리를 빙빙 돌며 찍은 자기들 발자국 | Most monsters are made of worry. |
| 28 | 예정 | Nutmeg's Big Jump | 겁 많은 Nutmeg가 눈 덮인 가지 사이를 못 건너 친구들이 응원한다 | 생각 대신 떨어지는 눈송이를 쫓다 보니 어느새 훌쩍 건너 있다 | Sometimes you do best when you stop worrying. |
| 29 | 예정 | Spring Cleaning | 겨울 끝, Nutmeg가 굴 청소를 하며 물건을 하나씩 버린다 | 가장 마지막까지 못 버린 건 셋이 함께 낙엽에 찍은 발자국 그림 | Keep what makes you smile. |
| 30 | 예정 | Planting Day | 셋이 씨앗 하나를 심고, 성급한 Clover가 자랐나 보려고 매일 파 본다 | Moss처럼 기다린 어느 아침, 흙 위로 작은 싹이 올라와 있다 | Good things need time to grow. |

2026-12-11 영주 요청: 11~20번 새 아이디어 목록(겨울·날씨 사건 소재 위주 — 2026-46~49 주간 리포트에서 날씨·계절 단편이 4주 연속 그 주 1위, 생일 소재는 당분간 피함). 상태 '예정'으로 바로 제작 순서에 넣음.

2026-12-31 영주 요청: 21~30번 새 아이디어 목록(겨울 → 늦겨울·봄 순서, 날씨·계절 사건 소재 유지. 최근 14일 단편과 겹치는 연·얼음 연못·메아리·별 세기 소재는 피함, 매번 Moss 만 이기지 않게 Nutmeg·셋이 함께 해결하는 편을 섞음). 상태 '예정'으로 바로 제작 순서에 넣음.
