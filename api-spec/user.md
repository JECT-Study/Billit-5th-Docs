# 유저 API 스펙 (1차 MVP)

## 목차

- [문서 범위](#문서-범위)
- [API 목록](#api-목록)
- [가입 API](#가입-api)
  - [USER-01 가입 정보 조회](#user-01-가입-정보-조회)
  - [USER-03 가입 완료](#user-03-가입-완료)
- [선택 동의 API](#선택-동의-api)
  - [USER-08 선택 동의 조회](#user-08-선택-동의-조회)
  - [USER-09 선택 동의 변경](#user-09-선택-동의-변경)
- [프로필 API](#프로필-api)
  - [USER-04 내 프로필 조회](#user-04-내-프로필-조회)
  - [USER-05 프로필 이미지 변경](#user-05-프로필-이미지-변경)
- [회원 탈퇴 API](#회원-탈퇴-api)
  - [USER-06 탈퇴 영향 조회](#user-06-탈퇴-영향-조회)
  - [USER-07 회원 탈퇴](#user-07-회원-탈퇴)
- [공통 모델](#공통-모델)
  - [OptionalConsents](#optionalconsents)
- [오류 코드](#오류-코드)

## 문서 범위

가입할 때는 계정 닉네임을 받지 않고 서비스가 임의 닉네임을 부여한다. 계정 닉네임은 다른 회원과 겹쳐도 되며 가입 후 변경할 수 있다([유저 정책](../policy/user.md#닉네임)). 그래서 닉네임 중복 확인 API(기존 USER-02)는 두지 않는다.

[목록](README.md) | [공통 API 스펙](common.md) | [정책](../policy/user.md)

## API 목록

| 기능 | Method | Path | 인증 |
| --- | --- | --- | --- |
| [가입 정보 조회](#user-01-가입-정보-조회) | `GET` | `/api/v1/me/registration` | 소셜 로그인 완료, 가입 미완료 |
| [가입 완료](#user-03-가입-완료) | `POST` | `/api/v1/me/registration` | 소셜 로그인 완료, 가입 미완료 |
| [선택 동의 조회](#user-08-선택-동의-조회) | `GET` | `/api/v1/me/optional-consents` | 로그인 필요 |
| [선택 동의 변경](#user-09-선택-동의-변경) | `PATCH` | `/api/v1/me/optional-consents` | 로그인 필요 |
| [내 프로필 조회](#user-04-내-프로필-조회) | `GET` | `/api/v1/me` | 로그인 필요 |
| [프로필 이미지 변경](#user-05-프로필-이미지-변경) | `PUT` | `/api/v1/me/profile-image` | 로그인 필요 |
| [탈퇴 영향 조회](#user-06-탈퇴-영향-조회) | `GET` | `/api/v1/me/withdrawal-preview` | 로그인 필요 |
| [회원 탈퇴](#user-07-회원-탈퇴) | `POST` | `/api/v1/me/withdrawal` | 로그인 필요 |

## 가입 API

### USER-01 가입 정보 조회

`GET /api/v1/me/registration`

#### 인증

소셜 로그인은 완료했지만 Billit 가입을 완료하지 않은 사용자만 요청할 수 있다. [가입 전용 토큰](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/authentication.md#가입-전용-토큰)으로 본인을 확인한다. 토큰은 `Authorization: Bearer {registrationToken}`으로 전달한다.

#### 설명

가입 시 동의할 약관 목록을 조회한다.
목록에는 서비스 이용약관(필수)과 선택 동의 항목인 영수증 인식을 위한 개인정보 국외 이전, 앱 이용 통계 분석, 앱 오류 분석이 들어간다.
개인정보 처리방침은 동의 항목이 아니므로 목록에 넣지 않고, 만 18세 이상 확인은 [가입 완료](#user-03-가입-완료)의 `isAgeEligible`로 받는다.

#### 요청

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

응답 본문의 `data` 필드는 다음과 같다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `status` | String | 아니요 | 항상 | 가입 미완료 상태인 `SIGNING_UP`을 반환한다. |
| `terms` | Array&lt;RegistrationTerms&gt; | 아니요 | 항상 | 가입 화면에서 표시할 필수, 선택 약관 목록. |

**RegistrationTerms**

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `termsId` | String | 아니요 | 항상 | 약관 버전 식별자. 가입 완료 요청의 동의 항목에 같은 값을 보낸다. |
| `title` | String | 아니요 | 항상 | 약관 제목 |
| `isRequired` | Boolean | 아니요 | 항상 | 가입에 필요한 필수 약관인지 여부 |
| `contentUrl` | String | 아니요 | 항상 | 그 버전의 약관 전문 URL |

```json
{
  "data": {
    "status": "SIGNING_UP",
    "terms": [
      {
        "termsId": "1",
        "title": "서비스 이용약관",
        "isRequired": true,
        "contentUrl": "https://example.com/terms/service/v1"
      },
      {
        "termsId": "2",
        "title": "영수증 인식을 위한 개인정보 국외 이전",
        "isRequired": false,
        "contentUrl": "https://example.com/terms/overseas-transfer/v1"
      }
    ]
  }
}
```

#### 오류

[공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | 소셜 로그인을 마친 가입 미완료 사용자인지 확인할 수 없음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |

#### 처리 규칙

서버는 가입 중인 사용자 본인의 가입 정보만 반환한다.
서버는 소셜 표시 이름(Google `name`, Kakao `nickname`, Apple `fullName`)을 저장하지 않고 응답에도 넣지 않는다.
가입할 때 닉네임을 받지 않고 서비스가 임의 닉네임을 부여하므로 소셜 표시 이름을 쓰는 곳이 없다.

### USER-03 가입 완료

`POST /api/v1/me/registration`

#### 인증

최초 요청은 소셜 로그인을 마친 가입 미완료 사용자에게 허용한다. 가입 완료 응답을 받지 못하면 같은 가입 요청의 토큰 수령 재시도를 허용한다. [가입 전용 토큰](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/authentication.md#가입-전용-토큰)으로 본인을 확인한다. 토큰은 `Authorization: Bearer {registrationToken}`으로 전달한다.

#### 설명

필수 약관 동의와 만 18세 이상 확인을 제출하고 일반 회원으로 가입을 완료한다.

#### 요청

##### Body

Content-Type: `application/json`

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `isAgeEligible` | Boolean | 필수 | 없음 | 만 18세 이상인지 확인한 값. `true`만 허용한다. 서버는 확인 일시를 약관 동의 기록과 함께 저장한다. |
| `platform` | String | 필수 | 없음 | 약관에 동의한 기기의 운영체제. `IOS`, `ANDROID` |
| `appVersion` | String | 필수 | 없음 | 약관에 동의한 시점의 앱 버전. 1~20자. 약관 동의 기록에 저장한다. |
| `agreements` | Array | 필수 | 없음 | 앱에 표시한 약관 버전별 동의 여부 |
| `agreements[].termsId` | String | 필수 | 없음 | 앱에 표시한 약관 버전의 식별자 |
| `agreements[].isAgreed` | Boolean | 필수 | 없음 | 그 버전에 대한 동의 여부 |

계정 닉네임, 이름, 나이와 설문 응답은 받지 않는다. 요청에 `nickname`이나 `survey`를 보내면 정의하지 않은 필드로 보고 `400 COMMON_INVALID_REQUEST`를 반환한다.

필수 약관의 동의가 누락되거나 `false`이면 `400 USER_REQUIRED_AGREEMENT_MISSING`을 반환한다. `isAgeEligible`이 `false`이면 `400 COMMON_INVALID_REQUEST`를 반환한다. 선택 약관은 생략하거나 `false`로 보낼 수 있다.

```json
{
  "isAgeEligible": true,
  "platform": "IOS",
  "appVersion": "1.0.0",
  "agreements": [
    { "termsId": "1", "isAgreed": true },
    { "termsId": "2", "isAgreed": false }
  ]
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

응답 본문의 `data` 필드는 다음과 같다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `accessToken` | String | 아니요 | 항상 | 회원용 Access Token |
| `refreshToken` | String | 아니요 | 항상 | 회원용 Refresh Token |

```json
{
  "data": {
    "accessToken": "example-access-token",
    "refreshToken": "example-refresh-token"
  }
}
```

#### 오류

[공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 요청 형식이나 필드가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | 가입 전용 토큰으로 최초 가입 또는 동일 가입 요청의 복구 권한을 확인할 수 없음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 400 | `USER_REQUIRED_AGREEMENT_MISSING` | 필수 약관의 동의가 누락되거나 동의하지 않음 |

#### 처리 규칙

서버는 필수 동의와 만 18세 이상 확인을 검증한다.
서버는 만 18세 이상 확인과 약관별 동의 여부를 가입 완료와 같은 트랜잭션에서 [동의 기록](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/user.md#가입-동의와-선택-동의)에 저장한다.
가입할 때 마케팅 수신 동의는 받지 않는다. 마케팅 수신 동의는 가입한 뒤 [알림 설정](notification.md#noti-02-알림-설정-수정)에서 켠다.
가입을 완료하는 회원에게 서버는 임의 닉네임을 부여한다. 조합 방식은 [닉네임](../policy/user.md#닉네임)을 따른다.
가입 완료 응답을 받지 못하면 앱은 같은 가입 전용 토큰과 같은 가입 내용으로 재시도해 회원용 Access Token과 Refresh Token을 받는다.
재시도를 받아도 서버는 회원과 동의 기록을 중복 생성하거나 가입 정보를 다시 변경하지 않는다.
재시도를 받는 기간과 회원용 토큰을 새로 발급하는 방식은 [가입 전용 토큰 설계](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/authentication.md#가입-전용-토큰)를 따른다.

## 선택 동의 API

### USER-08 선택 동의 조회

`GET /api/v1/me/optional-consents`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인의 선택 동의 항목별 현재 동의 여부를 조회한다.
마케팅 수신 동의는 이 API가 아니라 [알림 설정 조회](notification.md#noti-01-알림-설정-조회)로 조회한다.

#### 요청

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [OptionalConsents](#optionalconsents)이다.

```json
{
  "data": {
    "isOverseasTransferAgreed": true,
    "isUsageAnalyticsAgreed": false,
    "isErrorAnalyticsAgreed": false
  }
}
```

#### 오류

[공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 항목마다 가장 최근의 동의 기록이 동의이면 `true`를 반환한다.
항목의 동의 기록이 없으면 서버는 `false`를 반환한다.

### USER-09 선택 동의 변경

`PATCH /api/v1/me/optional-consents`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

본인의 선택 동의를 철회하거나 다시 동의한다.
영수증 인식은 `isOverseasTransferAgreed`가 `true`인 회원만 쓸 수 있다([영수증 인식](../policy/expense.md#이미지-처리와-결제-정보)).

#### 요청

##### Body

Content-Type: `application/json`

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `isOverseasTransferAgreed` | Boolean | 선택 | 없음 | 영수증 인식을 위한 개인정보 국외 이전 동의. 생략하면 유지. null 불가 |
| `isUsageAnalyticsAgreed` | Boolean | 선택 | 없음 | 앱 이용 통계 분석 동의. 생략하면 유지. null 불가 |
| `isErrorAnalyticsAgreed` | Boolean | 선택 | 없음 | 앱 오류 분석 동의. 생략하면 유지. null 불가 |
| `platform` | String | 조건부 | 없음 | 동의를 바꾼 기기의 운영체제. `IOS`, `ANDROID`. 동의 필드를 하나 이상 보낼 때 필수 |
| `appVersion` | String | 조건부 | 없음 | 동의를 바꾼 시점의 앱 버전. 1~20자. 동의 필드를 하나 이상 보낼 때 필수 |

```json
{
  "isOverseasTransferAgreed": false,
  "platform": "ANDROID",
  "appVersion": "1.0.0"
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 변경을 반영한 [OptionalConsents](#optionalconsents)이다.

```json
{
  "data": {
    "isOverseasTransferAgreed": false,
    "isUsageAnalyticsAgreed": false,
    "isErrorAnalyticsAgreed": false
  }
}
```

#### 오류

[공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 동의 필드가 null이거나 Boolean으로 바꿀 수 없는 값을 보냄. 동의 필드를 보내면서 `platform`이나 `appVersion`이 없거나 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

모든 동의 필드를 생략하면 서버는 동의를 바꾸지 않고 현재 동의 여부를 반환한다.
요청한 값이 현재 동의 여부와 같은 항목은 서버가 동의 기록을 새로 남기지 않는다.
값이 바뀐 항목마다 서버는 동의 경로를 설정으로 한 동의 기록을 남긴다. 저장 구조는 [유저 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/user.md#가입-동의와-선택-동의)를 따른다.
마케팅 수신 동의는 이 API로 바꾸지 않는다. 이 API로 보내도 정의하지 않은 필드로 보고 `400 COMMON_INVALID_REQUEST`를 반환한다.

## 프로필 API

### USER-04 내 프로필 조회

`GET /api/v1/me`

이 경로는 백엔드 OpenAPI의 [`getMyProfile`](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/src/main/resources/api-docs/domains/member.yml)에 반영돼 있다.

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

설정과 프로필 화면에 표시할 본인 계정 정보를 조회한다.

#### 요청

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

응답 본문의 `data` 필드는 다음과 같다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `memberId` | String | 아니요 | 항상 | Billit 회원 계정 ID. 문자열로 전달한다. |
| `nickname` | String | 아니요 | 항상 | 계정 닉네임. |
| `profileImageUrl` | String | 예 | 항상 | 프로필 이미지를 1시간 동안 열 수 있는 URL. 미등록이면 null. |
| `socialProvider` | String | 아니요 | 항상 | `GOOGLE`, `APPLE`, `KAKAO` 중 하나. |

```json
{
  "data": {
    "memberId": "member-example-a",
    "nickname": "민지",
    "profileImageUrl": "https://storage.example.com/profile-images/example.jpg?X-Amz-Signature=example",
    "socialProvider": "KAKAO"
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 503 | `COMMON_SERVICE_UNAVAILABLE` | 이미지 저장소를 쓸 수 없는 환경에서 프로필 이미지를 등록한 회원이 조회함 |

#### 처리 규칙

탈퇴한 계정으로 요청하면 서버는 접근을 차단한다.
가입 중인 사용자의 정보는 [가입 정보 조회](#user-01-가입-정보-조회)로 조회한다.
프로필 이미지를 등록한 회원이면 서버는 만든 시점부터 1시간 동안 유효한 이미지 URL을 반환한다.
이미지 URL이 만료되면 앱은 이 API를 다시 호출해 새 URL을 받는다.

### USER-05 프로필 이미지 변경

`PUT /api/v1/me/profile-image`

이 경로는 백엔드 OpenAPI의 [`updateProfileImage`](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/src/main/resources/api-docs/domains/member.yml)에 반영돼 있다.

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

새 이미지로 본인의 프로필 이미지를 변경한다. 앱은 이미지 파일을 `multipart/form-data`로 Billit 서버에 직접 업로드한다.

#### 요청

Content-Type: `multipart/form-data`

##### Part

| Part | Content-Type | 필수 | 규칙 |
| --- | --- | --- | --- |
| `image` | `image/jpeg`, `image/png`, `image/webp` | 필수 | 이미지 1개. 최대 5 MiB(5,242,880바이트). |

#### 성공 응답

HTTP `200 OK`를 반환한다.

응답 본문의 `data` 필드는 다음과 같다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `profileImageUrl` | String | 아니요 | 항상 | 새 프로필 이미지를 1시간 동안 열 수 있는 URL. |

```json
{
  "data": {
    "profileImageUrl": "https://storage.example.com/profile-images/example.jpg?X-Amz-Signature=example"
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `image` Part가 없거나 파일이 비어 있음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 413 | `USER_PROFILE_IMAGE_TOO_LARGE` | 이미지가 5 MiB를 넘음 |
| 415 | `USER_PROFILE_IMAGE_UNSUPPORTED` | 파일 내용이 JPEG, PNG, WebP가 아님 |
| 415 | `COMMON_UNSUPPORTED_MEDIA_TYPE` | 요청이 `multipart/form-data`가 아님 |
| 503 | `COMMON_SERVICE_UNAVAILABLE` | 이미지 저장소를 쓸 수 없거나 저장소의 일시 장애로 이미지를 저장하지 못함 |

#### 처리 규칙

서버는 업로드한 파일의 용량과 실제 형식을 검사한다.
서버는 `image` Part의 Content-Type과 파일명이 아니라 파일 내용으로 형식을 판단한다.
검사나 저장에 실패하면 서버는 이전 프로필 이미지를 유지한다.
프로필 이미지를 새 이미지로 바꾸면 서버는 [유저 정책서](../policy/user.md#프로필-이미지)에 따라 이전 이미지 파일을 삭제한다.
서버 앞단이 요청을 먼저 거절하면 앱은 공통 오류 본문 없는 `413`을 받는다.

`profileImageUrl`이 만료되면 앱은 [내 프로필 조회](#user-04-내-프로필-조회)로 새 URL을 받는다.
이미지 저장과 이전 이미지 삭제의 순서, 실패 처리는 [유저 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/user.md#프로필-이미지)를 따른다.

## 회원 탈퇴 API

### USER-06 탈퇴 영향 조회

`GET /api/v1/me/withdrawal-preview`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

탈퇴 전 미완료 송금 관계의 건수를 여행별로 조회하고, 생성한 여행에 미치는 영향을 조회한다. 앱은 삭제 정보, 정산 완료 시 즉시 삭제와 탈퇴 후 최대 90일 보존 기준을 안내한다.

#### 요청

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

응답 본문의 `data` 필드는 다음과 같다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `incompleteTrips` | Array&lt;Object&gt; | 아니요 | 항상 | 요청자의 미완료 송금 관계가 있는 여행 목록. 여행 ID 오름차순. 없으면 빈 배열. |
| `incompleteTrips[].tripId` | String | 아니요 | 항상 | 여행 식별자 |
| `incompleteTrips[].tripName` | String | 아니요 | 항상 | 여행명 |
| `incompleteTrips[].incompleteTransferCount` | Integer | 아니요 | 항상 | 그 여행에서 요청자가 송금인이나 수령인인 미완료 송금 관계의 건수, 1 이상. 정산서 수가 아닌 관계 수를 센다. |
| `affectedCreatedTripIds` | Array&lt;String&gt; | 아니요 | 항상 | 관리자 탈퇴로 다른 참여자의 접근도 차단되는 여행 식별자 목록. 여행 ID 오름차순. 없으면 빈 배열. |

```json
{
  "data": {
    "incompleteTrips": [
      {
        "tripId": "trip-example-a",
        "tripName": "오사카 여행",
        "incompleteTransferCount": 1
      }
    ],
    "affectedCreatedTripIds": [
      "trip-example-a"
    ]
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

미완료 송금 관계가 있어도 서버는 탈퇴를 막지 않는다.
[회원 탈퇴](#user-07-회원-탈퇴)를 요청받으면 서버는 이 조회의 결과를 쓰지 않고 정산 상태를 다시 읽는다.

### USER-07 회원 탈퇴

`POST /api/v1/me/withdrawal`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

회원을 탈퇴시키고 그 계정의 접근을 차단한다. 회원이 고른 탈퇴 사유를 함께 저장한다.

#### 요청

##### Body

Content-Type: `application/json`

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `reasons` | Array&lt;String&gt; | 필수 | 없음 | 회원이 고른 탈퇴 사유. 아래 표의 값 0~5개. 같은 값을 두 번 넣을 수 없다. 사유를 고르지 않으면 빈 배열을 보낸다. |
| `otherReasonText` | String | 조건부 | 없음 | `기타` 사유의 입력 내용. 1~100자. `reasons`에 `ETC`가 있을 때만 보낼 수 있다. |

다음 표는 `reasons`의 값과 화면 문구다.

| 값 | 화면 문구 |
| --- | --- |
| `SETTLEMENT_DONE` | `정산을 모두 완료했어요` |
| `NO_CURRENCY` | `지원 통화가 없어요` |
| `NO_FEATURE` | `원하는 기능이 없어요` |
| `OTHER_SERVICE` | `다른 서비스로 이동할 거예요` |
| `ETC` | `기타` |

`reasons`에 정의하지 않은 값이나 같은 값이 두 번 있으면 서버는 `400 COMMON_INVALID_REQUEST`로 거절한다.
`reasons`에 `ETC`가 없는데 `otherReasonText`를 보내면 서버는 `400 COMMON_INVALID_REQUEST`로 거절한다.
`otherReasonText`가 비어 있거나 100자를 넘으면 서버는 `400 COMMON_INVALID_REQUEST`로 거절한다.

```json
{
  "reasons": ["NO_FEATURE", "ETC"],
  "otherReasonText": "여행을 자주 가지 않아요"
}
```

#### 성공 응답

HTTP `204 No Content`를 반환한다. 응답 Body는 없다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 탈퇴 사유의 값이나 `기타` 입력 내용이 규칙에 맞지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

회원이 탈퇴 사유 화면에서 `탈퇴하기` 버튼을 누르면 앱은 이 API를 요청한다.
미완료 정산이 있어도 서버는 탈퇴를 허용한다.
탈퇴를 처리하면 서버는 계정 접근을 차단한다.
탈퇴를 처리하면 서버는 계정 정보와 개인 정산서를 삭제한다.
탈퇴를 처리하면 서버는 그 회원의 [푸시 토큰](notification.md#noti-03-푸시-토큰-등록), 알림 설정과 알림함 알림을 삭제한다.
탈퇴를 처리하면 서버는 그 회원의 [지출 임시저장본](expense.md#지출-임시저장본-api)과 그 회원이 관리자인 여행의 모든 지출 임시저장본을 삭제한다.
탈퇴한 회원이 관리자인 여행이면 서버는 모든 참여자의 접근을 차단한다.
탈퇴한 회원이 관리자인 여행의 기록을 숨기고 삭제하는 기준은 [관리자 탈퇴](../policy/user.md#관리자-탈퇴)를 따른다.
다른 참여자는 내 정산 내역에서 기존 여행명, 필요한 송금 관계와 금액을 조회하고 수령을 확인할 수 있다.
기록을 삭제한 뒤에도 서버는 다른 참여자의 수령 확인을 유지한다.
탈퇴 회원 표시, 상세 품목 비노출, 양쪽 탈퇴 관계 비노출, 정산 완료 때 즉시 삭제와 탈퇴일 기준 최대 90일 보존은 [회원 탈퇴 정책](../policy/user.md#공동-기록과-미완료-정산)을 따른다.
서버는 탈퇴 사유를 회원 ID 없이 저장한다. 저장 구조는 [유저 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/user.md#저장-데이터)를 따른다.

## 공통 모델

### OptionalConsents

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `isOverseasTransferAgreed` | Boolean | 아니요 | 항상 | 영수증 인식을 위한 개인정보 국외 이전 동의 여부 |
| `isUsageAnalyticsAgreed` | Boolean | 아니요 | 항상 | 앱 이용 통계 분석 동의 여부 |
| `isErrorAnalyticsAgreed` | Boolean | 아니요 | 항상 | 앱 오류 분석 동의 여부 |

## 오류 코드

아래는 개별 API에 사용한 코드의 대응표다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 요청 형식 또는 값의 범위가 올바르지 않음 |
| 400 | `USER_REQUIRED_AGREEMENT_MISSING` | 필수 약관 동의가 누락되거나 동의하지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | 요청에 필요한 회원 또는 가입 전용 인증을 확인할 수 없음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 413 | `USER_PROFILE_IMAGE_TOO_LARGE` | 프로필 이미지가 5 MiB를 넘음 |
| 415 | `USER_PROFILE_IMAGE_UNSUPPORTED` | 프로필 이미지의 파일 내용이 JPEG, PNG, WebP가 아님 |
| 415 | `COMMON_UNSUPPORTED_MEDIA_TYPE` | 요청이 `multipart/form-data`가 아님 |
| 503 | `COMMON_SERVICE_UNAVAILABLE` | 이미지 저장소를 쓸 수 없거나 일시 장애가 있음 |

오류 본문은 [공통 오류 응답](common.md#오류-응답)에 따라 `code`, `message`, `errors`를 반환한다. 앱은 `code`를 기준으로 분기한다.

인증 정보를 확인할 수 없으면 `401 COMMON_UNAUTHORIZED`를 반환한다. 인증된 사용자에게 요청을 수행할 권한이 없으면 `403 COMMON_FORBIDDEN`을 반환한다. API별 오류 조건과 코드는 각 API의 오류 절에 정의한다.
