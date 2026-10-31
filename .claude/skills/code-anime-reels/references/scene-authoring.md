# 장면 코드와 연출

한 프레임을 어떤 층으로 쌓고(defs2 → 배경 → 소품 → 그림자·캐릭터 → 전경 → 글자 → 효과 → 비네트 → 카메라), 어디에 무엇을 두는지(안전 영역·자막 띠·발 위치·샷 크기 3단계)는 `visual-style.md` 1~2장·5장에 수치와 함께 있다. 여기서는 장면 파일 형식과 연출 규칙만 다룬다.

## 장면 파일 (episodes/<id>/scenes/S01.html)

```html
<!doctype html>
<html>
<head><meta charset="utf-8"><link rel="stylesheet" href="../../../pipeline/scene.css"></head>
<body>
<svg id="stage" width="1080" height="1920" viewBox="0 0 1080 1920"></svg>
<script src="../../../characters/adam.js"></script>
<script src="../../../characters/world.js"></script>
<script>
// S06 | Twist — 도토리 한 알, 정확히 머리 위로.
window.seek = (t) => {                 // t = 장면 시작부터 초
  const c = W.ctx();                   // { mouth: 0|1|2, dur: 장면 길이, cues: [{id,start,end}] }
  let s = W.field(t);
  s += Adam.shadow({ x: 470, y: 1150, scale: 1.6 });
  s += Adam.svg({ expression: "surprised", mouth: W.lip(null), x: 470, y: 1150, scale: 1.6 });
  W.stage(W.camera(s, 1 + 0.05 * W.seg(t, 0, c.dur)));
};
window.seek(0);
</script>
</body>
</html>
```

- `window.seek(t)` 하나만 내보낸다. `Date.now`, `Math.random`, CSS `animation/transition`(scene.css가 끈다) 금지. 모든 움직임은 t의 함수.
- 캐릭터 모듈과 `world.js`만 불러 쓴다. 색·소품을 장면에 복붙하지 말고 world.js에 함수로 추가한다(다음 편이 재사용).
- `W.ctx()`는 호스트가 넣는다: `mouth`(립싱크 레벨), `dur`(장면 길이, HOLD 포함), `cues`(장면 기준 문장 시작·끝). 같은 장면에 문장이 둘이면 `W.cueStart(1, 기본값)`으로 두 번째 문장 시작에 컷을 맞춘다.
- 단독으로 열면(`node pipeline/snapshot.js scenes/S01.html out.png 1080 1920 1.2`) CTX가 없어 기본값(`dur 3`)으로 그려진다.

## world.js 도우미 (장르와 무관)

`W.seg(t,a,b)` 0~1 구간화 · `W.easeOut/easeIn/easeInOut/pop` · `W.lerp` · `W.camera(svg, zoom, cx, cy, dx, dy)` 줌·흔들림 · `W.text(x,y,str,size,fill,{anchor,stroke,sw,opacity,transform})` 외곽선 글자 · `W.sky(id,top,bottom)` · `W.stars(t)` · `W.burst(x,y,r,color,opacity,rays,rot)` · `W.flash(opacity)` · `W.dizzy` · `W.tears` · `W.gauge`.
장르 소품(`room`, `field`, `demonKing`, `magicCircle`, `acorn`, `candle`)은 판타지 예시다. 새 장르는 팔레트 `P`와 소품을 바꾼다.

**v2 도우미(빛·질감·깊이, 2026-10-30)**: 장면 맨 앞에 `W.defs2()`(흐림 필터·비네트·나무결 패턴) → 배경은 겹이 있는 `W.field2(t, 금빛k)`·`W.room2(t, {windowX, shelfX, lanternX})` → 빛나는 것에는 `W.glow(x,y,r,color,o)` 뒤판과 `filter="url(#blur18)"` 복제본 → 큰 글자는 `W.textGlow` → `W.lightColumn`, `W.sparks`, `W.stars2` → 장면 끝에 `W.vignette()`. 1화 S04·S08 전후 비교에서 생성 이미지와의 격차가 절반쯤 줄었다. 새 장르는 `field2/room2`를 본떠 자기 장소 함수를 만든다.

## 연출 규칙 (1화 분석 2026-10-30에서 나온 기본값, docs/improvements.md 1~6과 같다)

1. **반전.** 반전 대상(소품·글자)은 화면 높이의 15% 이상(≈290px). 반전 직전 0.5초 정지+줌인(`HOLD: 0.5` + `W.camera` 줌), 반전 직후에도 0.4초 이상 대상에 줌인한 정지. 도토리가 100px로 0.3초 만에 떨어지면 폰에서는 효과음 글자로만 상황을 짐작한다.
2. **샷 크기 3단계.** `scale` 와이드 1.2 / 미디엄 1.6 / 클로즈업 2.4. 장면마다 제각각이면 캐릭터가 커졌다 작아졌다 하는 것처럼 보인다. 클로즈업은 발을 y 1150 위로 올려 자막 띠(y 1180~1380)에 몸이 걸리지 않게 한다.
3. **배경.** 같은 배경이 연속 2장면 또는 6초를 넘지 않게 장소·하늘 색·시간대를 바꾼다. 장면당 2~4초, 같은 구도 5초 이내.
4. **아래쪽.** y 1400~1536을 단색으로 비우지 말고 바닥 소품·마법진·그림자를 둔다(세로 화면의 1/3이 빈다).
5. **화면 속 글자.** 금색(#FFD166) 또는 흰색 + 남색 외곽선. 글자를 만드는 동작(새기기·쓰기)이 있으면 글자를 그 동작 바로 옆에. 벽과 같은 색 글자는 썸네일에서 사라진다.
6. **처음과 끝.** 처음 2.6초(제목 띠)와 끝 1.0초(예고 띠)에는 y 340 위쪽에 얼굴·중요 글자를 두지 않는다. 첫 장면 0~0.4초(LEAD)는 그림만 보이므로 가장 강한 이미지를 둔다.
7. **립싱크.** 말하는 동안의 캐릭터는 `mouth: W.lip(null)`. 다른 표정 기본 입을 유지하려면 `W.lip("smile")`처럼 폴백을 넘긴다.
8. **카메라.** 장면 안에서 2~6% 느린 줌, 충격엔 `Math.sin(t*80)*14*감쇠` 흔들림, 컷 전환엔 `W.flash`. 카메라는 `W.camera`로 전체를 감싸 안전 영역 계산이 틀어지지 않게 한다.
9. **커버.** `render.py --cover-at <초>`로 훅 장면의 대표 프레임을 고른다. 기본 2.2초.

## 미리 보기

```bash
python3 pipeline/render.py episodes/<id> --stills 0.2,1.0,2.6,5.0,...   # frames/tNNN.NN.png (자막·띠 포함)
```

반전 직전·직후, 첫 1초, 끝 1초, 장면 중간을 꼭 본다. 격자로 묶어 보면 빠르다:
`ffmpeg -pattern_type glob -i 'frames/*.png' -filter_complex tile=6x3:padding=4 grid.png`.
