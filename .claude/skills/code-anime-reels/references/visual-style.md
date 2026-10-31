# 이미지 생성 기준 — 캐릭터 포함 한 화면을 코드로 그리는 방법 (v2, 2026-10-31 기준)

reels-anime(@pocket.fantasy)가 2026-10-30~31에 확정한 **현재 그림 생성 기준**이다. 그림은 전부 SVG 문자열을 코드로 만들고(AI 이미지·영상 생성 도구 없음, 2026-10-30 결정), 렌더러가 `window.seek(t)`를 1/30초마다 불러 캡처한다. 이 문서는 "한 프레임이 어떤 층으로, 어떤 수치로, 어떤 순서로 만들어지는가"를 적어 두어 **다른 장르·다른 채널에서 같은 품질로 다시 만들 수 있게** 하는 것이 목적이다. 계약(순수 함수·좌표·opts)은 `characters.md`, 연출 규칙은 `scene-authoring.md`에 있고, 이 문서는 그 둘이 가리키는 **그리는 기술 자체**를 다룬다.

완전한 코드 예시(그대로 복사해 쓰는 것):

| 파일 | 무엇 |
| --- | --- |
| `assets/characters/adam.example.js` | 메인 캐릭터 v2(두 단계 그리기, 2관절, 표정 10·동작 13, 옆모습 전용 동작). 344줄 |
| `assets/characters/lina.example.js` | 조연 v2(빠른 길: svgRaw + 외곽선 필터), 소품(연습검) 자동 장착, 눈물 단계 |
| `assets/characters/mochi.example.js` | 사람형이 아닌 펫(슬라임): 몸 배율 동작, 다른 캐릭터 위에 얹는 `onHat`, 상태 변화(`dark`) |
| `assets/characters/world.js` | 배경·빛·글자·소품 도우미 v1+v2 + 장르 소품 예시(판타지 들판·방, 학당 교실) |
| `assets/characters/sheets/*.example.html` | 캐릭터 시트 1920×1080, 펫 시트, 프로필 1080×1080 |
| `scripts/pose_grid.js` | 아무 캐릭터 모듈이나 표정·동작×위상 격자 PNG로 렌더해 점검 |

---

## 1. 한 프레임의 층 (그리는 순서)

장면 코드 `seek(t)`는 아래 순서로 문자열 `s`를 이어 붙인 뒤 `W.stage(W.camera(s, …))`로 올린다. 순서가 곧 앞뒤 관계다.

```
 1  W.defs2()                       흐림 필터(blur6/18/40)·비네트 그라데이션·나무결 패턴. 장면 맨 앞에 한 번.
 2  배경 함수                        W.field2(t,k) / W.room2(t,{…}) / W.classroom(t,{…}) — 하늘·먼 층·벽·바닥까지 한 번에
 3  중경 소품                        책상·칠판 글자·선반, 빛나는 것의 W.glow 뒤판
 4  그림자 → 캐릭터                  X.shadow({x,y,scale,pose,p}) 다음 X.svg({…})  (여러 명이면 뒤에 선 사람부터)
 5  캐릭터를 가리는 전경              책상 상판 다시 그리기, 프레임 밖에서 들어오는 손, 반전 소품
 6  화면 속 글자                      W.textGlow(...) 를 W.pop 으로 튀어나오게(translate·scale·translate 되감기)
 7  효과                              W.burst / W.sparks / W.flash / W.dizzy / W.tears
 8  W.vignette(0.5~0.8)             가장자리 어둡게 — 글자·자막은 자막 레이어가 위에 따로 그리므로 영향 없음
 9  W.stage(W.camera(s, zoom, cx, cy, dx, dy))   카메라는 항상 전체를 감싼다(안전 영역 계산이 어긋나지 않게)
```

자막·제목 띠·예고 띠는 장면이 그리지 않는다. `pipeline/host.html`이 장면 iframe 위에 `subtitle_layer.js`로 겹친다(영어 36px y 1222, 한글 56px y 1292부터 줄 간격 70, 가운데 x 470; 제목·예고 띠 y 212).

## 2. 화면 좌표와 자리 (1080×1920)

| 영역 | 좌표 | 쓰임 |
| --- | --- | --- |
| 위 안전 영역 | y < 154 (8%) | 얼굴·글자 금지. 플랫폼 UI |
| 제목·예고 띠 | y ≈ 160~340, 처음 2.6초 · 끝 1.0초 | 이 시간에는 y < 340 에 얼굴·중요 글자를 두지 않는다 |
| 화면 속 큰 글자 | y 330~560 | 칠판 제목, `FULL MARKS`, `BONK!` 같은 효과 글자 |
| 캐릭터 발 위치 | y 1150 (와이드·미디엄), 클로즈업은 1140~1150 | 바닥선도 1150 (`room2`·`classroom`·`field2` 공통) |
| 자막 띠 | y 1180~1380 | 캐릭터 몸이 겹치지 않게 — 발을 1150 위로 올리는 이유 |
| 아래쪽 | y 1400~1536 | 단색으로 비우지 않는다: 러그·바닥 널·전경 풀 실루엣·마법진 |
| 아래 안전 영역 | y > 1536 (20%) | 글자 금지 |
| 오른쪽 안전 영역 | x > 918 (15%) | 얼굴·글자 금지. 소품이 프레임 밖에서 들어오는 통로로는 쓴다(선생님 손) |

**샷 크기 3단계** (`scale`, 키 470 단위 기준):

| 샷 | scale | 캐릭터 높이 | 쓰는 때 |
| --- | --- | --- | --- |
| 와이드 | 1.2 | 564px (29%) | 장소 소개, 칠판·배경이 주인공일 때 |
| 미디엄 | 1.6 | 752px (39%) | 기본. 대사·반응 |
| 클로즈업 | 2.4 | 1128px (59%) | 표정이 핵심일 때. 발 y 1140~1150이면 모자 끝이 화면 위에 닿는다(얼굴은 아님, 허용) |

캐릭터 x는 대개 240~540. 오른쪽(x 600~900)은 소품·글자·들어오는 손 자리.

## 3. 캐릭터 v2 — 그리는 기술

### 3.1 체형과 관절 (사람형 공통)

- 원점 = 두 발 사이 바닥, 위가 -y. 2~3등신: 머리 원 반지름 86, 머리 중심 y -250, 키 470(모자 끝까지).
- `PIVOT`: `neck [0,-170]`, `shoulderL/R [∓44,-156]`, `hipL/R [∓20,-66]`, `elbow 30`(어깨에서 아래로), `knee 28`, 모자 챙 `[0,-318]`.
- 팔 = 윗팔(사다리꼴) → `translate(0, elbow) rotate(el)` → 아랫팔(종 모양 소매) + 손. 다리 = 허벅지 → `translate(0, knee) rotate(knee)` → 정강이 + 부츠(타원). 각도 부호는 "+가 몸 바깥쪽"으로 좌우를 `side`로 뒤집는다.
- 어른은 모듈 안에 `K`(예: 1.15)를 두고 같은 `scale`을 넘겨도 자동으로 크게 그린다(`HEIGHT`에 반영). 아이들끼리도 키를 다르게(Adam 470, Lina 345, Noct 385, Cedric 420).

### 3.2 선 — 바깥은 굵게, 안쪽은 가늘게

v1은 모든 선이 8이었다. v2는 **실루엣 바깥선 ≈ 10, 안쪽 선 5**로 두 종류다. 방법은 두 가지이고, 결과는 같다.

**A. 두 단계 그리기(메인 캐릭터, `adam.example.js`)** — 같은 그림을 두 번 그린다.

```js
let MODE = "art";
const st = (fill) => MODE === "sil"
  ? `fill="${C.line}" stroke="${C.line}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"`   // 실루엣 밑판
  : `fill="${fill}"   stroke="${C.line}" stroke-width="5"  stroke-linejoin="round" stroke-linecap="round"`;  // 실제 색 + 가는 선
const art = (s) => (MODE === "sil" ? "" : s);        // 디테일(주름·하이라이트·얼굴)은 art 단계에만
function svg(opts) {
  …
  MODE = "sil"; const sil = figure(o, q);            // 1) 모든 면을 선 색으로, 굵은 선
  MODE = "art"; const col = figure(o, q);            // 2) 그 위에 색
  return `<g transform="translate(x y) scale(sx sy)">${sil}${col}</g>`;
}
```

밑판 선 15 중 바깥쪽 절반(7.5)만 색 면 밖으로 삐져나와 외곽선이 되고, 부품이 겹치는 안쪽은 색 면이 덮어 5만 남는다. 필터가 없어 가장 또렷하고 빠르다. 단점: 부품마다 `st()`·`art()`를 써야 해서 새로 짤 때 적합하다.

**B. 외곽선 필터(조연·펫, `lina.example.js`·`mochi.example.js`)** — 기존 모듈(선 5로 그린 `svgRaw`)을 감싼다.

```js
// 알파 이진화 → 가우스 흐림(σ) → 낮은 문턱값(4%) → 선 색으로 채움 → 원본을 위에 합성. 곧은 가장자리에서 약 1.75σ 바깥까지 번진다.
const T25 = "0 " + Array(24).fill(1).join(" ");
const olf = (id, sigma) => `<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feGaussianBlur in="a" stdDeviation="${sigma}" result="b"/>
  <feComponentTransfer in="b" result="d"><feFuncA type="discrete" tableValues="${T25}"/></feComponentTransfer>
  <feFlood flood-color="#22223B"/><feComposite in2="d" operator="in" result="o"/>
  <feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const OUTLINE = `<defs>${olf("chOL", 4)}${olf("chOL2", 1.6)}</defs>`;   // σ4 ≈ +7, σ1.6 ≈ +2.8
function svg(opts) {
  const raw = svgRaw(opts), i = raw.indexOf(">") + 1, inner = raw.slice(i, raw.length - 4);
  const out = inner.split(/<!--\/?L-->/).map((seg, k) => (seg ? `<g filter="url(#${k % 2 ? "chOL2" : "chOL"})">${seg}</g>` : "")).join("");
  return raw.slice(0, i) + OUTLINE + out + `</g>`;
}
```

- 다리처럼 **서로 가까운 부품은 `<!--L-->…<!--/L-->`로 표시**해 얇은 필터(σ1.6)로 따로 감싼다. 몸 전체를 σ4로 한 번에 두껍게 하면 두 다리 사이 틈이 메워져 한 덩어리로 보인다(2026-10-31 실제 발생).
- 팽창은 `feMorphology`(사각 커널)를 쓰지 않는다. 뿔·바보털·꼬리 끝이 네모나진다(Noct·Cedric·Mochi에서 발생 → 가우스 흐림+문턱값으로 교체).
- 투명도 50% 미만인 효과(오라·방패·빛)는 필터 밖에 둔다(이진화되면 덩어리가 된다).

### 3.3 눈 — 큰 눈, 눈동자 색, 하이라이트 2개

```js
const bigEye = (ry = 20) =>
  `<ellipse rx="14" ry="${ry}" fill="${C.line}"/>` +                                   // 남색 바탕(흰자 없음)
  `<ellipse cy="${ry*0.32}" rx="10.5" ry="${ry*0.52}" fill="${C.iris}"/>` +            // 아래쪽에 눈동자 색(캐릭터마다 다름)
  `<ellipse cy="${ry*0.5}"  rx="6"    ry="${ry*0.22}" fill="#B9A9F5"/>` +             // 반사광(눈동자 색의 밝은 톤)
  `<circle cx="5"  cy="${-ry*0.4}"  r="5.5" fill="#FFF"/>` +                           // 큰 하이라이트(오른쪽 위)
  `<circle cx="-5" cy="${ry*0.42}"  r="2.5" fill="#FFF"/>`;                            // 작은 하이라이트(왼쪽 아래)
const both = (eye, x, y) => `<g transform="translate(${x} ${y})">${eye}</g><g transform="translate(${-x} ${y})">${eye}</g>`;         // 하이라이트 방향 유지
const pair = (eye, x, y) => `<g transform="translate(${x} ${y})">${eye}</g><g transform="translate(${-x} ${y}) scale(-1 1)">${eye}</g>`; // 좌우 대칭(감은 눈·화난 눈)
```

양쪽 눈의 하이라이트는 **같은 방향**(both). 감은 눈·치켜뜬 눈처럼 모양이 비대칭이면 pair로 뒤집는다. 눈 위치 (±34, -240), 눈썹은 표정마다 `browY` -276~-298. 눈동자 색: Adam 보라 `#8E78E8`, 조연은 각자 머리색 계열.

### 3.4 표정 테이블

표정은 `{ eye, brow, browY, browW, mouth, blush, tear, streams, sweat, sparkles, hatch }` 한 줄로 정의한다. 입은 `mouthSvg(kind)` 한 함수가 그리고, 립싱크 레벨 `0/1/2`(닫힘·반쯤·크게)와 표정 기본 입 `smile/grin/o/frown/grit/wavy/flat/wail/smirk`를 같은 함수가 처리한다. 입 중심 y -204.

| 표정 | 눈 | 입 | 추가 |
| --- | --- | --- | --- |
| neutral | bigEye | smile | |
| happy | 웃는 호(선 7) | grin(혀·이) | |
| surprised | 흰자 + 작은 동공 | o | 눈썹 높이 -298 |
| sad | bigEye(17) + 윗꺼풀 선 | frown | 눈물 한 방울 |
| angry | 치켜 올라간 다각형 | grit(이 악물기) | 눈썹 굵게 8 |
| embarrassed | `>` 모양 | wavy | 땀방울, 볼 빗금, 홍조 0.95 |
| sparkle | bigEye(21) + 별 하이라이트 | grin | 머리 옆 반짝이 2개 |
| determined | bigEye(17) + 윗꺼풀 선 | flat | 눈썹 8 |
| cry | 아래로 처진 호 | wail | 양 볼 눈물 줄기 |
| smug | bigEye(16) + 반쯤 감김 | smirk | |

최소 6개(neutral·happy·surprised·sad·angry·embarrassed)면 시작할 수 있다. 홍조 타원 (±58, -212) 기본 투명도 0.55.

### 3.5 손·머리·옷 디테일 (v2에서 추가된 것)

- **손**: 벙어리장갑 — 손 타원(13×12) + 엄지 타원(6×7.5) + 볼 색 손금 1개. 지팡이·검은 아랫팔 좌표계에서 손 뒤에 그린다.
- **머리카락**: 큰 실루엣 path + 밝은 색(`hairLight`) 윤기 호 1개(선 6) + 짧은 가닥 2~3개(선 3~5).
- **옷**: 밑단 물결 장식 선(`star` 색 7), 주름 선 2~3개(`robeDark` 3.5), 벨트 + 버클, 주머니. 주름은 `art()` 단계에만.
- **모자·후드**: 실루엣 path + 접힘 선 + 띠 + 챙 타원 + 챙 윗면 하이라이트(`robeLight` 4, 투명도 0.85).
- **소품 자동 장착**: `cast`·`carve`면 지팡이, Lina `swing`·`guard`면 연습검처럼 동작이 소품을 요구하면 `pose()`가 `q.sword=1` 같은 플래그를 돌려주고 `svg()`가 장착한다. 장면 코드는 `pose` 이름만 안다.

### 3.6 셀 셰이딩 한 단계 (`shade`, 기본 켜짐)

빛은 항상 **왼쪽 위**. 그림자는 `#000` 투명도 0.14~0.22의 면을 부품 모양으로 `clipPath` 잘라 얹는다.

| 부위 | 모양 | 투명도 |
| --- | --- | --- |
| 얼굴 | 초승달 = 얼굴 원 − (왼쪽 위로 14px 비킨 같은 원), `fill-rule="evenodd"` 또는 비킨 원을 피부색으로 덮기 | 0.15 |
| 몸(로브) 오른쪽 | 세로 띠(오른쪽 1/3) | 0.20 |
| 목 아래 | 어깨선 아래 얕은 호 | 0.14 |
| 모자 오른쪽 · 챙 아랫면 | 원뿔 오른쪽 띠 · 챙 아래 사각 | 0.18~0.22 |
| 능선 하이라이트 | 모자 왼쪽 호를 `robeLight` 선 7 | 0.9 |

**clipPath id 규칙**(안 지키면 여러 캐릭터가 한 화면일 때 그림자가 엉뚱한 모양으로 샌다): 같은 문서에 같은 id가 여러 번이면 첫 정의만 쓰인다. ① 캐릭터마다 접두어(`a2F`·`liB`·`ceB`·`orB`·`maB`·`noB`), ② 모양이 동작·크기에 따라 바뀌면 id에 그 값을 넣는다(Mochi `shM<w>_<h>`, Adam 팔굽혀펴기 `a2P<단계>`). clipPath 좌표는 로컬(부품 좌표)이라 같은 캐릭터가 여럿이어도 같은 id로 충분하다.

### 3.7 동작 — `pose(name, p)`가 돌려주는 값

```js
q = { dx, dy, sx, sy, rot,                       // 몸 전체 이동·찌그러짐·기울기
      armL, armR, elL, elR,                      // 어깨·팔꿈치 각도(+ 바깥쪽)
      hipL, hipR, kneeL, kneeR, liftL, liftR,    // 다리
      head, eyeX,                                // 고개 기울기, 눈동자 가로
      armRBack, robeSy, feetFront, side, d }     // 팔을 몸 뒤에, 로브 접힘, 발 앞으로(앉기), 옆모습 전용
```

| 동작 | 핵심 | 비고 |
| --- | --- | --- |
| stand | `dy = sin(2πp)*2` 숨쉬기 | 기본 |
| walk / enter / exit | 다리 들어올림 12, 무릎 -30, 팔 흔들기 ±14, `dy = -|w|*6` | enter: `dx = -420*(1-easeOut p)`, exit: `dx = 420p²` (420 = 화면 밖) |
| run | 기울기 5°, 다리 44, 무릎 -105, 팔 ±48, `robeSy .94` | walk와 확실히 달라야 한다 |
| wave | `armR 150`, 팔꿈치 `20 + sin(4πp)*28` | 팔꿈치 관절로 손만 흔든다 |
| look | `head = sin*8`, `eyeX = sin*9` | 두리번 |
| jump | 0~0.2 웅크림(무릎 -44) → 0.2~0.8 포물선 `-140·4u(1-u)`, 팔 140 → 0.8~1 착지 | 그림자는 높이에 따라 작아진다 |
| cast | 0.3초 안에 팔 10→150, 그 뒤 `sin(12πp)*3` 떨림 | 지팡이 자동 |
| carve | `armR 80 + sin(8πp)*14`, 고개 6°, 눈 8 | 새기기·쓰기 |
| sit | `dy 46`, `feetFront` → 로브 밑으로 부츠 밑창 두 개, 손은 바닥 | 정면에서 '서 있기'와 구별되게 |
| crouch | `robeSy .78`(로브 접힘), 다리 55°·무릎 -55°, 주먹 앞으로 | 넓은 다리 실루엣 |
| pushup | `side = true`, `d = (1-cos 2πp)/2` → 옆모습 전용 함수 `pushupSide(o, d)` | 2관절 IK로 팔 접힘 |

**정면 치비의 함정**: 로브가 다리를 가려 앉기·웅크리기가 서 있기로 보인다. 실루엣이 달라지는 표현(앞으로 뻗은 발바닥, 로브 접힘, 넓은 다리)을 쓰고, 정면으로 안 되는 동작은 옆모습 전용 함수로 따로 그린다. 모든 동작은 `scripts/pose_grid.js`로 위상 4단계 이상 렌더해 눈으로 본다.

### 3.8 사람형이 아닌 캐릭터·펫 (`mochi.example.js`)

- 몸은 폭·높이 배율(`sx, sy`)로 움직인다: idle(±4%), bounce(찌그러짐 → 포물선 → 착지 찌그러짐), stretch, flat, gulp(입 벌림 + 부풂), shake(좌우 12°).
- 상태 변화는 opts로(`dark: true` → 몸·눈 색 교체 + 붉은 오라). 색은 `COLORS`에 두 벌 다 둔다.
- 다른 캐릭터 위에 얹을 때는 `onHat(hostOpts, petOpts)`: 호스트와 같은 `x, y, scale, flip`을 받아 `x + flip·(-14)·scale, y - 402·scale, scale·0.62`로 자리 잡는다. 장면은 호스트 opts 객체 하나를 두 함수에 넘긴다.
- 그림자는 `shadow(opts)`로 따로 그리고, 펫은 호스트 머리 위라 그림자를 생략한다.

### 3.9 실루엣 소품 캐릭터 (시트 불필요)

얼굴이 없는 뒷모습·실루엣(옆자리 아이 `classmateBack`, 마왕 `demonKing`, 선생님 `teacherHand`)은 캐릭터 모듈이 아니라 `world.js` 함수다. 선 7~8, 팔 하나 정도만 움직이는 인자(`armUp 0~1`, `crumble 0~1`, `k 0~1`)를 둔다. 승인 없이 쓰되 시즌 문서에 "실루엣이라 시트 불필요"라고 적는다.

## 4. 배경·빛·질감 — world.js v2

### 4.1 공통 정의 `W.defs2(wood, woodDark)`

`blur6`·`blur18`·`blur40`(가우스 흐림), `vig`(가운데 투명 → 가장자리 0.45 검정 방사 그라데이션), `wood2`(135×420 나무결 패턴: 널 경계선 7, 결 3, 옹이). 장면 맨 앞에 한 번.

### 4.2 빛

| 도우미 | 만드는 것 |
| --- | --- |
| `W.glow(x,y,r,color,o)` | 흐린 원 두 겹(blur40 r, blur18 0.45r). 마법진·불꽃·달·지팡이 끝·랜턴 뒤에 깐다 |
| 발광 복제본 | 빛나는 소품은 `<g filter="url(#blur18)" opacity=".35">소품</g>` 를 먼저 한 번 더 그린다 |
| `W.textGlow(x,y,str,size,fill,{anchor,sw,opacity,glow,transform})` | blur18 뒤판 + `W.text`(외곽선 size×0.16, paint-order stroke) + 3px 위 밝은 복제(0.35) |
| `W.lightColumn(x,yTop,yBot,wTop,wBot,color,o)` | 창문·하늘에서 내려오는 빛 기둥(blur18) |
| `W.sparks(t,cx,cy,n,spread,color)` | 떠오르는 입자. 위상 `(t*0.35 + i*0.173) % 1` — 결정적 |
| `W.stars2(t,o,maxY)` | 광륜 있는 별 21개, 반짝임 `0.55+0.45 sin(2.2t + 1.7i)` |
| `W.flash(o)` | 컷 전환·충격 흰 화면 |
| `W.vignette(o)` | 장면 끝 |

### 4.3 장소 함수의 층 (`field2`·`room2`를 본떠 장르마다 2~4개)

**바깥(`W.field2(t, k, {top, mid, bottom, hill})`)**: 하늘 3단 그라데이션 → 별(stars2) → 금빛 덧칠(`k` 0~1, 마법 발동 때) → 먼 산 3겹(멀수록 밝고 푸르게 `#5A52A8` → `#453E8E` → `#2F2D5E`, 맨 앞만 외곽선 8) → 풀 포기 8 + 꽃 4 → 전경 풀 실루엣(y 1700~, `#1E1C44`)로 아래쪽 채움.

**실내(`W.room2(t, {windowX, shelfX, lanternX})`)**: `url(#wood2)` 벽 → 천장 그림자 그라데이션(위 420px, 0.35→0) → 창틀(바깥 짙은 틀 + 밤하늘 그라데이션 + 달 + 별 + 창살 10) → 선반 + 책 4권(캐릭터 팔레트 색) + 물약병 → 랜턴(줄·갓·유리·불꽃) 뒤에 `W.glow(lx, ly+30, 260·f, "#FFB347", .55)`, `f = 1 + 0.05 sin(9t)` → 바닥 y 1150(선 8) + 널 선 90 간격 + 0.12 어둡게 → 러그 타원(캐릭터 색 0.55 + 금색 테두리). 창문을 없애려면 `windowX: 2000`.

**교실(`W.classroom(t, {board, boards, boardY, boardH, window, deskBack, tint, tintOpacity})`)**: 회벽 그라데이션 → 위 360px 0.08 어둡게 → 낮 창문 + 햇빛 glow → 칠판(나무 틀·녹색 판·분필 받침) 1개 또는 3개 → 시간대 색조(`tint "#F4A261"` 오후) → 바닥 + 뒷줄 책상 2개. 같은 장소가 길게 이어질 때는 **칠판 수·창문 유무·색조**를 바꿔 장면마다 다르게 보이게 한다(2화 학당 6장면 17초).

새 장르의 장소 함수도 같은 뼈대로 만든다: `하늘/벽 그라데이션 → 먼 층 2~3겹(대기 원근) → 중경 소품 2~3개(한두 개는 팔레트 색) → 광원 1개 + glow → 바닥 y 1150 + 질감 선 → 아래쪽 채우는 전경`.

### 4.4 소품 함수 규칙

- 서명은 `(x, y, s, 상태 0~1, t)`. 위치·크기·상태·시간만 받고 색은 함수 안에 둔다.
- 불꽃·흔들림은 `sin(t·13) + sin(t·7.3)`처럼 서로 소인 주파수 둘을 더해 반복이 안 보이게 한다. 난수 금지.
- 반전 소품(성냥 불꽃·도토리)은 **클로즈업 크기**(높이 290px 이상)로 그릴 수 있게 `s`를 1.6~2.4까지 키워도 선 굵기(6~7)가 어울리게 만든다.
- 글자를 만드는 동작(분필·새기기·메모)은 보이는 글자 수 `n`을 받아 `txt.slice(0, take)`로 타이핑되듯 늘린다(`W.chalk`, 공책).
- 장면 파일에 소품을 복붙하지 않는다. 한 편에서만 쓰더라도 world.js에 함수로 넣는다(다음 편·다음 채널이 재사용).

### 4.5 팔레트

| 역할 | reels-anime 값 | 규칙 |
| --- | --- | --- |
| 선 | `#22223B` 남색 | 모든 캐릭터·소품·글자 외곽선. 검정을 쓰지 않는다 |
| 캐릭터 주색 2~3 | 보라 `#7B5CD6` · 별빛 노랑 `#FFD166` · 남색 | `channel.yaml main_character.colors`. 배경과 **경쟁하지 않게**(보라 캐릭터 vs 밝은 갈색 방은 경쟁했다 → room2 가 어둡게 눌렀다) |
| 밤하늘 | `#1B1A3F → #3A3478 → #6A5FB8` | 3단. 금빛 덧칠은 `#FFC94D/#FFE9A8` |
| 나무·바닥 | `#C9A27E` / `#A9805C` / `#8C6A50` | 실내 |
| 빛 | `#FFF3C4`(달·마법), `#FFB347`(불·랜턴) | glow 색 |
| 화면 속 글자 | 금색 `#FFD166` 또는 흰색 + 남색 외곽선 | 벽 색과 같은 글자는 썸네일에서 사라진다 |
| 강조·경고 | `#E85D75`(0점 도장·BONK), `#FF9F80` | |
| 피부·볼 | `#FFE0C7` · `#F4A7A0` | 조연도 같은 피부 계열, 창백한 캐릭터만 `#F3E4DC` |

## 5. 카메라·시간

- `W.camera(inner, zoom, cx, cy, dx, dy)` 하나로 감싼다. 장면 안 느린 줌 2~6%(`1 + 0.04·W.seg(t, 0, dur)`), 줌 중심 `cx, cy`는 얼굴 또는 반전 소품.
- 반전 직전: `hold = dur - 0.5; tt = min(t, hold)` 로 그림을 멈추고 `zoom = 1 + 0.4·easeOut(seg(t, hold, dur))` 로 줌인만 계속. 반전 직후: `1.12 → 1.0` 줌아웃 0.4초.
- 충격: `dx = sin(t·80)·14·감쇠`. 컷 전환: `W.flash(0.9·(1 - seg(t, .05, .4)))`.
- 등장 글자: `k = W.pop(W.seg(t, a, a+0.35))` → `translate(x y) scale(k) translate(-x -y)`.
- 시간은 `W.ctx().dur`(장면 길이, HOLD 포함)와 `W.cueStart(i)`(문장 시작)만 쓴다. 단독으로 열면 `dur 3`.

## 6. 시트·프로필·커버 — 승인·게시용 정지 이미지

| 산출물 | 크기 | 만드는 법 |
| --- | --- | --- |
| 캐릭터 시트 | 1920×1080 | `sheets/<name>-sheet.html`: 왼쪽 밤하늘 카드에 대표 포즈(scale 1.5) + 이름·설명, 오른쪽에 표정 전부(카드 114×236, viewBox `-135 -480 270 360`), 동작 전부(viewBox `-240 -640 480 680`, 옆모습은 `-420 -420 480 450`), 립싱크 0/1/2, 팔레트 HEX 8개, 관절 점. `node pipeline/snapshot.js <html> <png> 1920 1080` |
| 펫 시트 | 1920×1080 | 호스트 위에 얹은 모습 + 표정 + 동작 + 상태(dark) + 크기 비교(호스트들과 나란히) |
| 포즈 격자 | 가변 | `node <skill>/scripts/pose_grid.js --name Adam --out grid.png characters/adam.js` — 표정 전부 + 동작×위상 4단계 + 립싱크. 시트 전에 깨짐을 잡는다 |
| 프로필 | 1080×1080 | `sheets/profile.html`: 밤하늘 + 별 + 금빛 원(0.14) + happy 표정 scale 2.3, 발 y 1250(원형으로 잘려도 얼굴·모자가 남게 가운데) → `assets/brand/profile.png` |
| 커버 | 1080×1920 | `render.py --cover-at 2.2` (자막 없이 훅 장면 프레임) |
| 검수 격자 | 가변 | `selfcheck.py`가 첫 0.2·1초, 장면별 가운데, 반전 직전·직후, 끝 0.5초를 한 장으로 |

시트 PNG를 사용자에게 보내 승인받은 날짜·경로를 시즌 문서 등장인물 표에 적는다. 셀 셰이딩·v2처럼 **모든 캐릭터에 걸치는 그림체 변경도 시트를 다시 만들어 승인**받았다(2026-10-30, 10-31).

## 7. 그림 깨짐 점검표 (격자·시트를 열어 볼 때)

| 증상 | 원인 | 고치는 법 |
| --- | --- | --- |
| 두 다리가 한 덩어리 | 외곽선 필터를 몸 전체에 σ4로 | 다리를 `<!--L-->`로 분리해 σ1.6 |
| 뿔·꼬리·머리 끝이 네모 | `feMorphology dilate` | 가우스 흐림 + 문턱값 |
| 그림자가 몸 밖으로 샘, 다른 캐릭터 모양 | clipPath id 충돌 | 접두어 + 크기·단계 id |
| 앉기·웅크리기가 서 있기로 보임 | 로브가 다리를 가림 | 발바닥·로브 접힘·넓은 다리, 또는 옆모습 전용 |
| 말하는데 입이 안 움직임 | `mouth: null` 고정 | `mouth: W.lip(null)` (`selfcheck.py`가 WARN) |
| 자막이 허리띠 위에 겹침 | 클로즈업 발 위치 | 발 y ≤ 1150, scale 2.4 |
| 글자가 썸네일에서 안 보임 | 벽 색 글자, 외곽선 없음 | 금색/흰색 + 남색 외곽선, `textGlow` |
| 아래 1/3이 단색 | 바닥만 그림 | 러그·널 선·전경 풀·마법진 |
| 반전이 안 읽힘 | 소품 100px, 0.3초 | 290px 이상, 직전 0.5초 정지+줌, 직후 0.4초 정지 |
| 재렌더 결과가 다름 | `Date.now`·`Math.random`·CSS 애니메이션 | 전부 t의 함수. `pose_grid.js`가 소스를 검사해 경고 |

## 8. 새 장르·새 채널에 적용하는 순서

1. **팔레트 먼저**: 선 색 1(남색 계열 권장), 메인 캐릭터 색 2~3, 배경 톤 2벌(밤/낮 또는 실내/실외). 캐릭터 색이 배경 어느 쪽과도 경쟁하지 않는지 네모 색칠로 먼저 본다.
2. **메인 캐릭터 모듈**: 처음엔 **B 방식(svgRaw + 외곽선 필터)** 으로 `lina.example.js`를 복사해 몸·머리·옷·소품을 바꾼다(가장 빠르다). 표정 6·동작 7(stand·walk·wave·look·jump·enter·exit) + 장르 동작 2~3. 눈은 3.3, 셰이딩은 3.6 그대로. 채널이 자리 잡으면 A 방식으로 올려도 된다(계약이 같아 장면 코드는 바뀌지 않는다). `root.MainCharacter`로도 내보낸다.
3. **포즈 격자 → 시트 → 승인**: `pose_grid.js`로 7장 점검표를 통과시킨 뒤 시트를 만들어 보낸다.
4. **world.js**: 복사한 뒤 `P`를 1번 팔레트로 바꾸고, 판타지 소품(마법진·마왕·도토리·학당)은 지우거나 남겨 두고 장르 장소 함수 2개(`<장소>2(t, o)`)를 4.3 뼈대로 만든다. 도우미(`defs2/glow/textGlow/vignette/sparks/stars2/camera/text/pop`)는 그대로.
5. **첫 장면 3개**(훅·반전 직전·반전)를 1장 순서로 짜고 `render.py --stills`로 본다. 2장의 자리표와 샷 크기 3단계를 그대로 쓴다.
6. 조연·펫은 등장 편 전에 같은 절차. 실루엣 소품은 world.js 함수로.
