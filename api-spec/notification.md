# 알림 API 스펙 (1차 MVP)

## 목차

- [문서 범위](#문서-범위)
- [API 목록](#api-목록)
- [알림 설정 API](#알림-설정-api)
  - [NOTI-01 알림 설정 조회](#noti-01-알림-설정-조회)
  - [NOTI-02 알림 설정 수정](#noti-02-알림-설정-수정)
- [푸시 토큰 API](#푸시-토큰-api)
  - [NOTI-03 푸시 토큰 등록](#noti-03-푸시-토큰-등록)
- [알림함 API](#알림함-api)
  - [NOTI-04 알림 목록](#noti-04-알림-목록)
  - [NOTI-05 안 읽은 알림 개수](#noti-05-안-읽은-알림-개수)
  - [NOTI-06 알림 읽음](#noti-06-알림-읽음)
  - [NOTI-07 모두 읽음](#noti-07-모두-읽음)
- [푸시 데이터](#푸시-데이터)
- [공통 모델](#공통-모델)
  - [NotificationSettings](#notificationsettings)
  - [NotificationSummary](#notificationsummary)
  - [UnreadNotificationCount](#unreadnotificationcount)
  - [NotificationType](#notificationtype)
- [오류 코드](#오류-코드)

## 문서 범위

이 문서는 알림 설정, 푸시 토큰 등록, 알림함 조회와 읽음 API를 다룬다.
알림을 보내는 때와 받는 회원은 API가 아니라 정산 확정, 정산 취소, 수령 확인과 지출 저장의 결과로 정해지며, 기준은 [알림 정책서](../policy/notification.md)를 따른다.
마케팅 수신 동의 알림은 회원이 알림 설정에서 마케팅 알림을 켠 결과로 만들어진다.
저장 구조와 발송 처리는 [알림 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/notification.md)를 따른다.

[목록](README.md) | [공통 API 스펙](common.md) | [정책](../policy/notification.md)

API 식별자는 화면 정의서 식별자와 별개다.

## API 목록

| 기능 | Method | Path | 인증 |
| --- | --- | --- | --- |
| [알림 설정 조회](#noti-01-알림-설정-조회) | `GET` | `/api/v1/me/notification-settings` | 로그인 필요 |
| [알림 설정 수정](#noti-02-알림-설정-수정) | `PATCH` | `/api/v1/me/notification-settings` | 로그인 필요 |
| [푸시 토큰 등록](#noti-03-푸시-토큰-등록) | `PUT` | `/api/v1/me/push-token` | 로그인 필요 |
| [알림 목록](#noti-04-알림-목록) | `GET` | `/api/v1/me/notifications` | 로그인 필요 |
| [안 읽은 알림 개수](#noti-05-안-읽은-알림-개수) | `GET` | `/api/v1/me/notifications/unread-count` | 로그인 필요 |
| [알림 읽음](#noti-06-알림-읽음) | `POST` | `/api/v1/me/notifications/{notificationId}/read` | 로그인 필요 |
| [모두 읽음](#noti-07-모두-읽음) | `POST` | `/api/v1/me/notifications/read` | 로그인 필요 |

## 알림 설정 API

### NOTI-01 알림 설정 조회

`GET /api/v1/me/notification-settings`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인의 알림 종류별 푸시 수신 설정을 조회한다.

#### 요청

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [NotificationSettings](#notificationsettings)이다.

```json
{
  "data": {
    "isSettlementPushEnabled": true,
    "isReceivedPushEnabled": true,
    "isExpensePushEnabled": false,
    "isMarketingPushEnabled": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

회원이 설정을 바꾼 적이 없으면 서버는 `isSettlementPushEnabled`, `isReceivedPushEnabled`, `isExpensePushEnabled`를 `true`로, `isMarketingPushEnabled`를 `false`로 반환한다.

### NOTI-02 알림 설정 수정

`PATCH /api/v1/me/notification-settings`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인의 알림 종류별 푸시 수신 설정을 바꾼다.

#### 요청

##### Body

Content-Type: `application/json`

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `isSettlementPushEnabled` | Boolean | 선택 | 없음 | 정산 요청과 정산 취소 알림의 푸시 수신. 생략하면 유지. null 불가 |
| `isReceivedPushEnabled` | Boolean | 선택 | 없음 | 수령 확인 알림의 푸시 수신. 생략하면 유지. null 불가 |
| `isExpensePushEnabled` | Boolean | 선택 | 없음 | 지출 등록 알림의 푸시 수신. 생략하면 유지. null 불가 |
| `isMarketingPushEnabled` | Boolean | 선택 | 없음 | 마케팅(광고성) 알림의 푸시 수신이자 광고성 정보 수신 동의. 생략하면 유지. null 불가 |
| `platform` | String | 조건부 | 없음 | 설정을 바꾼 기기의 운영체제. `IOS`, `ANDROID`. `isMarketingPushEnabled`를 보낼 때 필수 |
| `appVersion` | String | 조건부 | 없음 | 설정을 바꾼 시점의 앱 버전. 1~20자. `isMarketingPushEnabled`를 보낼 때 필수 |

```json
{
  "isExpensePushEnabled": false
}
```

마케팅 알림을 켜는 요청의 예시는 다음과 같다.

```json
{
  "isMarketingPushEnabled": true,
  "platform": "IOS",
  "appVersion": "1.0.0"
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 수정을 반영한 [NotificationSettings](#notificationsettings)이다.

```json
{
  "data": {
    "isSettlementPushEnabled": true,
    "isReceivedPushEnabled": true,
    "isExpensePushEnabled": false,
    "isMarketingPushEnabled": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필드가 null이거나 Boolean으로 바꿀 수 없는 값을 보냄. `isMarketingPushEnabled`를 보내면서 `platform`이나 `appVersion`이 없거나 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

모든 필드를 생략하면 서버는 설정을 바꾸지 않고 현재 설정을 반환한다.
설정은 회원 계정에 적용하므로, 한 기기에서 바꾸면 회원이 로그인한 다른 기기에도 같은 설정이 적용된다.
설정은 푸시에만 적용하며, 서버는 설정과 관계없이 알림함에 알림을 저장한다([알림 설정](../policy/notification.md#알림-설정)).

요청이 설정을 하나 이상 포함하고 반영한 뒤 네 설정이 모두 `false`이면 서버는 그 회원이 로그인한 모든 기기의 푸시 토큰을 삭제한다.
서버는 설정을 다시 켜도 삭제한 토큰을 복원하지 않으므로, 앱이 [푸시 토큰 등록](#noti-03-푸시-토큰-등록)을 다시 요청해야 한다.

마케팅 알림 설정은 광고성 정보 수신 동의이므로 서버는 값이 바뀔 때 동의 기록을 남긴다. 저장 구조는 [알림 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/notification.md#알림-설정)를 따른다.
`isMarketingPushEnabled`가 현재 값과 같으면 서버는 동의 기록을 남기지 않고 알림도 만들지 않는다.
`isMarketingPushEnabled`를 `true`로 바꾸면 서버는 커밋한 뒤 [마케팅 수신 동의 알림](../policy/notification.md#마케팅-수신-동의-알림)을 알림함에 저장하고 푸시로 보낸다.
`isMarketingPushEnabled`를 `false`로 바꾸면 서버는 알림을 만들지 않는다.

## 푸시 토큰 API

### NOTI-03 푸시 토큰 등록

`PUT /api/v1/me/push-token`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 기기의 Expo 푸시 토큰을 요청한 Access Token의 로그인 세션에 등록한다.
서버는 등록한 토큰으로 그 기기에 푸시를 보낸다.

#### 요청

##### Body

Content-Type: `application/json`

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `pushToken` | String | 필수 | 없음 | Expo SDK가 발급한 푸시 토큰. `ExponentPushToken[...]` 또는 `ExpoPushToken[...]` 형식, 255자 이하 |

```json
{
  "pushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]"
}
```

#### 성공 응답

HTTP `204 No Content`를 반환한다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `pushToken`이 없거나 Expo 푸시 토큰 형식이 아님 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음, 또는 로그인 세션이 종료됨 |

`pushToken` 형식 오류의 응답 예시는 다음과 같다.

```json
{
  "code": "COMMON_INVALID_REQUEST",
  "message": "요청이 올바르지 않습니다.",
  "errors": [
    {
      "field": "pushToken",
      "reason": "Expo 푸시 토큰 형식이 아닙니다."
    }
  ]
}
```

#### 처리 규칙

앱은 로그인하거나 앱을 시작할 때, 그리고 Expo SDK가 새 토큰을 알려 줄 때 이 API를 요청한다.
서버는 로그인 세션 하나에 푸시 토큰 하나를 저장한다.
같은 세션으로 다시 요청하면 서버는 저장한 토큰을 새 토큰으로 바꾼다.
같은 토큰이 다른 로그인 세션에 등록되어 있으면 서버는 이전 세션의 토큰을 지우고 요청한 세션에 저장한다.
같은 기기에서 다른 계정으로 로그인하면 이전 계정은 그 기기의 푸시를 받지 않는다.

푸시 토큰을 해제하는 API는 두지 않는다.
[로그아웃](authentication.md#auth-03-현재-기기-로그아웃)하면 서버는 그 세션의 토큰을 지우고, [회원 탈퇴](user.md#user-07-회원-탈퇴)하면 그 회원의 모든 토큰을 지운다.
[알림 설정 수정](#noti-02-알림-설정-수정)으로 네 설정이 모두 꺼지면 서버는 그 회원의 모든 토큰을 지운다.
앱은 네 설정이 모두 꺼져 있는 동안 이 API를 요청하지 않고, 설정을 하나라도 켜면 이 API를 다시 요청한다.
서버는 설정이 모두 꺼져 있을 때 받은 토큰도 저장하며, 푸시는 설정에 따라 보내지 않는다.
기기의 OS 알림 권한을 꺼도 앱은 토큰을 지우지 않는다.

## 알림함 API

### NOTI-04 알림 목록

`GET /api/v1/me/notifications`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인이 받은 알림을 최근에 받은 순서로 조회한다.

#### 요청

##### Query Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `page` | Integer | 선택 | 0 | 0 이상 |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400 |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[NotificationSummary](#notificationsummary)&gt;이다.
응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "notificationId": "notification-example-b",
      "type": "EXPENSE_CREATED",
      "message": "[오사카 여행] 민지님이 새 지출을 등록했어요.",
      "tripId": "trip-example-a",
      "settlementId": null,
      "expenseId": "expense-example-a",
      "isTripAvailable": true,
      "isRead": false,
      "createdAt": "2026-12-11T05:30:00Z"
    },
    {
      "notificationId": "notification-example-a",
      "type": "SETTLEMENT_REQUESTED",
      "message": "[오사카 여행] 정산이 확정됐어요. 내 정산서를 확인해 주세요.",
      "tripId": "trip-example-a",
      "settlementId": "settlement-example-a",
      "expenseId": null,
      "isTripAvailable": true,
      "isRead": true,
      "createdAt": "2026-12-10T09:00:00Z"
    }
  ],
  "page": {
    "page": 0,
    "size": 20,
    "totalElements": 2,
    "hasNext": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `page`가 음수이거나 `size`가 범위 밖임 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 알림을 받은 시각의 내림차순으로, 같은 시각이면 알림 ID의 내림차순으로 반환한다.
정렬 기준은 바꿀 수 없으므로 `sort` 파라미터는 받지 않는다.
서버는 받은 지 30일이 지난 알림을 반환하지 않는다.
서버는 `message`를 조회할 때의 여행 이름과 여행방 닉네임으로 만든다.
마케팅 수신 동의 알림의 `message`는 여행과 관계없는 고정 문구다.
`message`의 회원이 탈퇴했으면 서버는 그 회원을 `탈퇴한 사용자 N`으로 표시한다([알림 문구](../policy/notification.md#알림-문구)).

앱은 `type`에 따라 [알림 종류](../policy/notification.md#알림-종류)의 화면을 연다.
`isTripAvailable`이 `false`이면 앱은 여행의 화면을 열지 않는다.
이때 정산 알림이면 앱은 `settlementId`의 정산서를 내 정산 내역에서 연다.
이때 지출 등록 알림이면 앱은 `더 이상 참여하지 않는 여행방이에요.` 토스트를 보여 준다([알림함](../policy/notification.md#알림함)).
서버는 목록을 조회해도 알림을 읽음으로 바꾸지 않는다. 앱은 회원이 알림을 누르면 [알림 읽음](#noti-06-알림-읽음)을 요청한다.

### NOTI-05 안 읽은 알림 개수

`GET /api/v1/me/notifications/unread-count`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

알림함 배지에 보여 줄 읽지 않은 알림의 개수를 조회한다.

#### 요청

요청 Query Parameter와 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [UnreadNotificationCount](#unreadnotificationcount)이다.

```json
{
  "data": {
    "unreadCount": 3
  }
}
```

#### 오류

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 받은 지 30일이 지나지 않은 본인의 알림 중 읽지 않은 알림을 센다. [알림 목록](#noti-04-알림-목록)에 나오는 알림과 같은 범위다.

### NOTI-06 알림 읽음

`POST /api/v1/me/notifications/{notificationId}/read`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

회원이 알림함에서 누른 알림 하나를 읽음으로 바꾼다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 규칙 |
| --- | --- | --- |
| `notificationId` | String | 알림 ID |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `204 No Content`를 반환하며 응답 Body는 없다.

#### 오류

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 404 | `COMMON_NOT_FOUND` | 알림이 없거나, 본인의 알림이 아니거나, 받은 지 30일이 지남 |

#### 처리 규칙

이미 읽은 알림이면 서버는 바꾸지 않고 `204`로 응답한다.
다른 회원의 알림도 없는 알림과 같이 `404`로 응답해 알림의 존재를 알리지 않는다.
목록을 받은 뒤 누르기 전에 받은 지 30일이 지나면 목록에 보이던 알림도 `404`를 받는다. 앱은 이 `404`를 오류로 안내하지 않고 알림이 사라진 것으로 처리한다.

### NOTI-07 모두 읽음

`POST /api/v1/me/notifications/read`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인이 받은 알림을 모두 읽음으로 바꾼다.

#### 요청

요청 Query Parameter와 Body는 보내지 않는다.

#### 성공 응답

HTTP `204 No Content`를 반환하며 응답 Body는 없다.

#### 오류

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 요청을 처리하는 시점까지 저장된 본인의 알림 중 받은 지 30일이 지나지 않은 알림을 읽음으로 바꾼다. 그 뒤에 저장된 알림은 읽지 않은 알림으로 남는다.
읽지 않은 알림이 없어도 `204`로 응답한다.

## 푸시 데이터

서버는 Expo Push Service로 푸시를 보낸다. 푸시의 본문은 알림함의 `message`와 같고, 제목은 넣지 않는다.
앱은 푸시를 눌렀을 때 푸시의 `data`로 알림함과 같은 화면을 연다.
`data`의 값은 모두 문자열이며, 값이 없는 키는 넣지 않는다.

```json
{
  "notificationId": "501",
  "type": "SETTLEMENT_REQUESTED",
  "tripId": "10",
  "settlementId": "77"
}
```

| 키 | 포함 조건 | 설명 |
| --- | --- | --- |
| `notificationId` | 항상 | 알림함의 `notificationId`와 같은 알림 ID |
| `type` | 항상 | [NotificationType](#notificationtype) |
| `tripId` | `MARKETING_AGREED`가 아닐 때 | 알림이 생긴 여행 ID |
| `settlementId` | `SETTLEMENT_REQUESTED`, `SETTLEMENT_CANCELED`, `TRANSFER_RECEIVED`일 때 | 정산 ID |
| `expenseId` | `EXPENSE_CREATED`일 때 | 지출 ID |

푸시의 `data`에는 `isTripAvailable`이 없다. 앱은 푸시를 받은 뒤 여행을 나갔거나 여행이 삭제됐을 수 있으므로, 화면을 열 때 받은 오류 응답에 따라 안내한다.

## 공통 모델

### NotificationSettings

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `isSettlementPushEnabled` | Boolean | 아니요 | 항상 | 정산 요청과 정산 취소 알림의 푸시 수신 여부 |
| `isReceivedPushEnabled` | Boolean | 아니요 | 항상 | 수령 확인 알림의 푸시 수신 여부 |
| `isExpensePushEnabled` | Boolean | 아니요 | 항상 | 지출 등록 알림의 푸시 수신 여부 |
| `isMarketingPushEnabled` | Boolean | 아니요 | 항상 | 마케팅(광고성) 알림의 푸시 수신 여부. 광고성 정보 수신 동의 여부와 같음 |

### NotificationSummary

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `notificationId` | String | 아니요 | 항상 | 알림 ID |
| `type` | [NotificationType](#notificationtype) | 아니요 | 항상 | 알림 종류 |
| `message` | String | 아니요 | 항상 | 알림함에 표시할 문구. 금액을 포함하지 않음 |
| `tripId` | String | 예 | 항상 | 알림이 생긴 여행 ID. `MARKETING_AGREED`이면 null |
| `settlementId` | String | 예 | 항상 | 정산 ID. `EXPENSE_CREATED`와 `MARKETING_AGREED`이면 null |
| `expenseId` | String | 예 | 항상 | 지출 ID. `EXPENSE_CREATED`가 아니면 null |
| `isTripAvailable` | Boolean | 아니요 | 항상 | 여행이 삭제되지 않았고 요청한 회원이 그 여행에 참여 중이면 `true`. `MARKETING_AGREED`이면 `false` |
| `isRead` | Boolean | 아니요 | 항상 | 회원이 알림을 읽었으면 `true` |
| `createdAt` | String | 아니요 | 항상 | ISO 8601 UTC. 알림을 받은 시각 |

### UnreadNotificationCount

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `unreadCount` | Integer | 아니요 | 항상 | 받은 지 30일이 지나지 않은 알림 중 읽지 않은 알림의 개수 |

### NotificationType

| 값 | 알림 | 앱이 여는 화면 |
| --- | --- | --- |
| `SETTLEMENT_REQUESTED` | 정산 요청 | `settlementId`의 내 정산서 |
| `SETTLEMENT_CANCELED` | 정산 취소 | `tripId`의 정산 내역 |
| `TRANSFER_RECEIVED` | 수령 확인 | `settlementId`의 정산서 |
| `EXPENSE_CREATED` | 지출 등록 | `expenseId`의 지출 상세 |
| `MARKETING_AGREED` | 마케팅 수신 동의 | - |

## 오류 코드

이 문서의 API는 공통 오류 코드만 사용한다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않다. |
| 401 | `COMMON_UNAUTHORIZED` | 요청에 필요한 회원 인증을 확인할 수 없다. |
| 404 | `COMMON_NOT_FOUND` | 요청한 알림을 찾을 수 없다. |
