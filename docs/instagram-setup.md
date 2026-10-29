# 인스타그램 계정 만들기·연결 가이드 (@pocket.fantasy)

작업지시서 11장 '영주' 체크리스트를 순서대로 풀어 쓴 문서다. 앱 메뉴 이름은 버전에 따라 조금 다를 수 있다.
토큰·앱 시크릿은 채팅과 저장소 파일에 쓰지 않는다. GitHub Secrets에만 넣는다.

## 1. 계정 만들기 (휴대폰 인스타 앱)

1. 앱 실행 → **새 계정 만들기**.
2. 가입 수단은 **채널 전용 새 이메일**을 권장한다. 개인 번호·개인 이메일과 분리해 두면 나중에 관리를 넘기거나 복구하기 쉽다.
3. 생년월일은 실제 성인 날짜로 넣는다. 미성년 계정은 일부 기능(수익화 등)이 막힌다.
4. 사용자 이름: `pocket.fantasy`. 이미 쓰이고 있으면 `pocket.fantasy.tv`, `pocketfantasy.daily` 순으로 시도하고, 정해진 이름을 Claude에게 알려 `config/channel.yaml`의 `account_handle`을 고친다.
5. 비밀번호를 정하고 가입한다. 바로 **2단계 인증**을 켠다: 설정 → 계정 센터 → 비밀번호 및 보안 → 2단계 인증 → 인증 앱(권장).

## 2. 프로필 꾸미기

프로필 → **프로필 편집**.

| 항목 | 넣을 값 |
| --- | --- |
| 사진 | `assets/brand/profile.png` (1080×1080, 원형으로 잘려도 얼굴·모자 유지) |
| 이름 (검색에 걸림, 64자) | `Adam · The Reborn Kid Archmage` |
| 사용자 이름 | `pocket.fantasy` |
| 소개 (150자) | 아래 3안 중 하나 |
| 링크 | 지금은 비워 둔다 |
| 성별·대명사 | 비워 둔다 |

**소개 추천안 (영어)**

A (세계관형, 추천)
```
Killed the Demon King. Woke up 7 years old. 🧙‍♂️
3,650 days until he returns.
New episode nightly · English VO + Korean subs
```

B (짧고 간결)
```
A grand mage reborn in a kid's body.
10 years to get strong again.
30-sec fantasy, daily at 9 PM KST 🌙
```

C (팔로우 유도)
```
Adam, the archmage stuck in a 7-year-old body.
Daily 30-second regression fantasy.
Follow to see what happens next ✨
```

## 3. 프로페셔널 계정으로 바꾸기

1. 프로필 → 오른쪽 위 ☰ → **설정 및 활동** → **계정 유형 및 도구** → **프로페셔널 계정으로 전환**.
2. 카테고리: **디지털 크리에이터** (또는 '엔터테인먼트 웹사이트').
3. 유형: **크리에이터** 선택. 비즈니스도 API 게시는 되지만, 크리에이터가 음악·인사이트 면에서 이 채널에 맞는다.
4. 연락처 정보 표시는 끈다(개인 이메일 노출 방지).

## 4. Facebook 페이지 만들기·연결

중요: 페이지는 **나중에 Meta 개발자 앱을 만들 Facebook 계정**으로 만든다. 다른 계정이 관리하는 페이지는 토큰 창에 나타나지 않는다. PC 크롬 권장.

1. https://www.facebook.com 에 그 계정으로 로그인.
2. 페이지 만들기: https://www.facebook.com/pages/create
   - Page name `Pocket Fantasy`, category `Digital creator`(디지털 크리에이터), bio `Killed the Demon King. Woke up 7 years old.` → **페이지 만들기**
   - 다음 단계: 연락처·위치·WhatsApp·친구 초대는 건너뛰기, 프로필 사진은 `assets/brand/profile.png` → **완료**
3. 페이지로 전환: 오른쪽 위 내 사진 → `Pocket Fantasy` 선택.
4. 인스타 연결(페이지로 전환한 상태): https://www.facebook.com/settings/?tab=linked_profiles
   → Instagram → **연결** → 안내 확인 → 인스타 로그인 창에서 `pocket.fantasy`로 로그인.
   - 브라우저에 다른 인스타 계정이 로그인돼 있으면 먼저 https://www.instagram.com 에서 로그아웃하거나 시크릿 창에서 한다.
   - 대안: Meta Business Suite https://business.facebook.com → 설정 → 계정 → Instagram 계정 → 연결.
5. 확인: 같은 연결된 계정 화면에 `pocket.fantasy`가 보이고, 인스타 앱 프로필 편집 → '페이지'에 `Pocket Fantasy`가 보이면 완료.
6. '페이지 게시 승인(Page Publishing Authorization)' 안내가 뜨면 화면 지시대로 본인 확인을 끝낸다.

## 5. Meta 개발자 앱과 토큰

1. https://developers.facebook.com → 같은 Facebook 계정으로 로그인 → **앱 만들기**.
2. 이용 사례: **Instagram에서 메시지 및 콘텐츠 관리**.
3. **Facebook 로그인이 포함된 API 설정** 탭을 연다(기본 'Instagram 로그인' 탭이 아님).
4. 권한 7개를 추가한다:
   `instagram_basic` · `instagram_content_publish` · `pages_show_list` · `pages_read_engagement` · `business_management` · `instagram_manage_insights` · `instagram_manage_comments`
5. 앱 설정 → 기본 설정 → **개인정보처리방침 URL** 입력 (7장 공개 사이트에 `privacy.html`을 올려 쓸 수 있다. 필요하면 Claude가 만든다).
6. 앱은 **게시하지 않는다(개발 모드 유지)**. 내 계정에만 올리므로 앱 심사가 필요 없다.
7. **비즈니스용 Facebook 로그인 → 구성 만들기**: 사용자 액세스 토큰, 위 권한 7개 포함. 구성이 없으면 다음 단계 버튼이 비활성이다.
8. **그래프 API 탐색기** → 앱·구성 선택 → **Generate Access Token** → 페이지와 `pocket.fantasy` 체크 → 허용 → 단기 토큰.
9. 단기 토큰 → 장기 사용자 토큰 → **페이지 토큰(만료 없음)** 으로 교환한다.
   - 확인: `me/accounts?fields=id,name,instagram_business_account{id,username}` → username이 `pocket.fantasy`인 항목의 `instagram_business_account.id` = **IG_USER_ID**
   - 교환·페이지 토큰 추출은 Claude가 안내한다. 토큰 문자열은 채팅에 붙여 넣지 않는다.

## 6. GitHub Secrets 넣기

GitHub `Kevin-KIM98/reels-anime` → Settings → Secrets and variables → Actions → **New repository secret**

- `IG_ACCESS_TOKEN` = 페이지 토큰
- `IG_USER_ID` = 5-9의 숫자 ID

## 7. 공개 폴더(site/) 배포 — Cloudflare Pages 예시

1. https://dash.cloudflare.com → Workers & Pages → 만들기 → Pages → **Git에 연결** → `reels-anime` 저장소 선택.
2. 프로덕션 브랜치 `main`, 빌드 명령 비움, **빌드 출력 디렉터리 `site`**.
3. 배포가 끝나면 주소(예: `https://reels-anime.pages.dev`)를 Claude에게 알려준다 → `tools/ig_config.json`의 `public_base`가 `<주소>/ig`가 된다.

## 8. Claude에게 알려줄 것 (토큰은 제외)

- 확정된 사용자 이름
- 프로페셔널 전환·페이지 연결 완료 여부
- Cloudflare Pages 주소
- Secrets 2개 입력 완료 여부

그 뒤 Claude가 게시 도구 4개를 붙이고 `check`로 연결을 확인한 뒤, 승인된 편을 21:00에 게시하도록 설정한다.

## 9. 게시 후 할 일

- 1화는 프로필 상단에 **고정**한다(게시물 ⋯ → 프로필에 고정).
- AI 레이블: 그림·영상은 코드로 그렸고 음성은 TTS다. 표기 여부는 영주가 정한다(API로는 켤 수 없어 앱에서 수정).
