# 법률 문서

이 폴더는 이용자에게 공개하는 법률 문서, 선택 동의서와 고객 안내문의 원문을 보관한다.
원문은 PM이 작성하고 확정하며, 이 폴더에는 PM이 정한 문구를 그대로 옮긴다.

이용자에게 게시하는 위치는 [billit.kr](https://billit.kr)이며, 이 폴더의 사본은 팀이 변경 이력을 확인하는 용도로 쓴다.

다음 표는 웹에 게시하는 문서다.
원본은 [프론트엔드 저장소의 웹 본문](https://github.com/JECT-Study/Billit-5th-Client/tree/develop/apps/web/content)이며, 2026-12-24 본문과 같다.
버전은 웹 본문의 경로에 표시한 버전이며, 고객지원과 회원탈퇴 안내는 웹 본문에 버전이 없다.
이 폴더에 이전에 보관한 처리방침 v0.3과 이용약관 v0.2의 번호는 Notion 원문의 버전이다.

| 문서 | 버전 | 원본 |
| --- | --- | --- |
| [개인정보 처리방침](privacy-policy.md) | v1 | [`terms/privacy/v1.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/privacy/v1.md) |
| [서비스 이용약관](terms-of-service.md) | v1 | [`terms/terms/v1.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/terms/v1.md) |
| [고객지원](customer-support.md) | - | [`support/support.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/support/support.md) |
| [회원탈퇴 안내](account-deletion.md) | - | [`support/delete-account.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/support/delete-account.md) |
| [영수증 자동 입력(OCR) 개인정보 국외 이전 동의서](receipt-recognition-consent.md) | v1 | [`terms/ocr/v1.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/ocr/v1.md) |
| [앱 이용 통계 분석(GA4) 수집·이용 및 국외 이전 동의서](usage-analytics-consent.md) | v1 | [`terms/usage_analytics/v1/collection.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/usage_analytics/v1/collection.md), [`terms/usage_analytics/v1/overseas-transfer.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/usage_analytics/v1/overseas-transfer.md) |
| [앱 오류 분석(Sentry) 수집·이용 및 국외 이전 동의서](error-analytics-consent.md) | v1 | [`terms/error_analytics/v1/collection.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/error_analytics/v1/collection.md), [`terms/error_analytics/v1/overseas-transfer.md`](https://github.com/JECT-Study/Billit-5th-Client/blob/develop/apps/web/content/terms/error_analytics/v1/overseas-transfer.md) |

웹은 통계와 오류 분석 동의서를 수집·이용과 국외 이전으로 나누어 게시하고, 이 폴더는 동의서마다 한 문서로 보관한다.

[앱 접근권한 안내 및 정책](app-permissions.md)은 웹에 게시하지 않으며, 원본은 Notion `BILLIT 정책서 검토 및 확정 기록`의 v0.3이다.

## 원문 보관 기준

- 문장, 문장부호, 조항 번호와 표의 내용을 원문 그대로 둔다. 한국어 표현 가이드와 정책서 문서 가이드의 문체 기준을 적용해 고치지 않는다.
- 원문에 남아 있는 `[ ]` 자리 표시도 그대로 둔다. 공통 문서 작성 가이드의 미결정 사항 기준은 이 폴더에 적용하지 않는다.
- 이 저장소는 누구나 볼 수 있으므로 이용자에게 공개하는 문서만 옮기고, 내부 검토용 문서는 옮기지 않는다.
- 화면 구성과 화면 문구를 정한 문서는 Figma에서 관리하므로 옮기지 않는다.
- 원본에 함께 있는 검토 메모, 개발팀 확인 사항과 도입 전 개정안은 옮기지 않는다.
- 제목 수준과 링크 표기처럼 Markdown 표시에 필요한 형식만 이 저장소에 맞춘다.

## 변경

- 원문이 바뀌면 원본과 같은 문구로 이 폴더를 갱신하고, PR에 원본 이름과 바뀐 조항을 적는다.
- 원문과 정책서가 다르면 어느 한쪽을 임의로 고치지 않고 PM에게 확인한다.
- 서비스의 동작 기준은 [정책서](../policy/README.md)에서 관리한다.
