# 정산 API 스펙 (1차 MVP)

## 목차

- [문서 범위](#문서-범위)
- [API 목록](#api-목록)
- [정산 준비 API](#정산-준비-api)
  - [SETTLE-01 정산 대상 조회](#settle-01-정산-대상-조회)
  - [SETTLE-02 정산 준비 시작](#settle-02-정산-준비-시작)
  - [SETTLE-03 정산 준비 조회](#settle-03-정산-준비-조회)
  - [SETTLE-04 준비 잠금 연장](#settle-04-준비-잠금-연장)
  - [SETTLE-05 정산 준비 취소](#settle-05-정산-준비-취소)
- [계산과 발행 API](#계산과-발행-api)
  - [SETTLE-06 정산 미리보기](#settle-06-정산-미리보기)
  - [SETTLE-07 정산 확정과 발행](#settle-07-정산-확정과-발행)
- [정산서 조회 API](#정산서-조회-api)
  - [SETTLE-08 여행 정산 목록](#settle-08-여행-정산-목록)
  - [SETTLE-09 발행 정산 상세](#settle-09-발행-정산-상세)
  - [SETTLE-10 참여자별 정산서](#settle-10-참여자별-정산서)
  - [SETTLE-11 내 정산 목록](#settle-11-내-정산-목록)
  - [SETTLE-12 내 정산 상세](#settle-12-내-정산-상세)
- [수령 확인과 취소 API](#수령-확인과-취소-api)
  - [SETTLE-13 수령 확인](#settle-13-수령-확인)
  - [SETTLE-14 발행 정산 취소](#settle-14-발행-정산-취소)
- [공통 모델](#공통-모델)
  - [Candidate](#candidate)
  - [PreparationInput](#preparationinput)
  - [Preparation](#preparation)
  - [PreparationView](#preparationview)
  - [LockExpiry](#lockexpiry)
  - [MethodInput](#methodinput)
  - [SettlementPreview](#settlementpreview)
  - [PreviewTotal](#previewtotal)
  - [PreviewBalance](#previewbalance)
  - [ShareDetail](#sharedetail)
  - [PreviewExpense](#previewexpense)
  - [CurrencyTotal](#currencytotal)
  - [Balance](#balance)
  - [TransferPreview](#transferpreview)
  - [SettlementDetail](#settlementdetail)
  - [Transfer](#transfer)
  - [SettlementSummary](#settlementsummary)
  - [SettlementParticipant](#settlementparticipant)
  - [Statement](#statement)
  - [StatementExpense](#statementexpense)
  - [StatementSummary](#statementsummary)
  - [ReceiptConfirmation](#receiptconfirmation)
  - [SettlementCancellation](#settlementcancellation)
- [오류 코드](#오류-코드)

## 문서 범위

정산 준비 취소와 발행된 정산 취소를 분리한다. 송금은 앱 밖에서 진행하며 앱은 실제 송금 실행 API를 제공하지 않는다.

[목록](README.md) | [공통 API 스펙](common.md) | [정책](../policy/settlement.md) | [설계](https://github.com/JECT-Study/Billit-5th-Server/blob/develop/docs/design/settlement.md)

API 식별자는 화면 정의서 식별자와 별개다.

## API 목록

| 기능 | Method | Path | 인증 |
| --- | --- | --- | --- |
| [정산 준비 시작](#settle-02-정산-준비-시작) | `POST` | `/api/v1/trips/{tripId}/settlements` | 여행 관리자 (여행 확정 후) |
| [정산 준비 조회](#settle-03-정산-준비-조회) | `GET` | `/api/v1/trips/{tripId}/settlements/{settlementId}/preparation` | 정산 준비를 시작한 여행 관리자 |
| [준비 잠금 연장](#settle-04-준비-잠금-연장) | `PATCH` | `/api/v1/trips/{tripId}/settlements/{settlementId}/preparation-lock` | 정산 준비를 시작한 여행 관리자 |
| [정산 준비 취소](#settle-05-정산-준비-취소) | `DELETE` | `/api/v1/trips/{tripId}/settlements/{settlementId}/preparation` | 정산 준비를 시작한 여행 관리자 |
| [정산 미리보기](#settle-06-정산-미리보기) | `POST` | `/api/v1/trips/{tripId}/settlements/{settlementId}/previews` | 정산 준비를 시작한 여행 관리자 |
| [정산 확정과 발행](#settle-07-정산-확정과-발행) | `POST` | `/api/v1/trips/{tripId}/settlements/{settlementId}/confirm` | 정산 준비를 시작한 여행 관리자 |
| [여행 정산 목록](#settle-08-여행-정산-목록) | `GET` | `/api/v1/trips/{tripId}/settlements` | 여행 참여자 |
| [발행 정산 상세](#settle-09-발행-정산-상세) | `GET` | `/api/v1/trips/{tripId}/settlements/{settlementId}` | 여행 참여자 |
| [참여자별 정산서](#settle-10-참여자별-정산서) | `GET` | `/api/v1/trips/{tripId}/settlements/{settlementId}/statements/{tripMemberId}` | 여행 참여자 |
| [내 정산 목록](#settle-11-내-정산-목록) | `GET` | `/api/v1/me/settlement-statements` | 로그인 필요 |
| [내 정산 상세](#settle-12-내-정산-상세) | `GET` | `/api/v1/me/settlement-statements/{settlementId}` | 로그인 필요 (본인 정산서) |
| [수령 확인](#settle-13-수령-확인) | `POST` | `/api/v1/trips/{tripId}/settlements/{settlementId}/transfers/{transferId}/receipt-confirmation` | 로그인 필요 (그 송금의 수령인) |
| [발행 정산 취소](#settle-14-발행-정산-취소) | `POST` | `/api/v1/trips/{tripId}/settlements/{settlementId}/cancel` | 여행 관리자 |

## 정산 준비 API

### SETTLE-01 정산 대상 조회

정산 대상 조회는 [EXP-01 지출 목록](expense.md#exp-01-지출-목록)의 `GET /api/v1/trips/{tripId}/expenses`로 통합한다. 별도의 settlement-candidates API는 제공하지 않는다. 기존 API 식별자는 통합 이력을 위해 유지하며 후속 API 번호를 변경하지 않는다.

인증은 지출 목록 API의 여행 참여자 조건을 따른다. 정산 준비 시작 권한은 여행 확정 후 관리자에게만 허용하는 기존 조건을 유지한다. 조회 시 선택 가능해도 준비 시작 시 권한, 잠금과 정산 상태를 다시 검증한다.

전체 선택은 현재 필터의 선택 가능한 지출을 대상으로 한다.
앱은 그 지출의 ID를 모두 정산 준비 요청에 보낸다.
선택한 ID의 금액과 품목 같은 내용이 이후 수정됐더라도 변경 확인을 다시 요구하지 않고 정산 준비 시점의 최신 저장값을 사용한다.
삭제, 수정 잠금과 다른 정산 포함 여부는 준비 시작 시 다시 검증한다.

### SETTLE-02 정산 준비 시작

`POST /api/v1/trips/{tripId}/settlements`

#### 인증

여행 확정 후, 로그인한 그 여행의 관리자만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

앱은 선택한 지출의 ID 목록으로 요청한다.
서버는 그 지출을 정산 대상으로 잠그고 발행 전 준비 상태로 등록한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Body

Content-Type: `application/json`

요청 필드: [PreparationInput](#preparationinput).

```json
{
  "expenseIds": [
    "expense-example-a",
    "expense-example-b"
  ]
}
```

#### 성공 응답

HTTP `201 Created`를 반환한다.

공통 응답의 `data`는 [Preparation](#preparation)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [Preparation](#preparation) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "status": "DRAFT",
    "expenseIds": [
      "expense-example-a"
    ],
    "settlementMethod": null,
    "lockToken": "example-preparation-lock-token",
    "expiresAt": "2026-11-05T03:00:00Z",
    "createdAt": null
  }
}
```

생성한 대상의 조회 URL을 `Location`에 제공한다.

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `SETTLEMENT_EXPENSE_UNAVAILABLE` | 선택한 지출 중 한 건 이상이 수정 중이거나 다른 정산에 포함돼 있거나, 없거나 삭제됐거나 이 여행의 지출이 아님 |

서버는 정산 준비에 포함하지 못한 지출마다 `errors`에 요청 내 위치를 `expenseIds[<위치>]` 형식으로, 이유를 `reason`에 담는다.
`reason`은 `수정 중인 지출입니다.`, `다른 정산에 포함된 지출입니다.`, `없거나 삭제된 지출입니다.` 중 하나다.
위치는 요청의 `expenseIds`에서 0부터 센다.
같은 ID가 여러 번 있으면 서버는 그 ID의 위치마다 담는다.
서버가 지출을 점유하려 한 직후 지출의 상태가 바뀌면 서버는 이유를 찾지 못해 `errors`를 null로 응답하거나 일부만 담을 수 있다.
이때도 앱은 지출을 다시 선택해 요청하게 한다.

서버는 `errors`를 `field` 문자열 순서로 정렬하므로 `expenseIds[10]`이 `expenseIds[2]`보다 앞에 올 수 있다.
앱은 `errors`의 순서가 아니라 `field`의 위치 값으로 지출을 찾아야 한다.

다음은 요청의 두 번째 지출이 수정 중일 때의 응답이다.

```json
{
  "code": "SETTLEMENT_EXPENSE_UNAVAILABLE",
  "message": "수정 중이거나 다른 정산에 포함된 지출이 있습니다. 지출을 다시 선택해주세요.",
  "errors": [
    {
      "field": "expenseIds[1]",
      "reason": "수정 중인 지출입니다."
    }
  ]
}
```

#### 처리 규칙

같은 여행의 미정산 지출을 한 건도 선택하지 않으면 서버는 요청을 거절한다.
`expenseIds`에 같은 ID가 여러 번 들어오면 서버는 중복을 제거한 ID 집합으로 검증, 잠금과 계산을 진행한다.
서버는 중복만을 이유로 요청을 거절하지 않으며 같은 지출을 여러 번 합산하지 않는다.
중복을 제거한 대상 지출이 512건을 넘으면 서버는 요청을 400으로 거절한다.
선택한 지출 중 한 건이라도 수정 중이거나 다른 정산에 포함돼 있으면 서버는 전체 요청을 거절한다.
없거나 삭제됐거나 이 여행의 지출이 아닌 ID가 있어도 서버는 전체 요청을 409로 거절한다.
요청을 거절하면 서버는 준비 정산을 만들지 않고 일부 지출만 잠그지 않는다.
준비 잠금은 서버 시각 기준으로 시작 후 10분 동안 유효하며, 만료 시각은 초 단위로 내린다.

### SETTLE-03 정산 준비 조회

`GET /api/v1/trips/{tripId}/settlements/{settlementId}/preparation`

#### 인증

로그인한 그 여행의 관리자 중 현재 정산 준비를 시작한 사용자만 요청할 수 있다. 잠금 토큰으로 같은 정산 준비인지 확인한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 정산 준비의 선택 지출과 방식, 유효 기간을 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | 정산 준비 시작 응답의 `lockToken`. UUID 형식이며, 없거나 형식이 다르면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [PreparationView](#preparationview)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [PreparationView](#preparationview) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "status": "DRAFT",
    "expenseIds": [
      "expense-example-a"
    ],
    "settlementMethod": null,
    "expiresAt": "2026-11-05T03:00:00Z",
    "createdAt": null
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
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 만료 또는 취소되었거나 발행 전 준비 상태가 아니거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |

#### 처리 규칙

서버는 취소되거나 만료되지 않은 준비 정산만 반환한다.
조회만으로 서버는 다른 화면에서 시작한 정산 준비를 넘겨주거나 잠금 토큰을 새로 발급하지 않는다.
조회는 준비 만료 시각을 늦추지 않는다.
다른 관리자가 시작한 준비를 요청하면 서버는 403이 아니라 409로 거절한다. 근거: [Issue #92 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/92)

### SETTLE-04 준비 잠금 연장

`PATCH /api/v1/trips/{tripId}/settlements/{settlementId}/preparation-lock`

#### 인증

로그인한 그 여행의 관리자 중 현재 정산 준비를 시작한 사용자만 요청할 수 있다. 잠금 토큰으로 같은 정산 준비인지 확인한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

현재 정산 준비의 유효 기간을 연장한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | 정산 준비 시작 응답의 `lockToken`. UUID 형식이며, 없거나 형식이 다르면 400. |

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
    "expiresAt": "2026-11-05T03:00:00Z"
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
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 정산 준비가 취소, 만료 또는 발행됐거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |

#### 처리 규칙

서버는 준비가 취소되거나 발행되지 않았는지, 요청자가 준비를 시작한 회원인지, 토큰이 같은 정산 준비인지, 만료 전인지 확인한다.
조건을 모두 만족하면 서버는 정산 준비의 만료 시각을 늦춘다. 선택한 지출의 점유는 이 만료 시각을 따른다.
새 만료 시각은 기존 만료 시각과 서버 시각 기준 10분 뒤(초 단위로 내림) 중 늦은 시각이다. 남은 시간은 10분을 넘지 않는다. 근거: [Issue #94 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/94)
만료된 준비는 되살리지 않으며, 앱은 정산 준비를 다시 시작한다.
잠금만 연장하므로 서버는 정산의 `updated_at`을 바꾸지 않는다. 근거: [Issue #95 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/95)

### SETTLE-05 정산 준비 취소

`DELETE /api/v1/trips/{tripId}/settlements/{settlementId}/preparation`

#### 인증

로그인한 그 여행의 관리자 중 현재 정산 준비를 시작한 사용자만 요청할 수 있다. 잠금 토큰으로 같은 정산 준비인지 확인한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

발행 전 정산 준비를 취소하고 선택 지출의 잠금을 해제한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | 정산 준비 시작 응답의 `lockToken`. UUID 형식이며, 없거나 형식이 다르면 400. |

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
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 이미 발행한 정산이거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |

#### 처리 규칙

서버는 요청자가 그 정산 준비를 시작했는지 확인한다.
서버는 준비 취소와 선택 지출의 잠금 해제를 한 번에 반영하며, 하나라도 실패하면 모두 취소한다.
이미 발행한 정산이면 서버는 이 API로 취소하지 않는다.
토큰이 맞으면 서버는 만료된 준비도 취소한다.
이미 취소됐거나 만료돼 정리된 준비에 같은 토큰으로 다시 요청하면 서버는 `204`로 응답한다. 근거: [Issue #95 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/95)
이전 정산 준비의 토큰으로 보낸 요청은 새 정산 준비의 잠금을 해제하지 않는다.

## 계산과 발행 API

### SETTLE-06 정산 미리보기

`POST /api/v1/trips/{tripId}/settlements/{settlementId}/previews`

#### 인증

로그인한 그 여행의 관리자 중 현재 정산 준비를 시작한 사용자만 요청할 수 있다. 잠금 토큰으로 같은 정산 준비인지 확인한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

정산 방식에 따른 부담액과 잔액, 송금 관계를 미리 계산한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | 정산 준비 시작 응답의 `lockToken`. UUID 형식이며, 없거나 형식이 다르면 400. |

##### Body

Content-Type: `application/json`

요청 필드: [MethodInput](#methodinput).

```json
{
  "settlementMethod": "KRW_UNIFIED"
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [SettlementPreview](#settlementpreview)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [SettlementPreview](#settlementpreview) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "settlementMethod": "KRW_UNIFIED",
    "expenseCount": 1,
    "totals": [
      {
        "currency": "KRW",
        "amount": "12000.00",
        "expenseCount": 1,
        "amountKrw": "12000.00"
      }
    ],
    "balances": [
      {
        "tripMemberId": "participant-example-a",
        "currency": "KRW",
        "paidAmount": "12000.00",
        "shareAmount": "6000.00",
        "balance": "6000.00",
        "shareDetails": [
          {
            "currency": "KRW",
            "shareAmount": "6000.00",
            "shareAmountKrw": "6000.00"
          }
        ],
        "expenses": [
          {
            "expenseId": "expense-example-a",
            "name": "저녁 식사",
            "paidDate": "2026-11-05",
            "currency": "KRW",
            "shareAmount": "6000.00",
            "shareAmountKrw": "6000.00",
            "payerTripMemberId": "participant-example-a"
          }
        ]
      },
      {
        "tripMemberId": "participant-example-b",
        "currency": "KRW",
        "paidAmount": "0.00",
        "shareAmount": "6000.00",
        "balance": "-6000.00",
        "shareDetails": [
          {
            "currency": "KRW",
            "shareAmount": "6000.00",
            "shareAmountKrw": "6000.00"
          }
        ],
        "expenses": [
          {
            "expenseId": "expense-example-a",
            "name": "저녁 식사",
            "paidDate": "2026-11-05",
            "currency": "KRW",
            "shareAmount": "6000.00",
            "shareAmountKrw": "6000.00",
            "payerTripMemberId": "participant-example-a"
          }
        ]
      }
    ],
    "transfers": [
      {
        "senderTripMemberId": "participant-example-b",
        "receiverTripMemberId": "participant-example-a",
        "currency": "KRW",
        "amount": "6000.00"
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
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 정산 준비가 취소, 만료 또는 발행됐거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |

#### 처리 규칙

서버는 지출에 저장된 금액으로 계산하며 새 환율을 적용하지 않는다.
미리보기만으로 서버는 정산서를 발행하거나 송금 관계를 확정 저장하지 않는다.
서버는 요청받은 정산 방식을 준비 정산에 저장하고 계산 결과는 저장하지 않는다.
다른 방식으로 다시 미리보기를 요청하면 서버는 저장한 방식을 새 방식으로 바꾼다.

### SETTLE-07 정산 확정과 발행

`POST /api/v1/trips/{tripId}/settlements/{settlementId}/confirm`

#### 인증

로그인한 그 여행의 관리자 중 현재 정산 준비를 시작한 사용자만 요청할 수 있다. 잠금 토큰으로 같은 정산 준비인지 확인한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

확인한 정산 결과를 확정하고 참여자별 정산서를 발행한다.
앱은 준비 잠금 토큰을 보내며 별도 저장 고유키(`Idempotency-Key`)는 보내지 않는다. 근거: [Issue #118 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/118)

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

##### Header

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `X-Lock-Token` | String | 필수 | 없음 | 정산 준비 시작 응답의 `lockToken`. UUID 형식이며, 없거나 형식이 다르면 400. |

##### Body

Content-Type: `application/json`

요청 필드: [MethodInput](#methodinput). 마지막으로 확인한 미리보기의 정산 방식을 보낸다.

```json
{
  "settlementMethod": "KRW_UNIFIED"
}
```

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [SettlementDetail](#settlementdetail)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [SettlementDetail](#settlementdetail) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "tripId": "trip-example-a",
    "status": "IN_PROGRESS",
    "settlementMethod": "KRW_UNIFIED",
    "expenseCount": 1,
    "createdAt": "2026-11-05T03:00:00Z",
    "totals": [
      {
        "currency": "KRW",
        "amount": "12000.00"
      }
    ],
    "tripMemberIds": [
      "participant-example-a",
      "participant-example-b"
    ],
    "transfers": [
      {
        "transferId": "transfer-example-a",
        "senderTripMemberId": "participant-example-b",
        "receiverTripMemberId": "participant-example-a",
        "currency": "KRW",
        "amount": "6000.00",
        "receivedAt": null,
        "isReceivable": true
      }
    ],
    "hasDeletedRecords": false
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
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 정산 준비가 취소, 만료 또는 발행됐거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |
| 409 | `SETTLEMENT_PREVIEW_MISMATCH` | 미리보기를 하지 않았거나 요청한 정산 방식이 마지막 미리보기의 방식과 다름 |

#### 처리 규칙

서버는 준비가 취소, 만료 또는 발행되지 않았는지, 요청자와 토큰이 현재 정산 준비와 같은지 다시 확인한다.
서버는 포함 지출과 송금 관계를 한 번에 저장한다.
서버는 포함 지출과 송금 관계를 일부만 저장하지 않는다.
송금 관계가 없으면 서버는 `IN_PROGRESS`를 거치지 않고 정산을 `COMPLETED`로 저장하며, 응답의 `transfers`는 빈 배열이다([확정과 발행](../policy/settlement.md#확정과-발행)과 같은 규칙).
같은 정산을 다시 확정해도 서버는 포함 지출과 송금 관계를 다시 저장하지 않는다.
요청한 정산 방식이 마지막 미리보기의 방식과 같을 때만 서버는 이 정산에 잠긴 지출로 다시 계산해 발행한다.
미리보기를 하지 않았거나 방식이 다르면 서버는 정산을 발행하지 않는다.
발행을 거절받으면 앱은 새 미리보기를 확인하게 한다.
송금인과 수령인이 모두 탈퇴한 관계는 서버가 응답에서 뺀다.
서버는 응답에서 뺀 관계도 정산 상태를 정할 때 센다.

## 정산서 조회 API

### SETTLE-08 여행 정산 목록

`GET /api/v1/trips/{tripId}/settlements`

#### 인증

로그인한 회원 중 그 여행에 참여하고 접근할 수 있는 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

여행의 발행된 정산을 상태별로 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |

##### Query Parameter

선택 필터를 생략하면 그 조건을 적용하지 않는다.

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `status` | String | 선택 | 전체 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `page` | Integer | 선택 | 0 | 0 이상. 다음 페이지는 현재 page+1. |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[SettlementSummary](#settlementsummary)&gt;이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | Array&lt;[SettlementSummary](#settlementsummary)&gt; | 아니요 | 항상 | 이 API의 처리 결과. |

응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "settlementId": "settlement-example-a",
      "tripId": "trip-example-a",
      "status": "IN_PROGRESS",
      "settlementMethod": "KRW_UNIFIED",
      "expenseCount": 1,
      "createdAt": "2026-11-05T03:00:00Z",
      "totals": [
        {
          "currency": "KRW",
          "amount": "12000.00"
        }
      ],
      "mySendTotals": []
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
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |

#### 처리 규칙

서버는 우선 발행 시각(`createdAt`) 내림차순으로 반환하며, 발행 시각이 같으면 정산 ID 내림차순으로 정한다.
페이지 적용과 마지막 페이지를 넘는 요청의 응답은 [Page](common.md#page)를 따른다.
서버는 발행 전 준비 상태인 정산을 이 목록에서 뺀다.
발행 후 취소한 정산은 정산취소 필터로 조회한다.
`status` 필터는 요청자의 송금과 수령 확인 여부가 아니라 정산 상태를 기준으로 적용한다.
`mySendTotals`는 요청자가 송금인인 송금만 합산한다.

### SETTLE-09 발행 정산 상세

`GET /api/v1/trips/{tripId}/settlements/{settlementId}`

#### 인증

로그인한 회원 중 그 여행에 참여하고 접근할 수 있는 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

발행 정산의 요약과 송금 상태를 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [SettlementDetail](#settlementdetail)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [SettlementDetail](#settlementdetail) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "tripId": "trip-example-a",
    "status": "IN_PROGRESS",
    "settlementMethod": "KRW_UNIFIED",
    "expenseCount": 1,
    "createdAt": "2026-11-05T03:00:00Z",
    "totals": [
      {
        "currency": "KRW",
        "amount": "12000.00"
      }
    ],
    "tripMemberIds": [
      "participant-example-a",
      "participant-example-b"
    ],
    "transfers": [
      {
        "transferId": "transfer-example-a",
        "senderTripMemberId": "participant-example-b",
        "receiverTripMemberId": "participant-example-a",
        "currency": "KRW",
        "amount": "6000.00",
        "receivedAt": null,
        "isReceivable": true
      }
    ],
    "hasDeletedRecords": false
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

#### 처리 규칙

탈퇴 회원의 표시와 기록 삭제는 [회원 탈퇴 정책](../policy/user.md#공동-기록과-미완료-정산)을 따른다.
서버는 탈퇴 전에 확인된 수령 상태를 유지한다.
송금인과 수령인이 모두 탈퇴한 관계는 서버가 응답에서 뺀다.
기록을 삭제했으면 서버는 그 항목과 총 송금액을 응답에서 숨긴다.
기록을 삭제했으면 앱은 일부 기록이 삭제됐다고 안내한다.
조회해도 서버는 수령 확인 상태를 바꾸지 않는다.
발행 전 준비 상태이거나 삭제한 정산을 요청하면 서버는 `404`로 응답한다.

### SETTLE-10 참여자별 정산서

`GET /api/v1/trips/{tripId}/settlements/{settlementId}/statements/{tripMemberId}`

#### 인증

로그인한 회원 중 그 여행에 참여하고 접근할 수 있는 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

지정한 여행 참여자의 정산서와 결제 상세 내역을 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `tripMemberId` | String | 필수 | 없음 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [Statement](#statement)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [Statement](#statement) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "tripId": "trip-example-a",
    "tripName": "도쿄 우정 여행",
    "status": "IN_PROGRESS",
    "settlementMethod": "KRW_UNIFIED",
    "expenseCount": 1,
    "createdAt": "2026-11-05T03:00:00Z",
    "totals": [
      {
        "currency": "KRW",
        "amount": "12000.00"
      }
    ],
    "tripMemberId": "participant-example-a",
    "participants": [
      {
        "tripMemberId": "participant-example-a",
        "tripNickname": "민지",
        "participantStatus": "MEMBER"
      },
      {
        "tripMemberId": "participant-example-b",
        "tripNickname": "지훈",
        "participantStatus": "MEMBER"
      }
    ],
    "balances": [
      {
        "tripMemberId": "participant-example-a",
        "currency": "KRW",
        "paidAmount": "12000.00",
        "shareAmount": "6000.00",
        "balance": "6000.00"
      }
    ],
    "transfers": [
      {
        "transferId": "transfer-example-a",
        "senderTripMemberId": "participant-example-b",
        "receiverTripMemberId": "participant-example-a",
        "currency": "KRW",
        "amount": "6000.00",
        "receivedAt": null,
        "isReceivable": true
      }
    ],
    "expenses": [
      {
        "expenseId": "expense-example-a",
        "name": "저녁 식사",
        "paidDate": "2026-11-05",
        "paymentMethod": "CARD",
        "currency": "KRW",
        "exchangeRate": "1.00",
        "amount": "12000.00",
        "shareAmount": "6000.00",
        "amountKrw": "12000.00",
        "shareAmountKrw": "6000.00",
        "payerTripMemberId": "participant-example-a"
      }
    ],
    "hasDeletedRecords": false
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

#### 처리 규칙

회원은 비로그인 참여자의 정산서도 조회할 수 있다.
서버는 결제 상세를 결제 날짜 오름차순으로 반환하며 적용 환율을 쓴다.
결제 날짜가 같으면 서버는 우선 지출 ID 오름차순으로 반환한다.
`expenses`에는 정산에 포함한 지출 전체를 담으며, 정산서 참여자가 부담하지 않은 지출의 부담액은 0이다.
정산에 포함한 지출의 결제자와 부담자가 아닌 `tripMemberId`를 요청하면 서버는 `404`로 응답한다.
서버는 탈퇴한 회원의 정산서를 다른 참여자에게 반환하지 않고 `404`로 응답한다([회원 탈퇴 정책](../policy/user.md#공동-기록과-미완료-정산)과 같은 규칙).

### SETTLE-11 내 정산 목록

`GET /api/v1/me/settlement-statements`

#### 인증

가입을 완료한 회원만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

내 공간에 표시할 본인의 정산서 목록을 조회한다.

#### 요청

##### Query Parameter

선택 필터를 생략하면 그 조건을 적용하지 않는다.

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 선택 | 전체 | 여행 ID. 그 여행의 정산만 반환한다. |
| `status` | String | 선택 | 전체 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `page` | Integer | 선택 | 0 | 0 이상. 다음 페이지는 현재 page+1. |
| `size` | Integer | 선택 | 20 | 1~100, 범위 밖이면 400. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 Array&lt;[StatementSummary](#statementsummary)&gt;이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | Array&lt;[StatementSummary](#statementsummary)&gt; | 아니요 | 항상 | 이 API의 처리 결과. |

응답 최상위 `page`는 [Page](common.md#page)를 따른다.

```json
{
  "data": [
    {
      "settlementId": "settlement-example-a",
      "tripId": "trip-example-a",
      "tripName": "도쿄 우정 여행",
      "tripStartDate": "2026-11-01",
      "tripEndDate": "2026-11-04",
      "status": "IN_PROGRESS",
      "settlementMethod": "KRW_UNIFIED",
      "expenseCount": 1,
      "createdAt": "2026-11-05T03:00:00Z",
      "totals": [
        {
          "currency": "KRW",
          "amount": "12000.00"
        }
      ],
      "tripMemberId": "participant-example-a",
      "mySendTotals": []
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
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |

#### 처리 규칙

서버는 우선 발행 시각(`createdAt`) 내림차순으로 반환하며, 발행 시각이 같으면 정산 ID 내림차순으로 정한다.
페이지 적용과 마지막 페이지를 넘는 요청의 응답은 [Page](common.md#page)를 따른다.
요청자가 관리자여도 서버는 다른 사람의 정산서를 내 목록에 넣지 않는다.
서버는 요청자가 포함 지출의 결제자나 부담자인 발행 정산을 반환하며, 잔액이 0이고 송금이 없는 정산도 포함한다.
`status` 필터는 요청자의 송금과 수령 확인 여부가 아니라 정산 상태를 기준으로 적용한다.
`tripId`를 보내면 서버는 그 여행에서 요청자가 포함된 정산만 반환한다. 요청자가 참여한 적 없는 여행이나 존재하지 않는 여행의 ID이면 서버는 `200`과 빈 목록으로 응답한다.
`tripId`와 `status`를 함께 보내면 서버는 두 조건을 모두 만족하는 정산만 반환하며, `page.totalElements`도 같은 조건으로 센다.
여행 접근이 차단된 뒤에도 서버는 정책상 유지하는 내역을 반환한다.
여행이 삭제된 뒤에도 서버는 그 여행의 취소된 정산을 반환한다.
관리자가 탈퇴한 뒤에도 서버는 본인 정산서를 내 정산 내역에 반환한다.
여행을 나간 회원에게도 서버는 자신이 포함된 정산이 발행되면 정산 시점과 관계없이 반환한다([나가기와 기록 유지](../policy/trip.md#나가기와-기록-유지)와 같은 규칙).

### SETTLE-12 내 정산 상세

`GET /api/v1/me/settlement-statements/{settlementId}`

#### 인증

로그인한 회원은 본인의 정산서만 조회할 수 있다. 여행에 계속 접근할 수 있는지와 정산서 조회 가능 여부는 별도로 판단한다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

내 공간에서 본인의 정산서와 허용된 계산에 사용한 지출 내역을 조회한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [Statement](#statement)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [Statement](#statement) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "tripId": "trip-example-a",
    "tripName": "도쿄 우정 여행",
    "status": "IN_PROGRESS",
    "settlementMethod": "KRW_UNIFIED",
    "expenseCount": 1,
    "createdAt": "2026-11-05T03:00:00Z",
    "totals": [
      {
        "currency": "KRW",
        "amount": "12000.00"
      }
    ],
    "tripMemberId": "participant-example-a",
    "participants": [
      {
        "tripMemberId": "participant-example-a",
        "tripNickname": "민지",
        "participantStatus": "MEMBER"
      },
      {
        "tripMemberId": "participant-example-b",
        "tripNickname": "지훈",
        "participantStatus": "MEMBER"
      }
    ],
    "balances": [
      {
        "tripMemberId": "participant-example-a",
        "currency": "KRW",
        "paidAmount": "12000.00",
        "shareAmount": "6000.00",
        "balance": "6000.00"
      }
    ],
    "transfers": [
      {
        "transferId": "transfer-example-a",
        "senderTripMemberId": "participant-example-b",
        "receiverTripMemberId": "participant-example-a",
        "currency": "KRW",
        "amount": "6000.00",
        "receivedAt": null,
        "isReceivable": true
      }
    ],
    "expenses": [
      {
        "expenseId": "expense-example-a",
        "name": "저녁 식사",
        "paidDate": "2026-11-05",
        "paymentMethod": "CARD",
        "currency": "KRW",
        "exchangeRate": "1.00",
        "amount": "12000.00",
        "shareAmount": "6000.00",
        "amountKrw": "12000.00",
        "shareAmountKrw": "6000.00",
        "payerTripMemberId": "participant-example-a"
      }
    ],
    "hasDeletedRecords": false
  }
}
```

#### 오류

공통 오류 형식은 [공통 오류 응답](common.md#오류-응답)을 따른다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |

#### 처리 규칙

서버는 여행 상세 접근 권한과 별개로 본인 정산서의 보존과 접근 권한을 검증한다.
요청자가 결제자나 부담자가 아닌 정산, 발행 전 준비 상태이거나 삭제한 정산을 요청하면 서버는 `404`로 응답한다.
`expenses`의 범위와 정렬은 [SETTLE-10](#settle-10-참여자별-정산서)과 같다.
관리자가 탈퇴한 뒤에도 회원은 기존 여행명, 필요한 송금 관계와 금액을 조회하고 본인이 수령인인 관계의 수령을 확인할 수 있다.
서버는 탈퇴 회원 기록의 삭제 정책을 똑같이 적용한다.
여행을 나간 회원도 자신이 포함된 정산이 발행되면 정산 시점과 관계없이 조회할 수 있다([나가기와 기록 유지](../policy/trip.md#나가기와-기록-유지)와 같은 규칙).
여행이 삭제된 뒤에도 회원은 그 여행의 취소된 정산서를 조회할 수 있다.

## 수령 확인과 취소 API

### SETTLE-13 수령 확인

`POST /api/v1/trips/{tripId}/settlements/{settlementId}/transfers/{transferId}/receipt-confirmation`

#### 인증

로그인한 회원 중 그 송금에서 돈을 받는 사람만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

실제 수령인이 송금 관계 한 건의 수령을 확인한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `transferId` | String | 필수 | 없음 | 정산에 포함된 개별 송금 관계 ID. 송금인과 수령인, 통화와 금액을 구분한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [ReceiptConfirmation](#receiptconfirmation)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [ReceiptConfirmation](#receiptconfirmation) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "transferId": "transfer-example-a",
    "receivedAt": "2026-11-05T03:00:00Z",
    "settlementId": "settlement-example-a",
    "status": "COMPLETED"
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
| 409 | `SETTLEMENT_RECEIPT_NOT_ALLOWED` | 현재 정산 상태 또는 탈퇴하거나 여행을 나간 수령인의 관계로 수령 확인할 수 없음 |

#### 처리 규칙

서버는 정산이 `IN_PROGRESS`인지, 요청자가 그 송금의 수령인인지, 아직 수령을 확인하지 않았는지 확인한다.
여행을 나간 수령인이면 서버는 수령 확인을 거절한다([수령 확인과 완료](../policy/settlement.md#수령-확인과-완료)와 같은 규칙).
서버는 수령 확인을 한 번만 반영한다.
수령 확인 불가 관계를 뺀 모든 송금의 수령이 확인되면 서버는 정산을 `COMPLETED`로 바꾼다.
정산을 완료하면 서버는 탈퇴 회원의 송금 관계와 금액을 즉시 삭제한다.
최대 보존 기간이 지나 일부 기록이 삭제돼도 회원은 남은 관계의 수령을 계속 확인할 수 있다.

### SETTLE-14 발행 정산 취소

`POST /api/v1/trips/{tripId}/settlements/{settlementId}/cancel`

#### 인증

로그인한 그 여행의 관리자만 요청할 수 있다. Access Token 전달 방식은 [공통 인증](common.md#인증과-권한)을 따른다.

#### 설명

발행된 정산을 취소하고 포함 지출을 다시 사용할 수 있게 한다.

#### 요청

##### Path Parameter

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `tripId` | String | 필수 | 없음 | 여행 ID. 문자열로 전달한다. |
| `settlementId` | String | 필수 | 없음 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |

요청 Body는 보내지 않는다.

#### 성공 응답

HTTP `200 OK`를 반환한다.

공통 응답의 `data`는 [SettlementCancellation](#settlementcancellation)이다.
필드 정의는 그 모델을 따른다.

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `data` | [SettlementCancellation](#settlementcancellation) | 아니요 | 항상 | 이 API의 처리 결과. |

```json
{
  "data": {
    "settlementId": "settlement-example-a",
    "status": "CANCELED"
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
| 409 | `SETTLEMENT_CANCELLATION_NOT_ALLOWED` | 이미 수령 확인이 있거나 취소 가능한 정산 상태가 아님 |

#### 처리 규칙

정산이 `IN_PROGRESS`가 아니거나 수령 확인이 한 건이라도 있으면 서버는 취소를 거절한다.
송금 관계가 없어 확정할 때 `COMPLETED`가 된 정산과 이미 `CANCELED`인 정산도 같은 오류로 거절한다.
서버는 같은 정산의 수령 확인과 정산 취소를 둘 다 성공시키지 않는다.
정산을 취소하면 서버는 포함 지출의 잠금을 해제한다.
취소한 정산의 지출을 수정하거나 삭제해도 정산서 조회 API는 취소한 정산을 확정할 때의 내용으로 반환한다.
취소한 정산의 지출을 다시 정산하면 서버는 새 정산 ID를 쓴다.

## 공통 모델

요청 모델은 필수 여부와 기본값을, 응답 모델은 nullable과 포함 조건을 구분한다. 조건부 요청 필드는 예시에 사용한 조건을 만족할 때만 포함한다. 배열 원소는 링크한 모델을 따른다.

### Candidate

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseId` | String | 아니요 | 항상 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |
| `name` | String | 아니요 | 항상 | 지출명. 말줄임은 표시 시 처리한다. |
| `paidDate` | String | 아니요 | 항상 | YYYY-MM-DD. 결제 날짜. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 할인 후 결제액. 소수점 이하 2자리 문자열로 전달한다. |
| `payerTripMemberId` | String | 아니요 | 항상 | 실제 결제자의 여행 참여자 ID. 같은 여행의 회원 참여자만 지정할 수 있다. |
| `settlementId` | String | 예 | 항상 | 이 지출을 정산 대상으로 잠근 정산 ID. 준비 중이거나 발행된 정산을 포함한다. 현재 연결된 정산이 없으면 null. |
| `isEditLocked` | Boolean | 아니요 | 항상 | 응답 시점의 유효 수정 잠금 여부. |
| `isSelectable` | Boolean | 아니요 | 항상 | 조회 시점의 선택 가능 여부. |
| `unavailableReason` | String | 예 | 항상 | 선택 가능하면 null. |

### PreparationInput

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `expenseIds` | Array&lt;String&gt; | 필수 | 없음 | 정산할 같은 여행의 지출 ID 1개 이상. 같은 ID가 여러 번 있으면 서버가 하나로 처리함 |

정의하지 않은 필드를 보내면 서버는 요청을 `400`으로 거절한다.

### Preparation

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `status` | String | 아니요 | 항상 | 발행 전 준비 상태인 `DRAFT`를 반환한다. |
| `expenseIds` | Array&lt;String&gt; | 아니요 | 항상 | 현재 준비 중인 정산의 대상으로 잠근 지출 ID 목록. |
| `settlementMethod` | String | 예 | 항상 | KRW_UNIFIED는 원화 통합, BY_CURRENCY는 결제 통화별 정산이다. 아직 선택하지 않았으면 null. |
| `lockToken` | String | 아니요 | 항상 | 현재 정산 준비의 잠금 토큰. 같은 정산 준비의 연장과 확정, 취소 요청에 사용한다. |
| `expiresAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 준비 만료 시각. |
| `createdAt` | String | 예 | 항상 | ISO 8601 UTC. 발행 전이므로 null. |

### PreparationView

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `status` | String | 아니요 | 항상 | 발행 전 준비 상태인 `DRAFT`를 반환한다. |
| `expenseIds` | Array&lt;String&gt; | 아니요 | 항상 | 현재 준비 중인 정산의 대상으로 잠근 지출 ID 목록. |
| `settlementMethod` | String | 예 | 항상 | KRW_UNIFIED는 원화 통합, BY_CURRENCY는 결제 통화별 정산이다. 아직 선택하지 않았으면 null. |
| `expiresAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 준비 만료 시각. |
| `createdAt` | String | 예 | 항상 | ISO 8601 UTC. 발행 전이므로 null. |

### LockExpiry

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expiresAt` | String | 아니요 | 항상 | ISO 8601 UTC. 연장된 작업 만료 시각. |

### MethodInput

| 필드 | 타입 | 필수 | 기본값 | 규칙 |
| --- | --- | --- | --- | --- |
| `settlementMethod` | String | 필수 | 없음 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |

### SettlementPreview

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `settlementMethod` | String | 아니요 | 항상 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |
| `expenseCount` | Integer | 아니요 | 항상 | 선택 지출 건수, 1 이상. |
| `totals` | Array&lt;[PreviewTotal](#previewtotal)&gt; | 아니요 | 항상 | 정산 통화별 합계. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. |
| `balances` | Array&lt;[PreviewBalance](#previewbalance)&gt; | 아니요 | 항상 | 선택 지출의 결제자이거나 부담자인 참여자의 통화별 잔액. 통화별 정산이면 그 통화로 결제한 지출의 결제자이거나 부담자만 담는다. 잔액이 0이어도 담는다. `tripMemberId` 오름차순이고, 같은 참여자는 `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. |
| `transfers` | Array&lt;[TransferPreview](#transferpreview)&gt; | 아니요 | 항상 | 미리보기 송금 관계. 0원 관계는 제외. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. |

### PreviewTotal

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 그 통화의 총액. 소수점 이하 2자리 문자열로 전달한다. |
| `expenseCount` | Integer | 아니요 | 항상 | 그 통화 합계에 들어간 선택 지출 건수, 1 이상. |
| `amountKrw` | String | 아니요 | 항상 | 그 통화 합계에 들어간 선택 지출에 저장된 원화 환산액의 합계. 소수점 이하 2자리 문자열로 전달한다. |

### PreviewBalance

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `paidAmount` | String | 아니요 | 항상 | 그 참여자의 결제 합계. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmount` | String | 아니요 | 항상 | 그 참여자의 부담 합계. 소수점 이하 2자리 문자열로 전달한다. |
| `balance` | String | 아니요 | 항상 | 결제액에서 부담액을 뺀 정산 잔액. 받을 돈은 양수, 보낼 돈은 음수이며 계좌 잔고를 뜻하지 않는다. 소수점 이하 2자리 문자열로 전달한다. |
| `shareDetails` | Array&lt;[ShareDetail](#sharedetail)&gt; | 아니요 | `KRW_UNIFIED`일 때 | 결제 통화별 부담액과 원화 부담액. 결제 통화 부담액이 0보다 큰 통화만 담는다. 담을 통화가 없으면 빈 배열이다. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. |
| `expenses` | Array&lt;[PreviewExpense](#previewexpense)&gt; | 아니요 | 항상 | 선택 지출 전체와 그 참여자의 지출별 부담액. 통화별 정산이어도 모든 결제 통화의 지출을 담는다. 그 참여자가 부담하지 않은 지출의 부담액은 0이다. 결제 날짜 오름차순, 동률은 지출 ID 순. |

### ShareDetail

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `shareAmount` | String | 아니요 | 항상 | 그 통화의 부담 합계. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmountKrw` | String | 아니요 | 항상 | 그 통화로 결제한 지출의 원화 부담액 합계. 소수점 이하 2자리 문자열로 전달한다. |

### PreviewExpense

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseId` | String | 아니요 | 항상 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |
| `name` | String | 아니요 | 항상 | 지출명. |
| `paidDate` | String | 아니요 | 항상 | YYYY-MM-DD. 결제 날짜. |
| `currency` | String | 아니요 | 항상 | 결제 통화. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `shareAmount` | String | 아니요 | 항상 | 그 참여자의 결제 통화 부담액. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmountKrw` | String | 아니요 | 항상 | 그 참여자의 원화 부담액. 소수점 이하 2자리 문자열로 전달한다. |
| `payerTripMemberId` | String | 아니요 | 항상 | 결제자의 여행 참여자 ID. |

### CurrencyTotal

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 그 통화의 총액. 소수점 이하 2자리 문자열로 전달한다. |

### Balance

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `paidAmount` | String | 아니요 | 항상 | 그 참여자의 결제 합계. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmount` | String | 아니요 | 항상 | 그 참여자의 부담 합계. 소수점 이하 2자리 문자열로 전달한다. |
| `balance` | String | 아니요 | 항상 | 결제액에서 부담액을 뺀 정산 잔액. 받을 돈은 양수, 보낼 돈은 음수이며 계좌 잔고를 뜻하지 않는다. 소수점 이하 2자리 문자열로 전달한다. |

### TransferPreview

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `senderTripMemberId` | String | 아니요 | 항상 | 돈을 보내야 하는 사람의 여행 참여자 ID. |
| `receiverTripMemberId` | String | 아니요 | 항상 | 돈을 받아야 하는 사람의 여행 참여자 ID. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 0보다 큰 송금액. 소수점 이하 2자리 문자열로 전달한다. |

### SettlementDetail

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `tripId` | String | 아니요 | 항상 | 여행 ID. 문자열로 전달한다. |
| `status` | String | 아니요 | 항상 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `settlementMethod` | String | 아니요 | 항상 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |
| `expenseCount` | Integer | 아니요 | 항상 | 포함 지출 건수. |
| `createdAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 확정과 발행 시각. |
| `totals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 아니요 | 항상 | 통화별 총액. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. 원화 통합이면 `KRW` 하나만 담는다. |
| `tripMemberIds` | Array&lt;String&gt; | 아니요 | 항상 | 정산서를 조회할 참여자 ID. 정산에 포함한 지출의 결제자나 부담자 중 탈퇴하지 않은 참여자다. ID 오름차순이다. 주고받을 금액이 없는 참여자도 담는다. 결제자와 부담자가 모두 탈퇴했으면 빈 배열이다. |
| `transfers` | Array&lt;[Transfer](#transfer)&gt; | 아니요 | 항상 | 발행된 송금 관계. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. 0원 관계는 담지 않는다. 송금인과 수령인이 모두 탈퇴한 관계도 담지 않는다. 담을 관계가 없으면 빈 배열이다. |
| `hasDeletedRecords` | Boolean | 아니요 | 항상 | 탈퇴 회원의 정산서 기록이나 송금 관계를 일부 삭제한 정산이면 true. true이면 앱은 일부 기록이 삭제됐다고 안내한다. |

### Transfer

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `transferId` | String | 아니요 | 항상 | 정산에 포함된 개별 송금 관계 ID. 송금인과 수령인, 통화와 금액을 구분한다. |
| `senderTripMemberId` | String | 아니요 | 항상 | 돈을 보내야 하는 사람의 여행 참여자 ID. |
| `receiverTripMemberId` | String | 아니요 | 항상 | 돈을 받아야 하는 사람의 여행 참여자 ID. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `amount` | String | 아니요 | 항상 | 0보다 큰 송금액. 소수점 이하 2자리 문자열로 전달한다. |
| `receivedAt` | String | 예 | 항상 | ISO 8601 UTC. 미확인이면 null. |
| `isReceivable` | Boolean | 아니요 | 항상 | 이 송금 관계의 수령 확인이 가능한지 표시한다. 요청자가 확인 버튼을 누를 권한이 있다는 뜻은 아니다. 정산이 취소됐거나 수령인이 탈퇴했거나 여행을 나갔으면 false. |

### SettlementSummary

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `tripId` | String | 아니요 | 항상 | 여행 ID. 문자열로 전달한다. |
| `status` | String | 아니요 | 항상 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `settlementMethod` | String | 아니요 | 항상 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |
| `expenseCount` | Integer | 아니요 | 항상 | 포함 지출 건수. |
| `createdAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 확정과 발행 시각. |
| `totals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 아니요 | 항상 | 통화별 총액. |
| `mySendTotals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 예 | 항상 | 요청자가 보내야 할 송금 총액. 요청자가 송금인인 송금을 통화별로 합산하며, 수령 확인이 끝난 송금도 포함한다. 받을 금액과 상계하지 않는다. 보낼 송금이 없으면 빈 배열, 일부 기록을 삭제해 총 송금액을 숨기면 null. |

### SettlementParticipant

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. |
| `tripNickname` | String | 아니요 | 항상 | 여행방 닉네임. 나간 회원은 나가기 전에 쓰던 닉네임, 탈퇴 회원은 서버가 만든 '탈퇴한 사용자 N'이다. 이름을 식별자로 사용하지 않는다. |
| `participantStatus` | String | 아니요 | 항상 | [여행 참여자](trip.md#participant)의 `participantStatus`와 같은 값. `MEMBER`, `GUEST`, `LEFT`, `WITHDRAWN` 중 하나. |

### Statement

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `tripId` | String | 아니요 | 항상 | 여행 ID. 문자열로 전달한다. |
| `tripName` | String | 아니요 | 항상 | 여행 이름. |
| `status` | String | 아니요 | 항상 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `settlementMethod` | String | 아니요 | 항상 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |
| `expenseCount` | Integer | 아니요 | 항상 | 포함 지출 건수. |
| `createdAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 확정과 발행 시각. |
| `totals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 아니요 | 항상 | 통화별 총액. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. 원화 통합이면 `KRW` 하나만 담는다. |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |
| `participants` | Array&lt;[SettlementParticipant](#settlementparticipant)&gt; | 아니요 | 항상 | 정산서 참여자, `transfers`의 송금인과 수령인, `expenses`의 결제자. 여행 참여자 ID 오름차순. |
| `balances` | Array&lt;[Balance](#balance)&gt; | 아니요 | 항상 | 그 참여자의 결제액과 부담액, 잔액. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이다. |
| `transfers` | Array&lt;[Transfer](#transfer)&gt; | 아니요 | 항상 | 그 참여자가 보내거나 받는 관계. `KRW`, `JPY`, `USD`, `EUR`, `CNY` 순이고, 같은 통화 안에서는 정산을 확정할 때 계산한 순서다. |
| `expenses` | Array&lt;[StatementExpense](#statementexpense)&gt; | 아니요 | 항상 | 결제 날짜 오름차순, 동률은 지출 ID 순. |
| `hasDeletedRecords` | Boolean | 아니요 | 항상 | 탈퇴 회원의 정산서 기록이나 송금 관계를 일부 삭제한 정산이면 true. true이면 앱은 일부 기록이 삭제됐다고 안내한다. |

### StatementExpense

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `expenseId` | String | 아니요 | 항상 | 지출 ID. 경로에 tripId가 있으면 그 여행에 속한 지출이어야 한다. |
| `name` | String | 아니요 | 항상 | 지출명. |
| `paidDate` | String | 아니요 | 항상 | YYYY-MM-DD. 결제 날짜, 오름차순. |
| `paymentMethod` | String | 아니요 | 항상 | `CARD`는 일반 카드, `CASH`는 현금, `TRAVEL_CARD`는 트래블 카드다. |
| `currency` | String | 아니요 | 항상 | `KRW`, `JPY`, `USD`, `EUR`, `CNY` 중 하나. |
| `exchangeRate` | String | 아니요 | 항상 | 저장 당시 환율. 소수점 이하 2자리 문자열로 전달한다. |
| `amount` | String | 아니요 | 항상 | 지출 총액. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmount` | String | 아니요 | 항상 | 그 정산서 참여자의 부담액. 소수점 이하 2자리 문자열로 전달한다. |
| `amountKrw` | String | 아니요 | 항상 | 저장 당시 환율로 계산한 지출 총액의 원화 환산액. 소수점 이하 2자리 문자열로 전달한다. |
| `shareAmountKrw` | String | 아니요 | 항상 | 그 정산서 참여자의 원화 부담액. 소수점 이하 2자리 문자열로 전달한다. |
| `payerTripMemberId` | String | 아니요 | 항상 | 결제자의 여행 참여자 ID. |

### StatementSummary

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `tripId` | String | 아니요 | 항상 | 여행 ID. 문자열로 전달한다. |
| `tripName` | String | 아니요 | 항상 | 여행 이름. |
| `tripStartDate` | String | 아니요 | 항상 | YYYY-MM-DD. 여행 시작일. |
| `tripEndDate` | String | 아니요 | 항상 | YYYY-MM-DD. 여행 종료일. |
| `status` | String | 아니요 | 항상 | `IN_PROGRESS`, `COMPLETED`, 발행 후 취소 상태인 `CANCELED`를 반환한다. |
| `settlementMethod` | String | 아니요 | 항상 | `KRW_UNIFIED`는 원화 통합 정산, `BY_CURRENCY`는 결제 통화별 정산이다. |
| `expenseCount` | Integer | 아니요 | 항상 | 포함 지출 건수. |
| `createdAt` | String | 아니요 | 항상 | ISO 8601 UTC. 정산 확정과 발행 시각. |
| `totals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 아니요 | 항상 | 통화별 총액. |
| `tripMemberId` | String | 아니요 | 항상 | 여행별 참여자 ID. 회원과 비로그인 참여자를 구분하는 ID다. |
| `mySendTotals` | Array&lt;[CurrencyTotal](#currencytotal)&gt; | 예 | 항상 | 요청자가 보내야 할 송금 총액. 요청자가 송금인인 송금을 통화별로 합산하며, 수령 확인이 끝난 송금도 포함한다. 받을 금액과 상계하지 않는다. 보낼 송금이 없으면 빈 배열, 일부 기록을 삭제해 총 송금액을 숨기면 null. |

### ReceiptConfirmation

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `transferId` | String | 아니요 | 항상 | 정산에 포함된 개별 송금 관계 ID. 송금인과 수령인, 통화와 금액을 구분한다. |
| `receivedAt` | String | 아니요 | 항상 | ISO 8601 UTC. 수령 확인 시각. |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `status` | String | 아니요 | 항상 | 아직 확인할 송금이 남으면 `IN_PROGRESS`, 완료 조건을 충족하면 `COMPLETED`다. |

### SettlementCancellation

| 필드 | 타입 | nullable | 포함 조건 | 설명 |
| --- | --- | --- | --- | --- |
| `settlementId` | String | 아니요 | 항상 | 정산 ID. 경로에 tripId가 있으면 그 여행의 정산이어야 한다. |
| `status` | String | 아니요 | 항상 | 발행 후 취소 상태인 `CANCELED`를 반환한다. |

## 오류 코드

공통 코드 이름은 [백엔드 CommonErrorCode](https://github.com/JECT-Study/Billit-5th-Server/blob/09dd7bfbaf37974fecfa3bb2fa2c22ea3378d20c/src/main/kotlin/com/ject/global/error/CommonErrorCode.kt)와 맞췄다.

| HTTP | 코드 | 조건 |
| --- | --- | --- |
| 403 | `COMMON_FORBIDDEN` | 로그인했지만 요청 대상에 대한 조회 또는 변경 권한이 없음 |
| 400 | `COMMON_INVALID_REQUEST` | 필수값이 없거나 형식 또는 값의 범위가 올바르지 않음 |
| 404 | `COMMON_NOT_FOUND` | 경로에 지정한 ID에 해당하는 대상을 찾을 수 없음 |
| 401 | `COMMON_UNAUTHORIZED` | Access Token이 없거나 만료되었거나 올바르지 않음 |
| 409 | `SETTLEMENT_CANCELLATION_NOT_ALLOWED` | 이미 수령 확인이 있거나 취소 가능한 정산 상태가 아님 |
| 409 | `SETTLEMENT_EXPENSE_UNAVAILABLE` | 선택한 지출 중 한 건 이상이 수정 중이거나 다른 정산에 포함돼 있거나, 없거나 삭제됐거나 이 여행의 지출이 아님 |
| 409 | `SETTLEMENT_PREPARATION_INVALID` | 정산 준비가 취소, 만료 또는 발행됐거나, 요청한 관리자가 시작한 준비가 아니거나 잠금 토큰이 다름 |
| 409 | `SETTLEMENT_PREVIEW_MISMATCH` | 미리보기를 하지 않았거나 요청한 정산 방식이 마지막 미리보기의 방식과 다름 |
| 409 | `SETTLEMENT_RECEIPT_NOT_ALLOWED` | 현재 정산 상태 또는 탈퇴하거나 여행을 나간 수령인의 관계로 수령 확인할 수 없음 |
