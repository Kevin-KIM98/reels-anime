# 캐릭터 모듈과 시트

이 문서는 **계약**(내보내는 것·opts·좌표·승인 절차)이다. 선 굵기·눈·손·셀 셰이딩·동작 수치처럼 **실제로 그리는 기술**은 `visual-style.md` 3장에 있고, 완전한 코드는 `assets/characters/adam.example.js`(메인, 두 단계 그리기)·`lina.example.js`(조연, 외곽선 필터)·`mochi.example.js`(펫)다.

## 계약 (모든 캐릭터가 같은 규칙)

`characters/<name>.js`는 즉시 실행 함수로 `root.<Name> = { svg, shadow, pose, COLORS, PIVOT, EXPRESSIONS, POSES, HEIGHT }`를 내보낸다. 메인 캐릭터는 `root.MainCharacter`로도 내보내 `world.js`가 외곽선 색을 읽게 한다.

- `svg(opts)`: `{ expression, pose, p, mouth, x, y, scale, flip, wand… }`만으로 결정되는 순수 함수. 시계·난수 금지. 같은 opts → 같은 SVG 문자열.
- 좌표: 원점 = 두 발 사이 바닥, 위가 -y. 키는 약 470 단위(머리:몸 ≈ 1:1.6의 2~3등신). `x, y`는 화면 좌표의 발 위치, `scale`로 크기.
- 관절 `PIVOT`(neck, shoulderL/R, hipL/R, 모자·꼬리 등)을 정해 팔·머리를 회전시킨다. `pose(name, p)`는 위상 p(0~1)를 관절 값 `{dx, dy, sx, sy, armL, armR, liftL, liftR, head, eyeX…}`로 바꾼다.
- 표정 6개 `neutral, happy, surprised, sad, angry, embarrassed`(필요하면 `cry`, `sleepy` 추가), 동작 6개 이상 `stand, walk, wave, look, jump, enter, exit` + 장르 동작(`cast`, `carve`, `swing`, `guard`…).
- 립싱크: `mouth`가 `null`이면 표정의 기본 입, `0/1/2`면 닫힘/반쯤/크게. 장면에서는 `W.lip(null)`을 넘기면 호스트가 준 음량 레벨이 자동으로 들어간다. 말하는 장면인데 `mouth: null`을 고정하면 입이 안 움직인다(1화에서 실제로 두 군데 빠졌다).
- `shadow(opts)`: 발 밑 타원 그림자. 점프 높이에 따라 작아진다.
- `shade: true`(선택): 셀 셰이딩 한 단계(얼굴 초승달·로브 오른쪽·모자 오른쪽·챙 아랫면, 능선 하이라이트). 같은 모양의 `clipPath`를 로컬 좌표로 넣어 인스턴스가 여럿이어도 id 충돌이 없다. reels-anime 채널은 2026-10-30 승인 후 기본 true(`adam.example.js` 참고). 새 캐릭터도 같은 오버레이(몸 오른쪽·목 아래·얼굴 초승달 = 얼굴 원 xor 비킨 원을 얼굴로 clip)를 붙인다.
- 선: 바깥 실루엣 ≈ 10, 안쪽 5(v2, 2026-10-31. v1은 전부 8). 단색 면 + 셀 셰이딩 한 단계, `stroke-linejoin="round"`. 색은 `COLORS`에만 두고 장면에서 하드코딩하지 않는다.

`assets/characters/adam.example.js`가 완전한 예시다(사람형, v2). v2 기법: ① 두 단계 그리기(실루엣 밑판 = 모든 면을 선 색·굵은 선으로 먼저, 그 위에 실제 색·가는 선) → 바깥 외곽선만 굵게 ② 큰 눈 = 남색 바탕 + 아래쪽 눈동자 색 + 반사광 + 하이라이트 2개(양쪽 눈 하이라이트 방향 같게) ③ 팔꿈치·무릎 2관절 ④ 정면으로 안 읽히는 동작(팔굽혀펴기)은 옆모습 전용 함수로 따로 그린다. 기존 모듈을 빨리 올릴 때는 svg 결과를 `<g filter="url(#chOL)">`(알파 이진화 → feMorphology dilate → 선 색)로 감싸는 외곽선 필터를 쓴다(조연 6명 방식). 단, 다리처럼 서로 가까운 부품은 `<!--L-->…<!--/L-->`로 표시해 얇은 필터(+2.5)로 따로 감싼다. 몸 전체를 한 번에 두껍게 하면 두 다리 사이 틈이 메워져 다리가 한 덩어리로 붙어 보인다(2026-10-31 실제로 발생). 팽창은 feMorphology(사각 커널)가 아니라 가우스 흐림 + 낮은 문턱값으로 한다 — 사각 커널은 뿔·바보털·꼬리 끝을 네모나게 만든다.
- **clipPath id 규칙**: 같은 문서에 같은 id 가 여러 번 있으면 첫 정의만 쓰인다. ① 캐릭터마다 접두어를 달리하고(li·ce·or·ma·no·a2), ② 모양이 동작·크기에 따라 바뀌는 clip 은 id 에 그 값을 넣는다(Mochi `shM<w>_<h>`, Adam 팔굽혀펴기 `a2P<단계>`). 안 지키면 여러 캐릭터가 한 화면에 나올 때 그림자가 엉뚱한 모양으로 샌다.
- **포즈 점검**: 모든 동작을 위상 4단계 이상으로 표로 렌더해 본다. 정면 치비는 로브가 다리를 가려 앉기·웅크리기가 '서 있기'로 보이기 쉽다 → 앞으로 뻗은 부츠 밑창, 로브 접힘(robeSy), 넓은 다리처럼 실루엣이 달라지는 표현을 쓴다. 정면으로 안 되는 동작은 옆모습 전용 함수. 슬라임·동물처럼 다른 형태는 같은 계약(순수 `svg(opts)`, `pose(name,p)`, `EXPRESSIONS/POSES`)만 지키면 된다. 다른 캐릭터 위에 얹는 펫은 `onHat(hostOpts, petOpts)`처럼 호스트의 x·y·scale을 받아 위치를 계산하는 함수를 둔다.

## 디자인 규칙

- 기존 만화·애니·게임 캐릭터, 브랜드, 실존 인물을 닮게 그리지 않는다. 흔한 이미지(뾰족 모자 엄한 마녀, 해골 가면 흑마법사 등)도 피한다.
- 색 2~3개가 캐릭터의 정체성이다. channel.yaml의 `main_character.colors`를 COLORS의 주색으로 쓰고, 배경 팔레트(world.js `P`)와 대비되게 한다(1화: 보라 캐릭터 vs 밝은 갈색 방은 경쟁했다).
- 실루엣만으로 구별되게(모자·머리 모양·소품). 폰에서 캐릭터는 화면의 25~45% 높이로 보이므로 작은 디테일은 사라진다.

## 시트 만들기 → 승인

시트 전에 격자로 깨짐을 잡는다(표정 전부 + 동작×위상 4단계 + 립싱크, 순수 함수·비결정 호출 검사 포함):

```bash
node <skill>/scripts/pose_grid.js --name <Name> --out <name>-grid.png characters/<main>.js characters/<name>.js
```

`characters/sheets/<name>-sheet.html`(예시: `assets/characters/sheets/adam-sheet.example.html`)이 모듈을 불러 1920×1080 시트를 그린다: 대표 정면, 표정 6개, 동작 전부, 립싱크 3단계, 팔레트(HEX), 관절 위치.

```bash
node pipeline/snapshot.js characters/sheets/<name>-sheet.html characters/sheets/<name>-sheet.png 1920 1080
```

PNG를 사용자에게 보내 승인받고, 시즌 문서 등장인물 표의 '시트 상태'를 `승인 (날짜, 시트 경로)`로 바꾼 뒤에만 장면에 쓴다. 수정 요청은 그 부분만 고쳐 다시 보낸다. 승인되지 않은 캐릭터가 나오는 편에 도착하면 그날은 제작하지 않고 시트를 만들어 승인을 요청한다.

## 실루엣 소품

마왕·조직원처럼 얼굴이 없는 실루엣은 캐릭터 모듈 대신 `world.js` 함수(`demonKing(x,y,s,crumble,eye)` 식)로 두고 시트 없이 쓴다.
