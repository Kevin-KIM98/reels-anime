# 유튜브 점검 — "99%는 모르는 클로드 영상 제작법, 5분만에 영상 만드는 법" (원카AI Wonka)

- 영상: https://youtu.be/VXssLbMGr0w (약 14분, 2026-11-06 점검)
- 점검 방법: 이 세션은 유튜브를 직접 재생할 수 없어 Gemini 영상 분석(두 차례, 교차 확인)으로 내용을 받아 적고, 거기서 나온 기법을 이 저장소 파이프라인과 대조했다. 두 분석이 엇갈린 항목은 아래에 표시했다.
- 결론: **제작 방식 자체는 이미 우리와 같고(코드로만 그림·소리를 만든다), 파이프라인은 우리가 더 안정적이다.** 가져올 만한 것은 '1990년대 OVA 필름 룩' 연출 요소 몇 가지와 '코드로 만드는 효과음'이며, 대부분 영주 확인 범위다. 비교 스틸: `docs/reviews/20261106-film-look-compare.jpg`.

## 1. 영상 내용 요약

| 구간 | 내용 |
| --- | --- |
| 00:00~02:24 | 코드로만 만든 애니 예시(비 오는 밤 노면전차, 눈 속 로봇, 단편 *The Moss Keeper* — GitHub `ChetasLua/moss-keeper`, 단일 `index.html`) |
| 02:25~05:20 | 영상 생성 AI(대리석 깎기) vs Claude 코드 생성(레고 조립) 비교. 장점: 수치만 고쳐 재렌더, 크레딧 소모 없음, 1분 이상 긴 장면 가능 |
| 05:21~08:14 | claude.ai 웹에서 Opus 5.5로 '1990년대 OVA 셀 애니 느낌 노면전차 80초' 생성. 레퍼런스 프롬프트(영문) + 한글 요청문. "결과물 영상을 mp4로 다운로드 해줘"라고 하면 Claude가 다운로드 버튼을 만들어 줌 |
| 08:15~10:11 | Fable 5.1로 우키요에 스타일 거북이 섬 생성, 모델 비교 |
| 10:12~13:58 | "three.js를 이용해서 더 고퀄리티로"를 붙여 3D 카툰 렌더 로봇 단편(60초). 낭떠러지·로봇 모양 수정 요청 반복. 긴 분량을 한 번에 뽑는 장점으로 마무리 |

**레퍼런스 프롬프트 핵심(화면에 보인 부분)**: "Create a 2D animated scene for the web that looks exactly like an excerpt from a finished late-1990s Japanese OVA… must read as hand-drawn, hand-painted artwork brought to life frame by frame, not 3D, not motion graphics… Deliver as a single self-contained HTML file… use 3D or procedural methods for layout, perspective, and lighting as long as every final frame looks 100% hand-drawn." 스타일 조건: airbrushed highlight cells, deep saturated shadows falling almost to black, wet reflective streets, strong rim light along every edge, lamplight and signage glow bleeding into the rain, the slight softness, grain and color shift of a film transfer. 그림·움직임·소리(BGM·빗소리·기계음)까지 전부 코드로.

**분석이 엇갈린 항목**: 결과물에 필름 그레인·비네트·레터박스가 실제로 보이는지(1차 분석은 '있음', 2차는 '확인 어려움'). 프롬프트가 요구한 것은 확실하므로 '프롬프트가 요구한 룩'으로 취급했다. 사운드 구현 방식(Web Audio API 합성)은 1차 분석의 추정이고 영상에서 코드가 보인 것은 아니다.

## 2. 우리 파이프라인과 같은 것·우리가 앞선 것

| 영상 | reels-anime | 판단 |
| --- | --- | --- |
| 단일 HTML, 그림·움직임 전부 코드 | 장면 HTML + `characters/*.js`(SVG), AI 이미지 금지 | 같음 |
| 브라우저 실시간 재생 → MP4 다운로드 버튼 | `window.seek(t)` 결정적 프레임 → Playwright 30fps 캡처 → ffmpeg H.264 | 우리가 안정적(프레임 드랍·타이밍 흔들림 없음, 같은 t 같은 화면) |
| 수치만 바꿔 재렌더 | 동일(`--stills` 미리보기, 장면 번호 단위 수정) | 같음 |
| 소리까지 코드로(BGM·효과음) | 내레이션 TTS만, `music: none`, 효과음 없음 | **차이 → 3-G** |
| 1분 이상 긴 장면 | 30초 ±2(릴스 규칙) | 반영 안 함 |
| Three.js 3D 레이아웃 + 카툰 렌더 | SVG 순수 함수 | 반영 안 함(3-H) |
| 립싱크·자막·QA·자동 게시 | 있음 | 영상에 없음 |

## 3. 반영 후보 (범위별)

### 자동 반영 범위(연출·배경·소품, `docs/improvements.md` 규칙) — 바로 쓸 수 있음

- **A. 후광 블룸(halation).** 장면 전체를 흐리게(`feGaussianBlur 22`) 복제해 `mix-blend-mode: screen`, 불투명도 0.25~0.3으로 한 겹 덮는다. 랜턴·해·금빛 궤적이 '번지는' OVA 느낌. 비교 스틸 2열. 구현: `world.js`에 `W.bloom(inner, o)` 한 함수(순수 함수, 결정적). 렌더 비용: 프레임당 약 +0.2초(900프레임 ≈ +3분).
- **B. 젖은 바닥 반사.** 비 장면(`W.rain`, 4화)에 바닥 반사(캐릭터·불빛을 세로 반전 + 흐림 + 낮은 불투명도)와 물웅덩이 하이라이트를 world.js 소품으로 추가. 비 오는 밤 편에서만.
- **C. 스타일 지시문.** 작업지시서 6장·code-anime-reels 스킬의 장면 코드 규칙에 영상의 프롬프트 요령을 한 줄로 넣는다: "완성된 애니 한 장면 발췌처럼(모션그래픽·일러스트 움직이기 아님): 광원 하나 정하고 그 빛이 번지는 곳, 거의 검정까지 떨어지는 그림자 한 곳, 가장자리 림 라이트 한 곳을 장면마다 둔다." 코드·캐릭터 변경 없음.

### 영주 확인 범위 — 제안만

- **D. 필름 그레인·색 이동(film transfer).** `feTurbulence`(프레임마다 seed = 프레임 번호, 결정적) 그레인 0.16 + 따뜻한 색 0.07 + 검정 들어올리기 0.10. 비교 스틸 3·4열. 채널 그림체('두꺼운 외곽선 + 단색 면')와 자막 선명도에 영향 → 팔레트·자막 스타일 범위. 렌더 비용 프레임당 약 +0.5초(900프레임 ≈ +8분, Actions 시간 증가). 폰 크기에서는 효과가 약해 비용 대비 이득이 작다는 것이 내 판단.
- **E. 림 라이트.** 캐릭터 가장자리에 광원 쪽 밝은 선(셀 셰이딩 `shade`처럼 캐릭터 모듈 옵션 `rim: {x, y, color}`). 모든 캐릭터 모듈 수정 → 캐릭터 디자인 범위.
- **F. 캐릭터 동작 '온 투즈'(12fps).** 셀 애니 특유의 끊기는 동작: 캐릭터 포즈 시간만 `Math.floor(t*12)/12`로 양자화하고 카메라·입자·빛은 30fps 유지. `W.twos(t)` 한 줄이면 되지만 움직임의 느낌이 채널 전체에서 바뀌므로 캐릭터·연출 스타일 범위. 한 편만 A/B로 보고 결정하는 것을 권함.
- **G. 코드로 만드는 효과음.** 영상의 "소리까지 코드로"에 해당. 우리는 Claude가 소리를 들을 수 없으므로 결정적 합성(ffmpeg `aevalsrc`/`sine`·노이즈 + 포락선: 반짝임 '띠링', BONK, 바람, 빗소리)을 `script.md`의 `SFX: 이름 @초` 표기 → `render.py`가 음성 아래 -18 dB로 섞는 방식. 음악·목소리와 같은 '소리' 운영 규칙이라 영주 결정 필요. 저작권 없는 합성음이라 금지 규칙과 충돌 없음.

### 반영하지 않는 것

- **H. Three.js / WebGL.** 저장소 원칙(SVG 순수 함수, `window.seek(t)`만 내보냄)과 그림체(두꺼운 외곽선 단색 면)가 바뀐다. 2026-10-30 '현행 코드 방식 유지' 결정과도 맞지 않아 제안하지 않는다.
- **I. 60~80초 분량.** 릴스 30초 규칙·일일 2편 제작 시간과 맞지 않는다.
- **J. MediaRecorder 다운로드.** 우리 프레임 캡처가 더 정확하다.

## 4. 측정 (이번 점검에서 실제로 돌린 것)

- 비교 스틸: EP.8(20261106-the-future-sword-saint-cries) S01·S06·S08을 원본 / +블룸 / +그레인·색 이동 / 둘 다로 캡처(`docs/reviews/20261106-film-look-compare.jpg`). 저장소 코드는 바꾸지 않았고, 효과는 캡처 때만 덧씌웠다.
- 캡처 시간(1080×1920 한 프레임): 원본 0.36~0.43초, +블룸 0.51~0.78초, +그레인 0.93~1.07초, 둘 다 1.02~1.43초.

## 5. 다음 단계 제안

1. ~~A~~ → 2026-11-07 영주 요청으로 적용 중 지침 9번(`W.bloom`, 밝기 0.78 이상만 번짐, 기본 세기 0.35·클로즈업 0.3 이하). C는 다음 주간 리포트에서 정한다.
2. D·E·F·G는 영주가 고르면 한 편에서만 A/B 렌더해 보고 결정(변형 여러 개 금지 규칙에 따라 선택 뒤 1편만).
