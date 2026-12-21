# 지출 API 스펙 (1차 MVP)

## 목차

- [문서 범위](#문서-범위)
- [API 목록](#api-목록)
- [지출 조회와 저장 API](#지출-조회와-저장-api)
  - [EXP-01 지출 목록](#exp-01-지출-목록)
  - [EXP-02 지출 상세](#exp-02-지출-상세)
  - [EXP-03 지출 생성](#exp-03-지출-생성)
- [수정 잠금과 변경 API](#수정-잠금과-변경-api)
  - [EXP-04 수정 잠금 획득](#exp-04-수정-잠금-획득)
  - [EXP-05 수정 잠금 연장](#exp-05-수정-잠금-연장)
  - [EXP-06 수정 잠금 해제](#exp-06-수정-잠금-해제)
  - [EXP-07 지출 수정](#exp-07-지출-수정)
  - [EXP-08 지출 삭제](#exp-08-지출-삭제)
- [영수증 인식 API](#영수증-인식-api)
  - [EXP-09 영수증 인식](#exp-09-영수증-인식)
- [지출 임시저장본 API](#지출-임시저장본-api)
  - [EXP-10 지출 임시저장본 생성](#exp-10-지출-임시저장본-생성)
  - [EXP-11 지출 임시저장본 목록](#exp-11-지출-임시저장본-목록)
  - [EXP-12 지출 임시저장본 상세](#exp-12-지출-임시저장본-상세)
  - [EXP-13 지출 임시저장본 수정](#exp-13-지출-임시저장본-수정)
  - [EXP-14 지출 임시저장본 삭제](#exp-14-지출-임시저장본-삭제)
  - [EXP-15 내 지출 임시저장본 목록](#exp-15-내-지출-임시저장본-목록)
- [공통 모델](#공통-모델)
  - [ExpenseSummary](#expensesummary)
  - [ExpenseDetail](#expensedetail)
  - [ExpenseItem](#expenseitem)
  - [Share](#share)
  - [ExpenseInput](#expenseinput)
  - [ExpenseItemInput](#expenseiteminput)
  - [EditLock](#editlock)
  - [LockExpiry](#lockexpiry)
  - [RecognitionResult](#recognitionresult)
  - [RecognizedItem](#recognizeditem)
  - [ExpenseDraftSummary](#expensedraftsummary)
  - [ExpenseDraft](#expensedraft)
  - [ExpenseDraftItem](#expensedraftitem)
  - [ExpenseDraftInput](#expensedraftinput)
  - [ExpenseDraftItemInput](#expensedraftiteminput)
- [오류 코드](#오류-코드)

## 문서 범위

입력과 계산 결과 확인, 최종 저장을 구분한다. 결제자와 기록자, 부담자는 서로 다를 수 있다.

[목록](README.md) | [공통 API 스펙](common.md) | [정책](../policy/expense.md) | [설계](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/expense.md)

API 식별자는 화면 정의서 식별자와 별개다.

## API 목록

| 기능 | Method | Path | 인증 | operationId |
| --- | --- | --- | --- | --- |
| [지출 목록](#exp-01-지출-목록) | `GET` | `/api/v1/trips/{tripId}/expenses` | 여행 참여자 | `listExpenses` |
| [지출 상세](#exp-02-지출-상세) | `GET` | `/api/v1/trips/{tripId}/expenses/{expenseId}` | 여행 참여자 | `getExpense` |
| [지출 생성](#exp-03-지출-생성) | `POST` | `/api/v1/trips/{tripId}/expenses` | 여행 참여자 (여행 확정 후) | `createExpense` |
| [수정 잠금 획득](#exp-04-수정-잠금-획득) | `POST` | `/api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock` | 지출 기록자 또는 여행 관리자 | `acquireExpenseEditLock` |
| [수정 잠금 연장](#exp-05-수정-잠금-연장) | `PATCH` | `/api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock` | 지출 기록자 또는 여행 관리자, 본인의 수정 잠금 필요 | `extendExpenseEditLock` |
| [수정 잠금 해제](#exp-06-수정-잠금-해제) | `DELETE` | `/api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock` | 지출 기록자 또는 여행 관리자, 본인의 수정 잠금 필요 | `releaseExpenseEditLock` |
| [지출 수정](#exp-07-지출-수정) | `PUT` | `/api/v1/trips/{tripId}/expenses/{expenseId}` | 지출 기록자 또는 여행 관리자, 본인의 수정 잠금 필요 | `updateExpense` |
| [지출 삭제](#exp-08-지출-삭제) | `DELETE` | `/api/v1/trips/{tripId}/expenses/{expenseId}` | 지출 기록자 또는 여행 관리자 | `deleteExpense` |
| [영수증 인식](#exp-09-영수증-인식) | `POST` | `/api/v1/trips/{tripId}/receipt-recognitions` | 여행 참여자 (여행 확정 후) | `recognizeReceipt` |
| [지출 임시저장본 생성](#exp-10-지출-임시저장본-생성) | `POST` | `/api/v1/trips/{tripId}/expense-drafts` | 여행 참여자 (여행 확정 후) | `createExpenseDraft` |
| [지출 임시저장본 목록](#exp-11-지출-임시저장본-목록) | `GET` | `/api/v1/trips/{tripId}/expense-drafts` | 여행 참여자 | `listExpenseDrafts` |
| [지출 임시저장본 상세](#exp-12-지출-임시저장본-상세) | `GET` | `/api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}` | 여행 참여자 (본인 지출 임시저장본) | `getExpenseDraft` |
| [지출 임시저장본 수정](#exp-13-지출-임시저장본-수정) | `PUT` | `/api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}` | 여행 참여자 (본인 지출 임시저장본) | `updateExpenseDraft` |
| [지출 임시저장본 삭제](#exp-14-지출-임시저장본-삭제) | `DELETE` | `/api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}` | 여행 참여자 (본인 지출 임시저장본) | `deleteExpenseDraft` |
| [내 지출 임시저장본 목록](#exp-15-내-지출-임시저장본-목록) | `GET` | `/api/v1/me/expense-drafts` | 로그인 필요 | `listMyExpenseDrafts` |

operationId는 백엔드 OpenAPI [`expense.yml`](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/src/main/resources/api-docs/domains/expense.yml)의 이름과 맞춘다.

서버가 참여자별 부담액과 원화 환산액을 계산하며, 저장 요청에는 계산 결과를 넣지 않는다. 근거: [Issue #82 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/82)
저장 요청에는 할인 후 결제액을 넣고, 할인 전 총액은 서버가 계산한다. 근거: [PR #160](https://github.com/JECT-Study/Billit-5th-Docs/pull/160)
저장 전 확인 화면의 참여자별 부담액은 앱이 같은 계산 기준으로 계산해 보여 주며, 계산만 하는 API는 두지 않는다. 서버는 앱이 보여 준 값과 저장 값을 비교하지 않고, 저장 응답의 `shares`를 최종 부담액으로 한다. 다른 값이 나오는 문제가 운영 단계에서 생기면 그때 검증을 추가한다. 근거: [Issue #82 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/82)
계산 기준은 [분배와 할인](../policy/expense.md#분배와-할인)과 [환산과 자투리](../policy/expense.md#환산과-자투리)를 따른다. 1차 MVP에서는 계산된 개인 부담액의 수기 수정을 제공하지 않는다. 직접 수정한 환율의 자동 저장은 [환율 정책](../policy/exchange-rate.md#지출-환율)을 따른다.

탈퇴 회원의 결제 목록은 표시 이름과 금액만 제공하고 상세 품목과 개인 정산서는 노출하지 않는다.

회원이 `임시저장`으로 저장한 입력값은 [지출 임시저장본 API](#지출-임시저장본-api)로 저장하고 조회한다([임시 저장](../policy/expense.md#임시-저장)).
지출 생성 API는 입력을 마친 지출만 저장하며 불완전한 입력의 임시 저장에 쓰지 않는다.
앱이 기기에만 저장하는 입력값에는 API를 두지 않는다([기기 저장](../policy/expense.md#기기-저장)).

## 지출 조회와 저장 API

### EXP-01 지출 목록

`GET /api/v1/trips/{tripId}/expenses`

#### 인증

로그인한 회원 중 그 여행에 참여하고 접근할 수 있는 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

여행의 날짜, 기간 조건에 맞는 지출 목록을 조회한다. 정산 대상 조회도 이 API로 통합하며 별도의 정산 대상 목록 API를 제공하지 않는다. 정산 준비 시작은 별도 API에서 관리자 권한과 선택한 지출의 현재 상태를 다시 검증한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Query Parameter

선택 필터를 생략하면 그 조건을 적용하지 않는다.

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `fromDate` | String | 선택 | 없음 | YYYY-MM-DD. 현지 결제 날짜 기준이며 이 날짜를 포함한다. `toDate`보다 뒤면 400. |
| `toDate` | String | 선택 | 없음 | YYYY-MM-DD. 현지 결제 날짜 기준이며 이 날짜를 포함한다. |
| `page` | Integer | 선택 | 0 | 0 이상. 다음 페이지는 현재 page+1. |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[ExpenseSummary](#expensesummary)&gt;이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | Array&lt;[ExpenseSummary](#expensesummary)&gt; | 아니요 | 항상 | 이 API의 처리 결과. |
| `hasDeletedRecords` | Boolean | 아니요 | 항상 | 탈퇴 회원이 결제한 지출을 보관 기간이 지나 삭제한 여행이면 true. `fromDate`, `toDate`와 페이지와 관계없이 여행 단위로 정한다. true이면 앱은 일부 기록이 삭제됐다고 안내한다. |

응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "expenseId": "expense-example-a",
      "name": "식사",
      "paidDate": "2026-11-05",
      "currency": "KRW",
      "amount": "12000.00",
      "payerTripMemberId": "participant-example-a",
      "settlementId": null,
      "isEditLocked": false
    }
  ],
  "page": {
    "page": 0,
    "size": 20,
    "totalElements": 1,
    "hasNext": false
  },
  "hasDeletedRecords": false
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |

#### 처리 규칙

서버는 여행 기간 밖의 지출도 반환한다.
서버는 삭제한 지출을 반환하지 않는다.
서버는 결제 날짜가 늦은 지출부터, 결제 날짜가 같으면 지출 ID가 큰 지출부터 반환한다.
정렬 기준은 고정이며 요청으로 바꿀 수 없다. 근거: [Issue #80 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/80)
확정 전 여행에는 지출이 없으므로 서버는 빈 목록을 반환한다.

### EXP-02 지출 상세

`GET /api/v1/trips/{tripId}/expenses/{expenseId}`

#### 인증

로그인한 회원 중 그 여행에 참여하고 접근할 수 있는 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지출의 결제 정보와 품목, 최종 부담액, 적용 환율을 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [ExpenseDetail](#expensedetail)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDetail](#expensedetail) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseId": "expense-example-a",
    "name": "식사",
    "paidDate": "2026-11-05",
    "currency": "KRW",
    "amount": "12000.00",
    "payerTripMemberId": "participant-example-a",
    "settlementId": null,
    "isEditLocked": false,
    "tripId": "trip-example-a",
    "splitType": "EQUAL",
    "createdByTripMemberId": "participant-example-a",
    "paymentMethod": "CARD",
    "originalAmount": "12000.00",
    "discountAmount": "0.00",
    "exchangeRate": "1.00",
    "exchangeRateSource": "MANUAL",
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "amountKrw": "12000.00",
    "items": [],
    "shares": [
      {
        "tripMemberId": "participant-example-a",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      },
      {
        "tripMemberId": "participant-example-b",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      }
    ]
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 여행이나 지출이 없거나 삭제됐거나, 지출이 이 여행의 지출이 아님 |

#### 처리 규칙

지출을 수정하는 중이면 서버는 기존 저장값을 반환한다.
회원은 발행된 정산에 포함된 지출도 조회할 수 있다.
서버는 품목을 `sortOrder` 오름차순으로, 참여자별 부담액과 품목 부담자를 여행 참여자 ID 오름차순으로 반환한다.
탈퇴 회원의 품목과 금액은 [공동 기록과 미완료 정산](../policy/user.md#공동-기록과-미완료-정산)에 따라 표시한다.

### EXP-03 지출 생성

`POST /api/v1/trips/{tripId}/expenses`

#### 인증

여행 확정 후 로그인한 여행 참여자가 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

사용자가 입력값과 최종 부담액을 확인한 지출을 저장한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Query Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `expenseDraftId` | String | 선택 | 없음 | 지출로 등록하는 지출 임시저장본 ID. 회원이 불러왔거나 같은 입력 화면에서 저장한 지출 임시저장본이 있을 때만 보낸다. 숫자 ID 형식이 아니면 400. 빈 값과 앞뒤에 공백이 붙은 값도 400. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `Idempotency-Key` | String | 필수 | 없음 | UUID 형식(8-4-4-4-12자리 16진수)의 지출 생성 고유키. 앱은 저장 시도마다 새 키를 만들고, 응답을 받지 못해 같은 저장을 다시 보낼 때만 같은 키를 사용한다. 없거나 형식이 다르면 400. |

##### Body

Content-Type: `application/json`

요청 필드: [ExpenseInput](#expenseinput).

```json
{
  "name": "식사",
  "splitType": "EQUAL",
  "currency": "KRW",
  "paidDate": "2026-11-05",
  "paymentMethod": "CARD",
  "payerTripMemberId": "participant-example-a",
  "amount": "12000.00",
  "discountAmount": "0.00",
  "exchangeRate": "1.00",
  "exchangeRateSource": "MANUAL",
  "tripMemberIds": [
    "participant-example-a",
    "participant-example-b"
  ]
}
```

#### 성공 응답

HTTP `201 Created`를 반환한다.

공통 응답의 `data`는 [ExpenseDetail](#expensedetail)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDetail](#expensedetail) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseId": "expense-example-a",
    "name": "식사",
    "paidDate": "2026-11-05",
    "currency": "KRW",
    "amount": "12000.00",
    "payerTripMemberId": "participant-example-a",
    "settlementId": null,
    "isEditLocked": false,
    "tripId": "trip-example-a",
    "splitType": "EQUAL",
    "createdByTripMemberId": "participant-example-a",
    "paymentMethod": "CARD",
    "originalAmount": "12000.00",
    "discountAmount": "0.00",
    "exchangeRate": "1.00",
    "exchangeRateSource": "MANUAL",
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "amountKrw": "12000.00",
    "items": [],
    "shares": [
      {
        "tripMemberId": "participant-example-a",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      },
      {
        "tripMemberId": "participant-example-b",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      }
    ]
  }
}
```

HTTP `201 Created`와 생성한 지출의 주소(`/api/v1/trips/{tripId}/expenses/{expenseId}`)를 담은 `Location` 헤더를 반환한다.
같은 회원이 같은 여행에서 같은 고유키로 다시 요청해도 처음과 같이 `201 Created`와 `Location`을 반환하며, `data`에는 처음 만든 지출의 현재 상세를 담는다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `Idempotency-Key`가 없거나 UUID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | `expenseDraftId`가 비어 있거나 앞뒤 공백이 있거나 숫자 ID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 400 | `COMMON_INVALID_REQUEST` | `splitType`에 맞지 않게 `tripMemberIds`나 `items`를 보냄 |
| 400 | `COMMON_INVALID_REQUEST` | `splitType`이 `EQUAL`인데 `discountAmount`가 0이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | 최소 단위보다 작은 금액, KRW 지출의 `1.00`이 아닌 환율, 품목 금액보다 큰 상품 할인, 정수부가 10자리를 넘는 할인 전 총액이나 원화 환산액 |
| 400 | `COMMON_INVALID_REQUEST` | `exchangeRateSource`가 `AUTO`인 외화 지출에 `exchangeRateProvider`나 `exchangeRateBaseDate`가 없음, 제공 기관이 공백뿐이거나 50자를 넘음, 기준일이 `paidDate`보다 늦거나 7일을 넘게 이름 |
| 400 | `COMMON_INVALID_REQUEST` | `exchangeRateSource`가 `MANUAL`이거나 원화 지출인데 `exchangeRateProvider`나 `exchangeRateBaseDate`를 보냄 |
| 400 | `EXPENSE_INVALID_SHARES` | 결제자가 참여 중인 로그인 참여자가 아니거나, 부담자가 없거나 겹치거나 참여 중인 로그인 참여자나 비로그인 참여자가 아님 |
| 400 | `EXPENSE_AMOUNT_MISMATCH` | 품목별 지출에서 상품 할인 전 품목 금액의 합계가 `amount`에 상품 할인 합계와 `discountAmount`를 더한 할인 전 총액과 다름 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됨 |
| 409 | `EXPENSE_TRIP_NOT_CONFIRMED` | 여행 확정 전에 지출을 등록하려 함 |
| 409 | `EXPENSE_IDEMPOTENCY_KEY_REUSED` | 다른 회원이나 다른 여행에서 이미 사용한 고유키이거나, 그 키로 만든 지출이 삭제됨 |

#### 처리 규칙

요청한 회원이 지출의 기록자가 된다.
결제자가 이 여행에 참여 중인 로그인 참여자가 아니면 서버는 요청을 거절한다.
부담자가 이 여행에 참여 중인 로그인 참여자나 비로그인 참여자가 아니면 서버는 요청을 거절한다.
서버는 [분배와 할인](../policy/expense.md#분배와-할인)과 [환산과 자투리](../policy/expense.md#환산과-자투리)의 기준으로 할인 전 총액, 참여자별 부담액과 원화 환산액을 계산하고 지출, 품목과 부담액을 한 번에 저장한다.
하나라도 저장에 실패하면 서버는 아무것도 저장하지 않고, 저장 고유키도 성공으로 기록하지 않는다.

서버는 요청의 `exchangeRate`를 지출에 저장하고 적용한다.
서버는 이 값을 고시 환율과 대조하지 않으며 환율 고시 기관을 호출하지 않는다.
외화 지출의 `exchangeRateSource`가 `AUTO`이면 앱은 [FX-03 결제일 기준 환율 조회](exchange-rate.md#fx-03-결제일-기준-환율-조회) 응답의 `provider`와 `baseDate`를 `exchangeRateProvider`와 `exchangeRateBaseDate`로 보내고, 서버는 두 값을 지출에 저장한다.
회원이 환율을 직접 수정했으면 앱은 `exchangeRateSource`를 `MANUAL`로 보내고 `exchangeRateProvider`와 `exchangeRateBaseDate`를 보내지 않는다.
`exchangeRateSource`가 `MANUAL`이거나 결제 통화가 `KRW`이면 서버는 `exchangeRateProvider`와 `exchangeRateBaseDate`를 null로 저장한다.
저장 구조는 [지출 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/expense.md#지출-저장)를 따른다.

서버는 `expenseDraftId`와 요청 본문의 형식, 여행과 참여 여부를 확인한 뒤 고유키를 조회한다.
같은 회원이 같은 여행에서 같은 고유키로 다시 보낸 요청이면 서버는 여행 확정 여부와 금액을 다시 검증하지 않고 처음 만든 지출을 반환한다.
서버는 같은 고유키로 보낸 요청의 본문을 처음 요청과 비교하지 않는다.
같은 고유키의 요청이 동시에 오면 서버는 지출을 하나만 저장하고 모든 요청에 그 지출을 반환한다.
고유키는 만료되지 않으며, 처리 기준은 [지출 생성 멱등성](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/expense.md#지출-생성-멱등성)을 따른다.

회원이 지출 임시저장본을 불러왔거나 임시 저장한 입력으로 지출을 등록하면 앱은 그 지출 임시저장본의 ID를 `expenseDraftId`로 보낸다.
`expenseDraftId`가 요청한 회원이 이 여행에 저장한 지출 임시저장본이면 서버는 지출 저장과 같은 트랜잭션에서 그 지출 임시저장본을 삭제한다.
지출 저장에 실패하면 서버는 지출 임시저장본을 삭제하지 않는다.
`expenseDraftId`가 요청한 회원이 이 여행에 저장한 지출 임시저장본이 아니면 서버는 그 값을 무시하고 지출을 저장한다.
0이나 음수처럼 숫자 ID 형식이지만 어떤 지출 임시저장본도 가리키지 않는 값도 같다.
같은 고유키로 다시 보낸 요청이면 서버는 지출 임시저장본을 삭제하지 않는다.

## 수정 잠금과 변경 API

### EXP-04 수정 잠금 획득

`POST /api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock`

#### 인증

그 여행에 접근할 수 있는 로그인 회원 중 이 지출을 기록한 회원 또는 여행 관리자만 요청할 수 있다. 결제자라는 이유만으로 수정 권한을 주지는 않는다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지출 수정 작업의 독점 권한과 만료 시각을 획득한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `201 Created`를 반환한다.

공통 응답의 `data`는 [EditLock](#editlock)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [EditLock](#editlock) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "lockToken": "5f0c7a2e-9b1d-4c3e-8a6f-2d4b6c8e0a1f",
    "expiresAt": "2026-11-05T03:05:00Z"
  }
}
```

잠금을 조회하는 API가 없으므로 서버는 `Location` 헤더를 반환하지 않는다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `EXPENSE_EDIT_LOCKED` | 만료되지 않은 수정 잠금이 있음. 요청한 회원의 잠금이어도 같음 |
| 409 | `EXPENSE_PAYER_WITHDRAWN` | 결제자가 탈퇴한 지출임 |
| 409 | `EXPENSE_SETTLEMENT_LOCKED` | 지출이 준비 중이거나 발행된 정산에 포함돼 있음 |

#### 처리 규칙

지출이 정산 대상으로 잠겨 있거나 다른 수정 작업으로 잠겨 있으면 서버는 잠금 획득을 거절한다.
결제자가 탈퇴한 지출이면 서버는 잠금 획득을 거절한다.
같은 회원이 다시 요청해도 서버는 현재 유효한 수정 잠금을 새 토큰으로 바꾸지 않는다.
만료된 잠금이 있으면 서버는 그 잠금을 새 잠금으로 바꾼다.
잠금의 유지 시간은 [수정과 잠금 정책](../policy/expense.md#수정과-잠금)을 따른다.

### EXP-05 수정 잠금 연장

`PATCH /api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock`

#### 인증

그 여행에 접근할 수 있는 지출 기록자 또는 여행 관리자만 요청할 수 있다. 현재 수정 잠금을 획득한 사용자여야 하며 같은 수정 작업의 잠금 토큰을 보내야 한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 지출 수정 작업의 유효 기간을 연장한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | [EXP-04 수정 잠금 획득](#exp-04-수정-잠금-획득) 응답의 `lockToken`. UUID 형식(8-4-4-4-12자리 16진수)이며 없거나 형식이 다르면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [LockExpiry](#lockexpiry)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [LockExpiry](#lockexpiry) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expiresAt": "2026-11-05T03:07:00Z"
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `EXPENSE_EDIT_LOCK_INVALID` | 현재 소유자와 토큰이 일치하지 않거나 잠금이 만료됨 |

#### 처리 규칙

서버는 요청자가 현재 잠금을 획득한 회원인지, 토큰이 현재 수정 작업과 같은지, 잠금이 만료되기 전인지 확인한다.
만료된 잠금의 연장을 요청하면 서버는 요청을 거절한다.
유효한 연장 요청이면 서버는 기존 만료 시각에 2분을 더한다.
같은 잠금에 연장 요청이 여러 번 도착하면 서버는 요청마다 2분을 더한다.
응답의 `expiresAt`은 그 요청을 반영한 뒤의 만료 시각이다.

### EXP-06 수정 잠금 해제

`DELETE /api/v1/trips/{tripId}/expenses/{expenseId}/edit-lock`

#### 인증

그 여행에 접근할 수 있는 지출 기록자 또는 여행 관리자만 요청할 수 있다. 현재 수정 잠금을 획득한 사용자여야 하며 같은 수정 작업의 잠금 토큰을 보내야 한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 지출 수정 작업을 종료하고 잠금을 해제한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | [EXP-04 수정 잠금 획득](#exp-04-수정-잠금-획득) 응답의 `lockToken`. UUID 형식(8-4-4-4-12자리 16진수)이며 없거나 형식이 다르면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `204 No Content`를 반환한다.
응답 Body는 없다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `EXPENSE_EDIT_LOCK_INVALID` | 다른 토큰이나 다른 회원의 만료되지 않은 잠금이 있음 |

#### 처리 규칙

요청한 회원의 잠금이고 토큰이 같으면 서버는 만료 여부와 관계없이 잠금을 해제한다.
지출이 정산에 포함돼 있어도 서버는 토큰이 맞는 잠금을 해제한다.
잠금이 이미 해제됐거나 만료됐으면 서버는 같은 요청을 다시 보낸 것으로 보고 `204 No Content`로 응답한다.
토큰이 다른 새 작업의 잠금이면 서버는 잠금을 해제하지 않는다.

### EXP-07 지출 수정

`PUT /api/v1/trips/{tripId}/expenses/{expenseId}`

#### 인증

그 여행에 접근할 수 있는 지출 기록자 또는 여행 관리자만 요청할 수 있다. 현재 수정 잠금을 획득한 사용자여야 하며 같은 수정 작업의 잠금 토큰을 보내야 한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 잠금으로 지출을 수정하고, 서버가 다시 계산한 부담액을 함께 저장한다.
앱은 수정 가능한 입력값 전체를 PUT으로 보내며, 서버는 요청 전체를 검증하고 지출 생성과 동일한 계산 기준을 적용한다.
생략한 필드를 기존 값으로 유지하는 PATCH 방식으로 처리하지 않는다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | [EXP-04 수정 잠금 획득](#exp-04-수정-잠금-획득) 응답의 `lockToken`. UUID 형식(8-4-4-4-12자리 16진수)이며 없거나 형식이 다르면 400. |

##### Body

Content-Type: `application/json`

요청 필드: [ExpenseInput](#expenseinput).

```json
{
  "name": "식사",
  "splitType": "EQUAL",
  "currency": "KRW",
  "paidDate": "2026-11-05",
  "paymentMethod": "CARD",
  "payerTripMemberId": "participant-example-a",
  "amount": "12000.00",
  "discountAmount": "0.00",
  "exchangeRate": "1.00",
  "exchangeRateSource": "MANUAL",
  "tripMemberIds": [
    "participant-example-a",
    "participant-example-b"
  ]
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [ExpenseDetail](#expensedetail)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDetail](#expensedetail) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseId": "expense-example-a",
    "name": "식사",
    "paidDate": "2026-11-05",
    "currency": "KRW",
    "amount": "12000.00",
    "payerTripMemberId": "participant-example-a",
    "settlementId": null,
    "isEditLocked": false,
    "tripId": "trip-example-a",
    "splitType": "EQUAL",
    "createdByTripMemberId": "participant-example-a",
    "paymentMethod": "CARD",
    "originalAmount": "12000.00",
    "discountAmount": "0.00",
    "exchangeRate": "1.00",
    "exchangeRateSource": "MANUAL",
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "amountKrw": "12000.00",
    "items": [],
    "shares": [
      {
        "tripMemberId": "participant-example-a",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      },
      {
        "tripMemberId": "participant-example-b",
        "amount": "6000.00",
        "amountKrw": "6000.00"
      }
    ]
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `X-Lock-Token`이 없거나 UUID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 400 | `COMMON_INVALID_REQUEST` | `splitType`에 맞지 않게 `tripMemberIds`나 `items`를 보냄 |
| 400 | `COMMON_INVALID_REQUEST` | `splitType`이 `EQUAL`인데 `discountAmount`가 0이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | 최소 단위보다 작은 금액, KRW 지출의 `1.00`이 아닌 환율, 품목 금액보다 큰 상품 할인, 정수부가 10자리를 넘는 할인 전 총액이나 원화 환산액 |
| 400 | `COMMON_INVALID_REQUEST` | `exchangeRateSource`가 `AUTO`인 외화 지출에 `exchangeRateProvider`나 `exchangeRateBaseDate`가 없음, 제공 기관이 공백뿐이거나 50자를 넘음, 기준일이 `paidDate`보다 늦거나 7일을 넘게 이름 |
| 400 | `COMMON_INVALID_REQUEST` | `exchangeRateSource`가 `MANUAL`이거나 원화 지출인데 `exchangeRateProvider`나 `exchangeRateBaseDate`를 보냄 |
| 400 | `EXPENSE_INVALID_SHARES` | 새로 지정한 결제자가 참여 중인 로그인 참여자가 아니거나, 부담자가 없거나 겹치거나 새로 지정한 부담자가 참여 중인 로그인 참여자나 비로그인 참여자가 아님 |
| 400 | `EXPENSE_AMOUNT_MISMATCH` | 품목별 지출에서 상품 할인 전 품목 금액의 합계가 `amount`에 상품 할인 합계와 `discountAmount`를 더한 할인 전 총액과 다름 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아니거나, 지출 기록자도 여행 관리자도 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이나 지출이 없거나 삭제됐거나, 지출이 이 여행의 지출이 아님 |
| 409 | `EXPENSE_EDIT_LOCK_INVALID` | 요청한 회원의 잠금이 아니거나, 토큰이 현재 수정 작업과 다르거나, 잠금이 없거나 만료됨 |
| 409 | `EXPENSE_PAYER_WITHDRAWN` | 결제자가 탈퇴한 지출임 |
| 409 | `EXPENSE_SETTLEMENT_LOCKED` | 지출이 준비 중이거나 발행된 정산에 포함돼 있음 |

#### 처리 규칙

입력 검증 오류와 수정 잠금 또는 정산 점유 충돌이 함께 해당하면 서버는 입력 검증 오류(`400`)를 먼저 반환한다. 근거: [Issue #141 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/141)
서버는 수정 잠금이 만료되지 않았고 지출이 정산 대상으로 잠기지 않았는지 다시 확인한다.
잠금을 얻은 뒤 결제자가 탈퇴했으면 서버는 수정을 저장하지 않는다.
서버는 지출, 품목과 부담액의 변경과 잠금 해제를 한 번에 반영하며, 하나라도 실패하면 모두 취소한다.
저장에 실패하면 서버는 기존 지출과 수정 잠금을 유지한다.

서버는 `exchangeRate`, `exchangeRateProvider`와 `exchangeRateBaseDate`를 [EXP-03 지출 생성](#exp-03-지출-생성)과 같은 기준으로 저장한다.

[EXP-02 지출 상세](#exp-02-지출-상세)의 `discountAmount`가 0이 아닌 전체 1/N 지출을 수정할 때도 앱은 `discountAmount`를 생략하거나 `0.00`으로 보낸다. 근거: [PR #187](https://github.com/JECT-Study/Billit-5th-Docs/pull/187)
수정에 성공하면 서버는 그 지출의 `discountAmount`를 `0.00`으로, `originalAmount`를 `amount`와 같은 값으로 저장한다.

서버는 새로 지정한 결제자와 부담자를 [EXP-03 지출 생성](#exp-03-지출-생성)과 같은 기준으로 검증한다.
수정 전 지출의 결제자를 결제자로, 부담자를 부담자로 다시 보내면 서버는 그 회원이 여행을 나갔거나 탈퇴했어도 거절하지 않는다.
품목별 지출이면 서버는 수정 전 지출의 부담자를 어느 품목의 부담자로 보내도 거절하지 않는다.
결제자와 부담자의 수정 기준은 [수정과 잠금](../policy/expense.md#수정과-잠금)을 따른다.

서버는 기존 품목, 품목별 부담자와 참여자별 부담액을 모두 삭제하고 요청대로 다시 저장한다. 근거: [Issue #88 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/88)
서버가 품목을 다시 저장하므로 `expenseItemId`는 수정할 때마다 바뀐다.

서버는 지출 수정에 `Idempotency-Key`를 쓰지 않는다. 근거: [Issue #88 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/88)
수정에 성공한 뒤 같은 토큰으로 다시 수정을 요청하면 서버는 잠금이 없으므로 `409 EXPENSE_EDIT_LOCK_INVALID`로 거절한다.
수정 응답을 받지 못하면 앱은 지출 상세를 다시 조회해 수정이 반영됐는지 확인한다.

### EXP-08 지출 삭제

`DELETE /api/v1/trips/{tripId}/expenses/{expenseId}`

#### 인증

그 여행에 접근할 수 있는 로그인 회원 중 이 지출을 기록한 회원 또는 여행 관리자만 요청할 수 있다. 결제자라는 이유만으로 삭제 권한을 주지는 않는다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지출을 삭제한다.
서버는 삭제한 지출을 [EXP-01 지출 목록](#exp-01-지출-목록)과 [EXP-02 지출 상세](#exp-02-지출-상세)에서 반환하지 않는다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseId` | String | 필수 | 없음 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `204 No Content`를 반환한다.
응답 Body는 없다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`나 `expenseId`가 숫자 ID 형식이 아님 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아니거나, 지출 기록자도 여행 관리자도 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됐거나, 지출이 없거나 이미 삭제됐거나 이 여행의 지출이 아님 |
| 409 | `EXPENSE_EDIT_LOCKED` | 만료되지 않은 수정 잠금이 있음. 요청한 회원의 잠금이어도 같음 |
| 409 | `EXPENSE_SETTLEMENT_LOCKED` | 지출이 준비 중이거나 발행된 정산에 포함돼 있음 |

#### 처리 규칙

만료된 정산 준비가 지출을 점유하면 서버는 그 준비를 정리한 뒤 삭제를 한 번 다시 시도한다. 근거: [Issue #146 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/146)
재시도할 때 유효한 수정 잠금이나 다른 정산의 점유가 남아 있으면 해당 충돌 오류를 반환한다.
요청한 회원이 획득한 수정 잠금이 유효해도 서버는 `409 EXPENSE_EDIT_LOCKED`로 거절한다. 근거: [Issue #89 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/89)
서버는 지출 삭제에 `X-Lock-Token`을 받지 않으므로 수정 잠금의 소유자를 구분하지 않는다.
회원이 수정 화면에서 지출을 삭제하면 앱은 삭제를 요청하기 전에 [EXP-06 수정 잠금 해제](#exp-06-수정-잠금-해제)로 수정 잠금을 해제한다.

이미 삭제한 지출을 다시 삭제하면 서버는 `404 COMMON_NOT_FOUND`를 반환한다. 근거: [Issue #89 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/89)
삭제 응답을 받지 못해 다시 보낸 요청에도 서버는 `404 COMMON_NOT_FOUND`를 반환한다.

삭제한 지출의 생성 고유키로 지출 생성을 다시 요청하면 서버는 [EXP-03 지출 생성](#exp-03-지출-생성)의 `409 EXPENSE_IDEMPOTENCY_KEY_REUSED`로 거절한다.

## 영수증 인식 API

### EXP-09 영수증 인식

`POST /api/v1/trips/{tripId}/receipt-recognitions`

#### 인증

여행 확정 후 로그인한 여행 참여자가 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

영수증 한 장에서 지출 입력값을 동기로 추출하고, 같은 HTTP 요청의 응답으로 사용자가 확인하고 수정할 인식 결과를 반환한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Part

Content-Type: `multipart/form-data`

| Part | Content-Type | 필수 | 규칙 |
| --- | --- | --- | --- |
| `image` | `image/jpeg`, `image/png`, `image/heic`, `image/webp` | 필수 | 이미지 1개. 최대 15 MiB(15,728,640바이트). Part의 Content-Type과 파일 내용의 형식이 같아야 한다. |
| `request` | `application/json` | 필수 | 분배 방식(`splitType`)을 전달한다. 정의하지 않은 필드가 있으면 400. |

요청 전체는 최대 16 MiB다.

JSON Part `request`의 필드:

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `splitType` | String | 필수 | 없음 | `EQUAL`은 전체 1/N, `BY_ITEM`은 품목별 분배다. |

```json
{
  "splitType": "EQUAL"
}
```

#### 성공 응답

인식 처리에 성공하면 HTTP `200 OK`로 결과를 반환한다.

공통 응답의 `data`는 [RecognitionResult](#recognitionresult)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [RecognitionResult](#recognitionresult) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "name": "식사",
    "paidDate": "2026-11-05",
    "currency": "KRW",
    "amount": "12000.00",
    "discountAmount": null,
    "items": []
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 400 | `EXPENSE_NOT_RECEIPT` | 인식 서비스가 이미지를 영수증이 아니라고 판단함 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 403 | `EXPENSE_RECEIPT_CONSENT_REQUIRED` | 회원이 영수증 인식을 위한 개인정보 국외 이전에 동의하지 않았거나 동의를 철회함 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `EXPENSE_TRIP_NOT_CONFIRMED` | 확정 전 여행 |
| 413 | `EXPENSE_RECEIPT_TOO_LARGE` | 이미지가 15 MiB를 넘거나 요청 전체가 16 MiB를 넘음. 서버 앞단에서 먼저 거절하면 응답 Body 없이 413이 올 수 있음 |
| 415 | `EXPENSE_RECEIPT_UNSUPPORTED` | `image` Part의 Content-Type이 JPEG, PNG, HEIC, WebP가 아니거나 파일 내용이 그 형식이 아니거나 비어 있음 |
| 415 | `COMMON_UNSUPPORTED_MEDIA_TYPE` | 요청이 `multipart/form-data`가 아니거나 `request` Part의 Content-Type이 `application/json`이 아님 |
| 503 | `EXPENSE_RECOGNITION_UNAVAILABLE` | 인식 기능이 꺼져 있거나 외부 인식 서비스의 장애, 시간 초과, 오류 응답이나 해석할 수 없는 응답으로 인식을 마치지 못함. 서버 앞단의 동시 요청 수를 넘었을 때도 같음 |

#### 처리 규칙

서버는 이미지를 처리하기 전에 요청한 회원의 국외 이전 동의를 확인한다. 동의하지 않았거나 철회했으면 서버는 이미지를 외부 인식 서비스로 보내지 않고 `403 EXPENSE_RECEIPT_CONSENT_REQUIRED`를 반환한다. 동의는 [선택 동의 API](user.md#user-09-선택-동의-변경)로 바꾼다.
서버는 인식만으로 지출을 저장하지 않는다.
인식에 실패하면 회원은 다시 시도하거나 직접 입력할 수 있다.
서버는 작업을 접수한 뒤 따로 조회하는 비동기 방식을 쓰지 않는다.
외부 인식 서비스의 모델 하나가 실패하면 서버는 다음 모델로 한 번씩 호출하므로, 응답이 최대 약 50초 걸릴 수 있다.
서버는 응답에 카드번호, 카드 승인번호, 영수증 번호, 카드사, 가맹점 사업자번호, 주소와 전화번호를 넣지 않는다.
서버는 원본 이미지를 저장하지 않으며, 이미지 처리와 시간 제한 기준은 [지출 설계](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/expense.md#영수증-이미지-처리)를 따른다.

`splitType`이 `EQUAL`이면 서버는 `items`를 빈 배열로, `discountAmount`를 `null`로 반환한다.
`splitType`이 `BY_ITEM`이면 서버는 인식한 품목과 품목별 할인을 그대로 반환한다.
통화가 KRW, JPY, USD, EUR, CNY가 아니면 서버는 `currency`를 `null`로 반환한다.
금액이 0 미만이거나 정수부가 10자리를 넘거나 소수점 이하가 2자리를 넘으면 서버는 그 금액을 `null`로 반환한다.

일부 필드를 인식하지 못해도 서버는 인식한 부분 결과를 `200 OK`로 반환한다.
서버는 인식하지 못한 단일 필드와 품목의 필드를 `null`로 반환한다.
인식한 품목이 없으면 서버는 `items`를 빈 배열로 반환한다.
서버는 인식하지 못한 값을 0이나 임의의 값으로 채우지 않는다.
회원은 인식 결과를 검수하고 빠진 값을 채운 뒤 따로 지출 저장을 요청한다.

인식을 마쳤지만 아무 필드도 인식하지 못하면 서버는 빈 결과를 `200 OK`로 반환한다.
빈 결과이면 서버는 단일 필드를 모두 `null`로, `items`를 빈 배열로 반환하며 `data` 자체는 `null`로 반환하지 않는다.
외부 인식 서비스의 장애나 시간 초과로 처리를 마치지 못하면 서버는 빈 인식 결과로 대신 응답하지 않는다.

다음은 빈 인식 결과의 예시다.

```json
{
  "data": {
    "name": null,
    "paidDate": null,
    "currency": null,
    "amount": null,
    "discountAmount": null,
    "items": []
  }
}
```

## 지출 임시저장본 API

### EXP-10 지출 임시저장본 생성

`POST /api/v1/trips/{tripId}/expense-drafts`

#### 인증

여행 확정 후 로그인한 여행 참여자가 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

회원이 `임시저장`으로 저장하는 지출 입력값을 새 지출 임시저장본으로 저장한다.
지출 임시저장본은 지출이 아니므로 서버는 [EXP-01 지출 목록](#exp-01-지출-목록)과 정산에 넣지 않는다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `Idempotency-Key` | String | 필수 | 없음 | UUID 형식(8-4-4-4-12자리 16진수)의 지출 임시저장본 생성 고유키. 앱은 새 지출 임시저장본을 만드는 임시 저장 시도마다 새 키를 만들고, 응답을 받지 못해 같은 임시 저장을 다시 보낼 때만 같은 키를 사용한다. 없거나 형식이 다르면 400. |

##### Body

Content-Type: `application/json`

요청 필드: [ExpenseDraftInput](#expensedraftinput).

```json
{
  "name": "식사",
  "splitType": "EQUAL",
  "currency": "USD",
  "paidDate": "2026-11-05",
  "amount": "88.00"
}
```

#### 성공 응답

HTTP `201 Created`와 생성한 지출 임시저장본의 주소(`/api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}`)를 담은 `Location` 헤더를 반환한다.

공통 응답의 `data`는 [ExpenseDraft](#expensedraft)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDraft](#expensedraft) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseDraftId": "expense-draft-example-a",
    "tripId": "trip-example-a",
    "name": "식사",
    "splitType": "EQUAL",
    "currency": "USD",
    "paidDate": "2026-11-05",
    "paymentMethod": null,
    "payerTripMemberId": null,
    "amount": "88.00",
    "discountAmount": null,
    "exchangeRate": null,
    "exchangeRateSource": null,
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "tripMemberIds": [],
    "items": [],
    "savedAt": "2026-11-05T03:00:00Z"
  }
}
```

같은 회원이 같은 여행에서 같은 고유키로 다시 요청해도 서버는 처음과 같이 `201 Created`와 `Location`을 반환한다.
이때 `data`에는 처음 만든 지출 임시저장본의 현재 저장값을 담는다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`가 숫자 ID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | `Idempotency-Key`가 없거나 UUID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | `name`이 없거나 null이거나 공백뿐이거나 20자를 넘음 |
| 400 | `COMMON_INVALID_REQUEST` | 보낸 값의 형식이나 범위가 [ExpenseDraftInput](#expensedraftinput)의 규칙과 다름 |
| 400 | `COMMON_INVALID_REQUEST` | 정의하지 않은 필드를 보냄 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | 요청을 처리하는 동안 회원이 탈퇴함 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됨 |
| 409 | `EXPENSE_TRIP_NOT_CONFIRMED` | 여행 확정 전에 지출 임시저장본을 저장하려 함 |
| 409 | `EXPENSE_IDEMPOTENCY_KEY_REUSED` | 다른 회원이나 다른 여행의 지출 임시저장본 생성에 이미 사용한 고유키이거나, 같은 키의 동시 요청이 저장한 지출 임시저장본이 응답 전에 삭제됨 |

#### 처리 규칙

서버는 지출 임시저장본을 요청한 회원의 것으로 저장한다.
서버는 `name`과 보낸 값 각각의 형식과 범위만 검증한다.
서버는 지출 임시저장본을 저장할 때 다음 지출 저장 조건을 검증하지 않는다.

- `splitType`과 `tripMemberIds`, `items`의 조합
- 결제 통화의 최소 단위와 KRW 지출의 환율
- 품목 금액의 합계와 할인액의 크기
- `exchangeRateSource`와 `exchangeRateProvider`, `exchangeRateBaseDate`의 조합
- 결제자와 부담자의 참여 상태, 부담자의 최소 인원과 중복

서버는 이 조건을 [EXP-03 지출 생성](#exp-03-지출-생성)에서 검증한다.
서버는 `payerTripMemberId`와 `tripMemberIds`가 이 여행의 참여자인지 확인하지 않고 받은 값을 저장한다.
서버는 지출 임시저장본의 부담액과 원화 환산액을 계산하지 않는다.
서버는 `splitType`을 생략했거나 null로 받으면 `EQUAL`로 저장한다.
서버는 생략했거나 null로 받은 나머지 단일 필드를 null로, 배열 필드를 빈 배열로 저장한다.

앱은 생성 응답의 `expenseDraftId`를 그 입력 화면에 연결한다.
연결한 지출 임시저장본이 있는 입력을 다시 임시 저장하면 앱은 [EXP-13 지출 임시저장본 수정](#exp-13-지출-임시저장본-수정)을 요청한다.
앱이 입력 중인 값을 기기에 저장할 때는 연결한 `expenseDraftId`도 함께 저장한다.

서버는 요청 본문의 형식, 여행과 참여 여부를 확인한 뒤 고유키를 조회한다.
서버는 여행 확정 여부를 고유키 조회 뒤에 확인한다.
같은 회원이 같은 여행에서 같은 고유키로 다시 보낸 요청이면 서버는 새 지출 임시저장본을 만들지 않고 처음 만든 지출 임시저장본을 반환한다.
서버는 같은 고유키로 보낸 요청의 본문을 처음 요청과 비교하지 않는다.
같은 고유키의 요청이 동시에 오면 서버는 지출 임시저장본을 하나만 저장하고 모든 요청에 그 지출 임시저장본을 반환한다.
서버는 지출 임시저장본을 삭제하면 그 고유키도 함께 지운다.
삭제한 지출 임시저장본의 고유키로 다시 요청하면 서버는 새 지출 임시저장본을 만든다.
서버는 지출 임시저장본 생성 고유키를 [EXP-03 지출 생성](#exp-03-지출-생성)의 고유키와 대조하지 않는다.

서버는 회원이 저장하는 지출 임시저장본의 수를 제한하지 않는다.
서버는 영수증 이미지와 [EXP-09 영수증 인식](#exp-09-영수증-인식)이 응답에서 뺀 결제 정보를 받는 필드를 두지 않는다.
저장 구조와 고유키의 처리 기준은 [지출 설계서](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/expense.md#지출-임시저장본)를 따른다.

### EXP-11 지출 임시저장본 목록

`GET /api/v1/trips/{tripId}/expense-drafts`

#### 인증

로그인한 회원 중 그 여행에 참여 중인 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

요청한 회원이 이 여행에 저장한 지출 임시저장본 목록을 조회한다.
앱은 지출 입력 화면의 `임시저장 불러오기`와 여행 화면의 `임시저장 목록`에 이 API를 쓴다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Query Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `page` | Integer | 선택 | 0 | 0 이상. 다음 페이지는 현재 page+1. |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[ExpenseDraftSummary](#expensedraftsummary)&gt;이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | Array&lt;[ExpenseDraftSummary](#expensedraftsummary)&gt; | 아니요 | 항상 | 이 API의 처리 결과. |

응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "expenseDraftId": "expense-draft-example-a",
      "tripId": "trip-example-a",
      "tripName": "도쿄 우정 여행",
      "name": "식사",
      "amount": "88.00",
      "currency": "USD",
      "savedAt": "2026-11-05T03:00:00Z"
    }
  ],
  "page": {
    "page": 0,
    "size": 20,
    "totalElements": 1,
    "hasNext": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`가 숫자 ID 형식이 아니거나 `page`, `size`가 범위 밖임 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됨 |

#### 처리 규칙

서버는 요청한 회원이 저장한 지출 임시저장본만 반환한다.
요청한 회원이 여행 관리자여도 서버는 다른 참여자의 지출 임시저장본을 반환하지 않는다.
서버는 임시 저장 일시(`savedAt`)가 늦은 지출 임시저장본부터, 일시가 같으면 지출 임시저장본 ID가 큰 지출 임시저장본부터 반환한다.
정렬 기준은 고정이며 요청으로 바꿀 수 없다.
페이지 적용과 마지막 페이지를 넘는 요청의 응답은 [Page](common.md#page)를 따른다.
확정 전 여행에는 지출 임시저장본이 없으므로 서버는 빈 목록을 반환한다.

### EXP-12 지출 임시저장본 상세

`GET /api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}`

#### 인증

로그인한 회원 중 그 여행에 참여 중이고 이 지출 임시저장본을 저장한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지출 입력 화면에 채울 지출 임시저장본의 저장값을 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseDraftId` | String | 필수 | 없음 | 지출 임시저장본 ID. 요청한 회원이 이 여행에 저장한 지출 임시저장본이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [ExpenseDraft](#expensedraft)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDraft](#expensedraft) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseDraftId": "expense-draft-example-a",
    "tripId": "trip-example-a",
    "name": "식사",
    "splitType": "EQUAL",
    "currency": "USD",
    "paidDate": "2026-11-05",
    "paymentMethod": null,
    "payerTripMemberId": null,
    "amount": "88.00",
    "discountAmount": null,
    "exchangeRate": null,
    "exchangeRateSource": null,
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "tripMemberIds": [],
    "items": [],
    "savedAt": "2026-11-05T03:00:00Z"
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`나 `expenseDraftId`가 숫자 ID 형식이 아님 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됐거나, 지출 임시저장본이 없거나 요청한 회원이 이 여행에 저장한 지출 임시저장본이 아님 |

#### 처리 규칙

다른 회원의 지출 임시저장본 ID를 받으면 서버는 지출 임시저장본이 있는지 알리지 않고 `404 COMMON_NOT_FOUND`를 반환한다.
서버는 `items`와 `tripMemberIds`를 저장 요청에서 받은 순서대로 반환한다.
지출 임시저장본에 저장한 참여자가 여행을 나가거나 탈퇴해도 서버는 저장한 참여자 ID를 바꾸지 않고 반환한다.
앱은 불러온 결제자와 부담자 중 지금 지정할 수 없는 참여자를 빼고 입력 화면에 채운다.
서버는 결제자와 부담자를 지정할 수 있는지 [EXP-03 지출 생성](#exp-03-지출-생성)에서 검증한다.

### EXP-13 지출 임시저장본 수정

`PUT /api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}`

#### 인증

로그인한 회원 중 그 여행에 참여 중이고 이 지출 임시저장본을 저장한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

회원이 불러왔거나 같은 입력 화면에서 저장한 지출 임시저장본을 다시 임시 저장할 때 저장값 전체를 바꾼다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseDraftId` | String | 필수 | 없음 | 지출 임시저장본 ID. 요청한 회원이 이 여행에 저장한 지출 임시저장본이어야 한다. |

##### Body

Content-Type: `application/json`

요청 필드: [ExpenseDraftInput](#expensedraftinput).

```json
{
  "name": "저녁 식사",
  "splitType": "BY_ITEM",
  "currency": "USD",
  "paidDate": "2026-11-05",
  "paymentMethod": "CASH",
  "payerTripMemberId": "participant-example-a",
  "amount": "88.00",
  "exchangeRate": "1400.00",
  "exchangeRateSource": "MANUAL",
  "items": [
    {
      "name": "파스타",
      "amount": "30.00"
    },
    {
      "amount": "58.00",
      "tripMemberIds": [
        "participant-example-a"
      ]
    }
  ]
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [ExpenseDraft](#expensedraft)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ExpenseDraft](#expensedraft) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "expenseDraftId": "expense-draft-example-a",
    "tripId": "trip-example-a",
    "name": "저녁 식사",
    "splitType": "BY_ITEM",
    "currency": "USD",
    "paidDate": "2026-11-05",
    "paymentMethod": "CASH",
    "payerTripMemberId": "participant-example-a",
    "amount": "88.00",
    "discountAmount": null,
    "exchangeRate": "1400.00",
    "exchangeRateSource": "MANUAL",
    "exchangeRateProvider": null,
    "exchangeRateBaseDate": null,
    "tripMemberIds": [],
    "items": [
      {
        "name": "파스타",
        "amount": "30.00",
        "discountAmount": null,
        "tripMemberIds": []
      },
      {
        "name": null,
        "amount": "58.00",
        "discountAmount": null,
        "tripMemberIds": [
          "participant-example-a"
        ]
      }
    ],
    "savedAt": "2026-11-05T04:10:00Z"
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`나 `expenseDraftId`가 숫자 ID 형식이 아님 |
| 400 | `COMMON_INVALID_REQUEST` | `name`이 없거나 null이거나 공백뿐이거나 20자를 넘음 |
| 400 | `COMMON_INVALID_REQUEST` | 보낸 값의 형식이나 범위가 [ExpenseDraftInput](#expensedraftinput)의 규칙과 다름 |
| 400 | `COMMON_INVALID_REQUEST` | 정의하지 않은 필드를 보냄 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됐거나, 지출 임시저장본이 없거나 요청한 회원이 이 여행에 저장한 지출 임시저장본이 아님 |

#### 처리 규칙

서버는 지출 임시저장본의 저장값 전체를 요청 값으로 바꾼다.
요청에서 생략한 필드에 서버는 기존 값을 남기지 않고 [EXP-10 지출 임시저장본 생성](#exp-10-지출-임시저장본-생성)과 같은 값을 저장한다.
검증 기준은 [EXP-10 지출 임시저장본 생성](#exp-10-지출-임시저장본-생성)과 같다.
서버는 `savedAt`을 수정을 처리한 시각으로 바꾼다.

서버는 지출 임시저장본에 수정 잠금을 두지 않는다.
같은 지출 임시저장본의 수정 요청이 겹치면 서버는 마지막에 처리한 요청의 값을 남긴다.
이미 삭제된 지출 임시저장본이면 서버는 새 지출 임시저장본을 만들지 않고 `404 COMMON_NOT_FOUND`를 반환한다.
`404`를 받으면 앱은 그 입력과 지출 임시저장본의 연결을 끊고 새 고유키로 [EXP-10 지출 임시저장본 생성](#exp-10-지출-임시저장본-생성)을 요청한다.

### EXP-14 지출 임시저장본 삭제

`DELETE /api/v1/trips/{tripId}/expense-drafts/{expenseDraftId}`

#### 인증

로그인한 회원 중 그 여행에 참여 중이고 이 지출 임시저장본을 저장한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지출 임시저장본을 삭제한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `expenseDraftId` | String | 필수 | 없음 | 지출 임시저장본 ID. 요청한 회원이 이 여행에 저장한 지출 임시저장본이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `204 No Content`를 반환한다.
응답 Body는 없다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `tripId`나 `expenseDraftId`가 숫자 ID 형식이 아님 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 요청한 회원이 이 여행에 참여 중이 아님 |
| 404 | `COMMON_NOT_FOUND` | 여행이 없거나 삭제됐거나, 지출 임시저장본이 없거나 요청한 회원이 이 여행에 저장한 지출 임시저장본이 아님 |

#### 처리 규칙

서버는 지출 임시저장본을 바로 삭제하며 삭제한 지출 임시저장본을 복구하지 않는다.
이미 삭제한 지출 임시저장본을 다시 삭제하면 서버는 `404 COMMON_NOT_FOUND`를 반환한다.
삭제 응답을 받지 못해 다시 보낸 요청에도 서버는 `404 COMMON_NOT_FOUND`를 반환한다.
지출을 등록할 때의 지출 임시저장본 삭제는 [EXP-03 지출 생성](#exp-03-지출-생성)의 `expenseDraftId`를 따른다.

### EXP-15 내 지출 임시저장본 목록

`GET /api/v1/me/expense-drafts`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

내 공간의 `내 지출 임시저장`에 표시할 본인의 지출 임시저장본 목록을 여러 여행에 걸쳐 조회한다.

#### 요청

##### Query Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `page` | Integer | 선택 | 0 | 0 이상. 다음 페이지는 현재 page+1. |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[ExpenseDraftSummary](#expensedraftsummary)&gt;이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | Array&lt;[ExpenseDraftSummary](#expensedraftsummary)&gt; | 아니요 | 항상 | 이 API의 처리 결과. |

응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "expenseDraftId": "expense-draft-example-c",
      "tripId": "trip-example-b",
      "tripName": "제주 가족 여행",
      "name": "렌터카",
      "amount": null,
      "currency": "KRW",
      "savedAt": "2026-11-12T09:30:00Z"
    },
    {
      "expenseDraftId": "expense-draft-example-b",
      "tripId": "trip-example-a",
      "tripName": "도쿄 우정 여행",
      "name": "저녁 식사",
      "amount": "88.00",
      "currency": "USD",
      "savedAt": "2026-11-05T04:10:00Z"
    },
    {
      "expenseDraftId": "expense-draft-example-a",
      "tripId": "trip-example-a",
      "tripName": "도쿄 우정 여행",
      "name": "식사",
      "amount": "88.00",
      "currency": "USD",
      "savedAt": "2026-11-05T03:00:00Z"
    }
  ],
  "page": {
    "page": 0,
    "size": 20,
    "totalElements": 3,
    "hasNext": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | `page`나 `size`가 범위 밖임 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 요청한 회원이 참여 중인 모든 여행의 본인 지출 임시저장본을 한 목록으로 반환한다.
서버는 같은 여행의 지출 임시저장본이 이어지도록 최근에 만든 여행의 지출 임시저장본부터 반환한다.
만든 시각이 같으면 서버는 여행 ID가 큰 여행의 지출 임시저장본을 먼저 둔다.
여행의 순서는 [TRIP-01 내 여행 목록](trip.md#trip-01-내-여행-목록)과 같다.
같은 여행 안에서 서버는 임시 저장 일시(`savedAt`)가 늦은 지출 임시저장본부터, 일시가 같으면 지출 임시저장본 ID가 큰 지출 임시저장본부터 반환한다.
정렬 기준은 고정이며 요청으로 바꿀 수 없다.
서버는 지출 임시저장본을 여행별 묶음으로 나누지 않으며, 앱이 `tripId`와 `tripName`으로 묶어 표시한다.
페이지 적용과 마지막 페이지를 넘는 요청의 응답은 [Page](common.md#page)를 따른다.
삭제된 여행과 요청한 회원이 나간 여행의 지출 임시저장본은 삭제되므로 서버는 이 목록에 반환하지 않는다.
지출 임시저장본이 없으면 서버는 빈 목록을 반환한다.

## 공통 모델

요청 모델은 필수 여부와 기본값을, 응답 모델은 nullable과 포함 조건을 구분한다. 조건부 요청 필드는 예시에 사용한 조건을 만족할 때만 포함한다. 배열 원소는 링크한 모델을 따른다.

### ExpenseSummary

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseId` | String | 아니요 | 항상 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |
| `name` | String | 아니요 | 항상 | 지출명. 말줄임은 표시 시 처리한다. |
| `paidDate` | String | 아니요 | 항상 | YYYY-MM-DD. 사용자가 입력한 현지 결제 날짜. UTC 변환 없음. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 할인 후 결제액. 소수점 이하 2자리 문자열로 전달한다. |
| `payerTripMemberId` | String | 아니요 | 항상 | 실제 결제자의 여행 참여자 ID. 같은 여행의 회원 참여자만 지정할 수 있다. |
| `settlementId` | String | 예 | 항상 | 이 지출을 정산 대상으로 잠근 정산 ID. 준비 중이거나 발행된 정산을 포함한다. 현재 연결된 정산이 없으면 null. |
| `isEditLocked` | Boolean | 아니요 | 항상 | 응답 시점의 유효 수정 잠금 여부. |

### ExpenseDetail

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseId` | String | 아니요 | 항상 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |
| `name` | String | 아니요 | 항상 | 지출명. 말줄임은 표시 시 처리한다. |
| `paidDate` | String | 아니요 | 항상 | YYYY-MM-DD. 사용자가 입력한 현지 결제 날짜. UTC 변환 없음. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 할인 후 결제액. 소수점 이하 2자리 문자열로 전달한다. |
| `payerTripMemberId` | String | 아니요 | 항상 | 실제 결제자의 여행 참여자 ID. 같은 여행의 회원 참여자만 지정할 수 있다. |
| `settlementId` | String | 예 | 항상 | 이 지출을 정산 대상으로 잠근 정산 ID. 준비 중이거나 발행된 정산을 포함한다. 현재 연결된 정산이 없으면 null. |
| `isEditLocked` | Boolean | 아니요 | 항상 | 응답 시점의 유효 수정 잠금 여부. |
| `tripId` | String | 아니요 | 항상 | 여행 ID. 문자열로 전달한다. |
| `splitType` | String | 아니요 | 항상 | `EQUAL`은 전체 1/N, `BY_ITEM`은 품목별 분배다. |
| `createdByTripMemberId` | String | 아니요 | 항상 | 지출을 등록한 회원의 여행 참여자 ID. 실제 결제자와 다를 수 있다. |
| `paymentMethod` | String | 아니요 | 항상 | `CARD`는 일반 카드, `CASH`는 현금, `TRAVEL_CARD`는 트래블 카드다. |
| `originalAmount` | String | 아니요 | 항상 | 할인 전 총액. 소수점 이하 2자리 문자열로 전달한다. 전체 1/N이면 `amount`와 같다. 전체 1/N의 전체 할인을 거절하기 전에 저장한 지출이면 서버는 저장한 값을 반환한다. |
| `discountAmount` | String | 아니요 | 항상 | 전체 할인액. 소수점 이하 2자리 문자열로 전달한다. 전체 1/N이면 `0.00`이다. 전체 1/N의 전체 할인을 거절하기 전에 저장한 지출이면 서버는 저장한 값을 반환한다. |
| `exchangeRate` | String | 아니요 | 항상 | 외화 1단위당 원화 금액, 0보다 큼. 소수점 이하 2자리 문자열로 전달한다. |
| `exchangeRateSource` | String | 아니요 | 항상 | `AUTO`, `MANUAL` 중 하나. AUTO는 API에서 가져온 환율, MANUAL은 개인 기록 또는 직접 입력한 환율이다. 제공 기관은 exchangeRateProvider로 구분한다. |
| `exchangeRateProvider` | String | 예 | 항상 | API 환율을 고시한 기관. `ECB`는 유럽중앙은행이다. 직접 입력한 환율이거나 원화 지출이면 null. |
| `exchangeRateBaseDate` | String | 예 | 항상 | YYYY-MM-DD. API 환율의 실제 기준일로 `paidDate`와 다를 수 있다. 직접 입력한 환율이거나 원화 지출이면 null. |
| `amountKrw` | String | 아니요 | 항상 | 원화 환산 결제액. 1원 단위이며 소수 부분이 `.00`인 소수점 이하 2자리 문자열로 전달한다. |
| `items` | Array&lt;[ExpenseItem](#expenseitem)&gt; | 아니요 | 항상 | 품목별 저장 내역을 `sortOrder` 오름차순으로 담음. EQUAL이면 빈 배열. |
| `shares` | Array&lt;[Share](#share)&gt; | 아니요 | 항상 | 참여자별 최종 부담액을 여행 참여자 ID 오름차순으로 담음. 부담액 합계는 `amount`, 원화 부담액 합계는 `amountKrw`와 같음. |

### ExpenseItem

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseItemId` | String | 아니요 | 항상 | 지출 품목 ID. 그 지출에 속한 품목을 구분한다. 지출을 수정할 때마다 바뀐다. |
| `name` | String | 예 | 항상 | 품목명. 미입력이면 null. |
| `originalName` | String | 예 | 항상 | 영수증에 적힌 품목 원문 이름. 없으면 null. |
| `amount` | String | 아니요 | 항상 | 상품 할인 전 품목 금액. 소수점 이하 2자리 문자열로 전달한다. |
| `discountAmount` | String | 아니요 | 항상 | 그 품목 할인액. 소수점 이하 2자리 문자열로 전달한다. |
| `sortOrder` | Integer | 아니요 | 항상 | 0부터 시작하는 표시 순서. 서버가 요청한 품목 순서대로 매긴다. |
| `tripMemberIds` | Array&lt;String&gt; | 아니요 | 항상 | 품목 부담자의 여행 참여자 ID. ID 오름차순. |

### Share

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |
| `amount` | String | 아니요 | 항상 | 결제 통화 기준 최종 부담액. 소수점 이하 2자리 문자열로 전달한다. |
| `amountKrw` | String | 아니요 | 항상 | 원화 환산 부담액. 1원 단위이며 소수 부분이 `.00`인 소수점 이하 2자리 문자열로 전달한다. |

### ExpenseInput

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `name` | String | 필수 | 없음 | 지출명. 1~20자이며 공백이 아닌 문자를 하나 이상 포함한다. |
| `splitType` | String | 필수 | 없음 | `EQUAL`은 전체 1/N, `BY_ITEM`은 품목별 분배다. |
| `currency` | String | 필수 | 없음 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `paidDate` | String | 필수 | 없음 | YYYY-MM-DD. 사용자가 입력한 현지 결제 날짜. 시각은 수집하지 않으며 UTC 변환 없음. |
| `paymentMethod` | String | 필수 | 없음 | `CARD`는 일반 카드, `CASH`는 현금, `TRAVEL_CARD`는 트래블 카드다. |
| `payerTripMemberId` | String | 필수 | 없음 | 실제 결제자의 여행 참여자 ID. 이 여행에 참여 중인 로그인 참여자만 지정할 수 있다. 지출 수정의 예외는 [EXP-07 지출 수정](#exp-07-지출-수정)의 처리 규칙을 따른다. |
| `amount` | String | 필수 | 없음 | 할인 후 결제액. 상품 할인과 전체 할인을 모두 적용한 뒤 실제로 결제한 총액이며 세금과 봉사료를 포함한다. 0 이상이고 정수부 10자리 이하인 소수점 이하 2자리 문자열. 결제 통화의 최소 단위보다 작은 소수는 받지 않으며 KRW와 JPY는 소수 부분이 `.00`이어야 한다. 할인 전 총액은 서버가 이 값과 할인액으로 계산한다. |
| `discountAmount` | String | 선택 | "0.00" | 전체 할인액. 형식은 `amount`와 같다. null은 보낼 수 없다. splitType=EQUAL이면 생략하거나 `0.00`을 보낸다. EQUAL에서 값이 0이 아니면 400. |
| `exchangeRate` | String | 필수 | 없음 | 결제 통화 1단위의 원화 금액. 0보다 크고 정수부 10자리 이하인 소수점 이하 2자리 문자열. KRW 지출은 `1.00`이어야 한다. |
| `exchangeRateSource` | String | 필수 | 없음 | `AUTO`, `MANUAL` 중 하나. `AUTO`는 FX-03이 반환한 환율을 고치지 않고 쓴 경우이고, 환율을 직접 수정했으면 `MANUAL`을 보낸다. |
| `exchangeRateProvider` | String | 조건부 | 없음 | 외화 지출의 `exchangeRateSource`가 `AUTO`이면 필수이며 FX-03 응답의 `provider`를 그대로 보낸다. 공백뿐이거나 50자를 넘으면 400. `MANUAL`이거나 원화 지출이면 보낼 수 없고, 보내면 400. |
| `exchangeRateBaseDate` | String | 조건부 | 없음 | 외화 지출의 `exchangeRateSource`가 `AUTO`이면 필수이며 FX-03 응답의 `baseDate`를 그대로 보낸다. YYYY-MM-DD이고 `paidDate`보다 늦거나 7일을 넘게 이르면 400. `MANUAL`이거나 원화 지출이면 보낼 수 없고, 보내면 400. |
| `tripMemberIds` | Array&lt;String&gt; | 조건부 | 없음 | splitType=EQUAL이면 필수이며 1명 이상이고 겹칠 수 없다. 이 여행에 참여 중인 로그인 참여자나 비로그인 참여자만 지정할 수 있다. 지출 수정의 예외는 [EXP-07 지출 수정](#exp-07-지출-수정)의 처리 규칙을 따른다. BY_ITEM이면 보낼 수 없고, 보내면 400. |
| `items` | Array&lt;[ExpenseItemInput](#expenseiteminput)&gt; | 조건부 | 없음 | splitType=BY_ITEM이면 필수이며 1개 이상. 보낸 순서대로 표시 순서를 매긴다. EQUAL이면 보낼 수 없고, 보내면 400. |

### ExpenseItemInput

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `name` | String | 선택 | 없음 | 품목명. 1~50자이며 공백이 아닌 문자를 하나 이상 포함한다. 생략하거나 null이면 이름 없는 품목이다. |
| `originalName` | String | 선택 | 없음 | 영수증에 적힌 품목 원문 이름. 1~100자이며 공백이 아닌 문자를 하나 이상 포함한다. 생략하거나 null이면 원문 이름이 없는 품목이다. |
| `amount` | String | 필수 | 없음 | 상품 할인 전 품목 금액. 형식은 [ExpenseInput](#expenseinput)의 `amount`와 같다. |
| `discountAmount` | String | 필수 | 없음 | 이 품목에만 적용하는 상품 할인액. 형식은 `amount`와 같고 `amount`보다 클 수 없다. |
| `tripMemberIds` | Array&lt;String&gt; | 필수 | 없음 | 품목 부담자의 여행 참여자 ID. 1명 이상이고 겹칠 수 없으며, 이 여행에 참여 중인 로그인 참여자나 비로그인 참여자만 지정할 수 있다. 지출 수정의 예외는 [EXP-07 지출 수정](#exp-07-지출-수정)의 처리 규칙을 따른다. |

### EditLock

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `lockToken` | String | 아니요 | 항상 | 현재 수정 작업의 UUID 잠금 토큰. 다음 수정, 연장과 해제 요청의 `X-Lock-Token`으로 보낸다. |
| `expiresAt` | String | 아니요 | 항상 | ISO 8601 UTC. 수정 잠금 획득 시각에 5분을 더하고 초 단위로 내린 만료 시각. 이 시각부터 잠금은 유효하지 않다. |

### LockExpiry

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expiresAt` | String | 아니요 | 항상 | ISO 8601 UTC. 기존 만료 시각에 2분을 더한 만료 시각. 이 시각부터 잠금은 유효하지 않다. |

### RecognitionResult

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `name` | String | 예 | 항상 | 지출명으로 쓸 가맹점 이름. 알파벳 이름은 원문 그대로, 한국에 알려진 브랜드는 한국에서 쓰는 이름, 그 밖의 이름은 현지 발음을 한글로 적으며 최대 20자다. 옮기지 못하면 원문이다. 인식하지 못하면 null. 사용자 확인과 수정 전 데이터다. |
| `paidDate` | String | 예 | 항상 | YYYY-MM-DD. 영수증의 현지 결제 날짜. 인식 실패 시 null. 시각은 반환하지 않음. |
| `currency` | String | 예 | 항상 | KRW, JPY, USD, EUR, CNY 중 하나. 인식하지 못했거나 그 밖의 통화면 null. |
| `amount` | String | 예 | 항상 | 소수점 이하 2자리 할인 후 결제액. 상품 할인과 전체 할인을 모두 적용한 뒤 실제로 결제한 총액이며 세금과 봉사료를 포함한다. [ExpenseInput](#expenseinput)의 `amount`와 같은 뜻이다. 인식 실패 시 null. |
| `discountAmount` | String | 예 | 항상 | 전체 할인액. `splitType`이 `EQUAL`이거나, 할인이 없거나 인식하지 못하면 null. |
| `items` | Array&lt;[RecognizedItem](#recognizeditem)&gt; | 아니요 | 항상 | 인식된 품목. `splitType`이 `EQUAL`이거나 품목을 인식하지 못하면 빈 배열. |

### RecognizedItem

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `name` | String | 예 | 항상 | 한국어로 옮긴 품목명. 최대 50자이며, 한국어 품목명은 그대로, 옮기지 못하면 원문이다. 실패 시 null. |
| `originalName` | String | 예 | 항상 | 영수증에 적힌 그대로의 품목명. 최대 100자다. 앱이 품목마다 원문 보기를 보여 줄 때 쓴다. 실패 시 null. |
| `amount` | String | 예 | 항상 | 소수점 이하 2자리 상품 할인 전 금액. 실패 시 null. |
| `discountAmount` | String | 예 | 항상 | 소수점 이하 2자리 상품 할인액. 할인이 없거나 인식하지 못하면 null. |

### ExpenseDraftSummary

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseDraftId` | String | 아니요 | 항상 | 지출 임시저장본 ID. |
| `tripId` | String | 아니요 | 항상 | 지출 임시저장본을 저장한 여행 ID. |
| `tripName` | String | 아니요 | 항상 | 지출 임시저장본을 저장한 여행의 이름. |
| `name` | String | 아니요 | 항상 | 지출명. |
| `amount` | String | 예 | 항상 | 회원이 입력한 할인 후 결제액. 소수점 이하 2자리 문자열로 전달한다. 입력하지 않았으면 null. |
| `currency` | String | 예 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. 입력하지 않았으면 null. |
| `savedAt` | String | 아니요 | 항상 | ISO 8601 UTC. 회원이 이 지출 임시저장본을 마지막으로 임시 저장한 시각. |

### ExpenseDraft

서버는 회원이 입력하지 않은 단일 필드를 null로, 배열 필드를 빈 배열로 반환한다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseDraftId` | String | 아니요 | 항상 | 지출 임시저장본 ID. |
| `tripId` | String | 아니요 | 항상 | 지출 임시저장본을 저장한 여행 ID. |
| `name` | String | 아니요 | 항상 | 지출명. |
| `splitType` | String | 아니요 | 항상 | `EQUAL`은 전체 1/N, `BY_ITEM`은 품목별 분배다. |
| `currency` | String | 예 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `paidDate` | String | 예 | 항상 | YYYY-MM-DD. 회원이 입력한 현지 결제 날짜. UTC 변환 없음. |
| `paymentMethod` | String | 예 | 항상 | `CARD`는 일반 카드, `CASH`는 현금, `TRAVEL_CARD`는 트래블 카드다. |
| `payerTripMemberId` | String | 예 | 항상 | 결제자로 고른 여행 참여자 ID. 서버는 지금 결제자로 지정할 수 있는 참여자인지 확인하지 않는다. |
| `amount` | String | 예 | 항상 | 회원이 입력한 할인 후 결제액. 소수점 이하 2자리 문자열로 전달한다. |
| `discountAmount` | String | 예 | 항상 | 회원이 입력한 전체 할인액. 소수점 이하 2자리 문자열로 전달한다. |
| `exchangeRate` | String | 예 | 항상 | 회원이 입력했거나 조회한 결제 통화 1단위의 원화 금액. 소수점 이하 2자리 문자열로 전달한다. |
| `exchangeRateSource` | String | 예 | 항상 | `AUTO`, `MANUAL` 중 하나. |
| `exchangeRateProvider` | String | 예 | 항상 | API 환율을 고시한 기관. |
| `exchangeRateBaseDate` | String | 예 | 항상 | YYYY-MM-DD. API 환율의 실제 기준일. |
| `tripMemberIds` | Array&lt;String&gt; | 아니요 | 항상 | 부담자로 고른 여행 참여자 ID. 저장 요청에서 받은 순서다. 고르지 않았으면 빈 배열. |
| `items` | Array&lt;[ExpenseDraftItem](#expensedraftitem)&gt; | 아니요 | 항상 | 회원이 입력한 품목. 저장 요청에서 받은 순서다. 입력하지 않았으면 빈 배열. |
| `savedAt` | String | 아니요 | 항상 | ISO 8601 UTC. 회원이 이 지출 임시저장본을 마지막으로 임시 저장한 시각. |

### ExpenseDraftItem

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `name` | String | 예 | 항상 | 품목명. 입력하지 않았으면 null. |
| `originalName` | String | 예 | 항상 | 영수증에 적힌 품목 원문 이름. 입력하지 않았으면 null. |
| `amount` | String | 예 | 항상 | 상품 할인 전 품목 금액. 소수점 이하 2자리 문자열로 전달한다. 입력하지 않았으면 null. |
| `discountAmount` | String | 예 | 항상 | 이 품목의 상품 할인액. 소수점 이하 2자리 문자열로 전달한다. 입력하지 않았으면 null. |
| `tripMemberIds` | Array&lt;String&gt; | 아니요 | 항상 | 품목 부담자로 고른 여행 참여자 ID. 저장 요청에서 받은 순서다. 고르지 않았으면 빈 배열. |

### ExpenseDraftInput

`name`을 뺀 모든 필드는 선택이다.
선택 필드는 생략하거나 null로 보낼 수 있으며, 서버는 둘 다 입력하지 않은 값으로 저장한다.
서버는 필드마다 다음 표의 형식과 범위만 검증하고 [ExpenseInput](#expenseinput)의 필드 사이 조건은 검증하지 않는다.
앱은 입력하지 않은 값을 빈 문자열로 보내지 않고 생략하거나 null로 보낸다.
서버는 빈 문자열이나 공백만 있는 값을 입력하지 않은 값으로 바꾸지 않는다.
빈 문자열이나 공백만 있는 값이 필드의 형식에 맞지 않으면 400으로 거절한다.
여행 참여자 ID는 `BIGINT` 범위의 양의 정수를 나타내는 문자열이며, 서버는 이 형식이 아니면 400으로 거절한다.

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `name` | String | 필수 | 없음 | 지출명. 1~20자이며 공백이 아닌 문자를 하나 이상 포함한다. |
| `splitType` | String | 선택 | `EQUAL` | `EQUAL`은 전체 1/N, `BY_ITEM`은 품목별 분배다. 생략하거나 null이면 `EQUAL`로 저장한다. |
| `currency` | String | 선택 | 없음 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `paidDate` | String | 선택 | 없음 | YYYY-MM-DD. 회원이 입력한 현지 결제 날짜. |
| `paymentMethod` | String | 선택 | 없음 | `CARD`, `CASH`, `TRAVEL_CARD` 중 하나. |
| `payerTripMemberId` | String | 선택 | 없음 | 결제자로 고른 여행 참여자 ID. |
| `amount` | String | 선택 | 없음 | 할인 후 결제액. 0 이상이고 정수부 10자리 이하인 소수점 이하 2자리 문자열. |
| `discountAmount` | String | 선택 | 없음 | 전체 할인액. 형식은 `amount`와 같다. |
| `exchangeRate` | String | 선택 | 없음 | 결제 통화 1단위의 원화 금액. 형식은 `amount`와 같으며 지출 저장과 달리 0도 받는다. |
| `exchangeRateSource` | String | 선택 | 없음 | `AUTO`, `MANUAL` 중 하나. |
| `exchangeRateProvider` | String | 선택 | 없음 | FX-03 응답의 `provider`. 1~50자이며 공백이 아닌 문자를 하나 이상 포함한다. |
| `exchangeRateBaseDate` | String | 선택 | 없음 | YYYY-MM-DD. FX-03 응답의 `baseDate`. |
| `tripMemberIds` | Array&lt;String&gt; | 선택 | `[]` | 부담자로 고른 여행 참여자 ID. [총인원](../policy/trip.md#총인원과-빈자리)의 상한인 10개까지 받는다. 원소는 null일 수 없다. |
| `items` | Array&lt;[ExpenseDraftItemInput](#expensedraftiteminput)&gt; | 선택 | `[]` | 회원이 입력한 품목. 서버는 받은 순서대로 저장한다. 원소는 null일 수 없다. |

### ExpenseDraftItemInput

모든 필드는 선택이며, 생략하거나 null로 보낸 필드를 서버는 입력하지 않은 값으로 저장한다.

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `name` | String | 선택 | 없음 | 품목명. 1~50자이며 공백이 아닌 문자를 하나 이상 포함한다. |
| `originalName` | String | 선택 | 없음 | 영수증에 적힌 품목 원문 이름. 1~100자이며 공백이 아닌 문자를 하나 이상 포함한다. |
| `amount` | String | 선택 | 없음 | 상품 할인 전 품목 금액. 형식은 [ExpenseDraftInput](#expensedraftinput)의 `amount`와 같다. |
| `discountAmount` | String | 선택 | 없음 | 이 품목의 상품 할인액. 형식은 `amount`와 같다. |
| `tripMemberIds` | Array&lt;String&gt; | 선택 | `[]` | 품목 부담자로 고른 여행 참여자 ID. [총인원](../policy/trip.md#총인원과-빈자리)의 상한인 10개까지 받는다. 원소는 null일 수 없다. |

## 오류 코드

공통 코드 이름은 [백엔드 CommonErrorCode](https://github.com/JECT-Study/Billit-5th-Server/blob/09dd7bfbaf37974fecfa3bb2fa2c22ea3378d20c/src/main/kotlin/com/ject/global/error/CommonErrorCode.kt)와 맞췄다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 415 | `COMMON_UNSUPPORTED_MEDIA_TYPE` | 요청이나 Part의 Content-Type을 지원하지 않음 |
| 400 | `EXPENSE_AMOUNT_MISMATCH` | 품목별 지출에서 상품 할인 전 품목 금액의 합계가 서버가 계산한 할인 전 총액과 다름 |
| 409 | `EXPENSE_EDIT_LOCKED` | 수정 잠금이 아직 유효함 |
| 409 | `EXPENSE_EDIT_LOCK_INVALID` | 현재 수정 잠금이 유효하지 않음 |
| 409 | `EXPENSE_IDEMPOTENCY_KEY_REUSED` | 지출이나 지출 임시저장본의 생성 고유키를 다른 회원이나 다른 여행에서 이미 사용했거나, 그 키로 만든 지출이나 동시 요청의 지출 임시저장본이 삭제됨 |
| 409 | `EXPENSE_PAYER_WITHDRAWN` | 결제자가 탈퇴한 지출을 수정하려 함 |
| 400 | `EXPENSE_INVALID_SHARES` | 결제자나 부담자로 지정할 수 없는 참여자가 있음 |
| 400 | `EXPENSE_NOT_RECEIPT` | 인식 서비스가 이미지를 영수증이 아니라고 판단함 |
| 403 | `EXPENSE_RECEIPT_CONSENT_REQUIRED` | 영수증 인식을 위한 개인정보 국외 이전에 동의하지 않은 회원 |
| 413 | `EXPENSE_RECEIPT_TOO_LARGE` | 허용 용량을 초과한 이미지 |
| 415 | `EXPENSE_RECEIPT_UNSUPPORTED` | 지원하지 않는 영수증 이미지 형식 |
| 503 | `EXPENSE_RECOGNITION_UNAVAILABLE` | 외부 인식 기능을 일시적으로 사용할 수 없음 |
| 409 | `EXPENSE_SETTLEMENT_LOCKED` | 지출이 준비 중이거나 발행된 정산에 포함돼 있음 |
| 409 | `EXPENSE_TRIP_NOT_CONFIRMED` | 여행 확정 전에 지출을 등록하거나 임시 저장하거나 영수증을 인식하려 함 |
