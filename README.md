# HAERUSKIN 2
<img alt="image" src="https://github.com/user-attachments/assets/6368566f-e6c5-4c89-9f73-6b9c4466e642" />

**한국어** | [English](./README.en.md)

파이널판타지 14용 ACT OverlayPlugin 미터기 스킨입니다.
파티의 DPS · HPS를 한 줄씩 간단하게 보여 줍니다.

> 🚀 더 많은 기능이 필요하다면, 해루의 **[HaeruBoard](https://github.com/HAERUHAERU/HaeruBoard)** 오버레이 스킨을 사용해보세요.

## 설치 방법

ACT에 [OverlayPlugin](https://github.com/OverlayPlugin/OverlayPlugin)이 설치되어 있어야 합니다.

1. ACT → **Plugins** 탭 → **OverlayPlugin.dll** 탭 → **추가**
2. **이름**에 `HaeruSkin` 입력
3. **프리셋**은 **커스텀**, **유형**은 **MiniParse** 선택
4. **확인**
5. 새로 생긴 오버레이의 **URL**에 아래 주소 입력

```
https://haeruhaeru.github.io/HAERUSKIN2/
```

영문 OverlayPlugin에서는 **New** → **Name** → **Preset**: Custom → **Type**: MiniParse → **OK** → **URL** 입니다.

## 업데이트 후 화면이 이상하면

업데이트 직후 화면이 비거나 깨져 보이면 OverlayPlugin 오버레이 설정의 **새로고침** 버튼을 누르거나 ACT를 다시 켜 주세요. 저장한 설정은 그대로 남아 있습니다.

## 기능

- **DPS · HPS · 즐겨찾기 탭**: 탭마다 보여 줄 열을 직접 고를 수 있어요
- **전투 기록**: 끝난 전투를 모아 두고, 눌러서 다시 볼 수 있어요
- **테마**: 소울 크리스탈(직업 색) · 역할 · 민트초코 · 임금님의 ACT · 무지개
- **그래프**: 바 · 그라데이션 · 언더라인
- **그 밖의 설정**: 투명도, 글자 크기, 소환수 합산 · 분리, 이름 숨기기, 정수 · 소수, 한국어 · English
- **버튼**: 스크린샷 저장, 전투 종료

## 유지보수

- 직업 · 색 · 아이콘 · 계산 코드(`shared/`)는 HaeruBoard에서 만들어 복사합니다. 여기서 직접 고치지 말고 HaeruBoard에서 `pnpm skins:sync`를 실행하세요.
- 배포할 때는 `index.html`에 있는 `?v=` 날짜(`YYYY-MM-DD`)를 모두 그날로 바꿉니다. 화면의 버전 표시도 이 값에서 나오고, 옛 파일이 캐시에 남아 새 파일과 섞이는 것을 막아 줍니다.
- 빌드 없이 그대로 배포하는 순수 HTML · JavaScript입니다. OverlayPlugin 내장 브라우저(Chromium 95)에서 도는 문법만 씁니다.

| 파일 | 하는 일 |
| --- | --- |
| `js/app.js` | 화면: 메뉴 · 설정 · 전투 표 · 전투 기록 |
| `js/combat-rows.js` | 공용 코어의 계산 결과를 표의 한 줄로 바꿈 |
| `js/lang.js` | 문구 · 테마 · 열 목록 |
| `css/style.css` | 모양 (테마 · 그래프 · 투명도 포함) |
| `shared/` | HaeruBoard에서 복사한 직업 데이터 · 아이콘 · 공용 코어 |

## 라이선스

[MIT](LICENSE). 자유롭게 쓰고 고치고 배포할 수 있습니다. 저작권 표시와 라이선스 문구만 남겨 주세요.

- `shared/fonts/roboto-condensed*`는 SIL Open Font License 1.1을 따릅니다 (`shared/fonts/LICENSE-roboto-condensed.txt`).
- FINAL FANTASY XIV의 이름 · 직업 아이콘 등 게임 관련 자료의 권리는 SQUARE ENIX에 있으며 MIT 라이선스 대상이 아닙니다.
