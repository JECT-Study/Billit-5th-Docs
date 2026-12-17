# 유저 설계서

## 개요

이 설계서는 회원 행의 저장 구조, 프로필 이미지의 저장과 변경, 회원이 탈퇴할 때 서버가 데이터를 삭제하고 보존하는 처리를 다룬다.
가입 중 회원 행과 가입 전용 토큰은 [인증 설계서](authentication.md#가입-전용-토큰)를 따른다.
업무 규칙은 [유저 정책서](../policy/user.md)를 따른다.

## 회원과 탈퇴

### 저장 데이터

| 이름 | 타입 | 제약 | 뜻 |
| --- | --- | --- | --- |
| `member.social_provider` | `auth_provider` | NOT NULL | 소셜 제공자. `GOOGLE`, `APPLE`, `KAKAO` 중 하나 |
| `member.social_provider_user_id` | `VARCHAR(255)` | NULL | 제공자 내부 사용자 ID. NULL이면 탈퇴 처리로 지운 회원임 |
| `member.nickname` | `VARCHAR(10)` | NULL | 계정 닉네임. NULL이면 가입 중이거나 탈퇴 회원임 |
| `member.profile_image_key` | `VARCHAR(255)` | NULL | 프로필 이미지의 Object Storage 객체 키. NULL이면 미등록이거나 탈퇴 회원임 |
| `member.status` | `member_status` | NOT NULL | 회원 상태. `PENDING`, `ACTIVE`, `WITHDRAWN` 중 하나 |
| `member.withdrawn_at` | `TIMESTAMPTZ` | NULL | 탈퇴 시각. NULL이면 탈퇴하지 않은 회원임 |
| `member.registration_token_issued_at` | `TIMESTAMPTZ` | NULL | 마지막 가입 전용 토큰 발급 시각. NULL이면 발급 시각을 기록하지 않은 행이며 주기 정리 대상이 아님 |
| `withdrawal_reason.id` | `UUID` | NOT NULL | 사유 행 ID. 저장 순서가 드러나지 않는 무작위 값 |
| `withdrawal_reason.withdrawal_id` | `UUID` | NOT NULL | 한 번의 탈퇴에서 고른 사유 행을 묶는 임의 값 |
| `withdrawal_reason.reason` | `withdrawal_reason_type` | NOT NULL | 탈퇴 사유. `SETTLEMENT_DONE`, `NO_CURRENCY`, `NO_FEATURE`, `OTHER_SERVICE`, `ETC` 중 하나 |
| `withdrawal_reason.other_reason_text` | `VARCHAR(255)` | NULL | `기타` 사유의 입력 내용. NULL이면 입력하지 않음 |
| `withdrawal_reason.withdrawn_on` | `DATE` | NOT NULL | 탈퇴 날짜(한국 시간) |

- `member`에는 `UNIQUE (social_provider, social_provider_user_id)` 제약을 둔다. `social_provider_user_id`가 NULL인 행끼리는 중복을 허용한다.
- 서버는 계정 닉네임의 중복을 허용한다. 여행에서는 [여행방 닉네임](../policy/trip.md#여행방-닉네임)을 쓴다.
- 서버는 `member`에 만료되는 URL 대신 Object Storage 객체 키만 저장한다. 근거: [Issue #57 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/57)
- `member`에는 이름과 나이 컬럼을 두지 않는다. 가입할 때 이름과 나이를 입력받지 않는다([가입 입력 항목](../policy/user.md#가입-입력-항목)).
- `withdrawal_reason`에는 회원 ID, 여행 ID와 같이 탈퇴 회원을 찾을 수 있는 값을 두지 않는다.
- 서버는 `withdrawal_id`를 탈퇴할 때마다 임의로 만들고, 회원 ID나 탈퇴 시각에서 만들지 않는다.
- 서버는 `withdrawal_reason`에 탈퇴 시각 대신 날짜만 저장한다. 시각을 저장하면 `member.withdrawn_at`과 맞춰 사유를 회원에 이어 붙일 수 있기 때문이다.
- 서버는 사유 행 ID를 일련번호 대신 무작위 UUID로 만든다. 일련번호는 같은 날 탈퇴한 회원을 `withdrawn_at` 순으로, 사유 행을 ID 순으로 세워 짝지을 수 있기 때문이다.
- 하루에 한 명만 탈퇴한 날은 날짜만으로 그 회원의 사유를 알 수 있다. 사유 통계에 날짜가 필요해 이 경우는 막지 않는다. 운영 DB 조회는 개인정보 취급자로 제한하고 접속 기록을 남긴다([운영 개인정보 설계서](operations-privacy.md)).
- 회원이 사유를 여러 개 고르면 서버는 사유마다 한 행을 저장하고 같은 `withdrawal_id`를 넣는다. 사유를 고른 탈퇴 건수는 `withdrawal_id`의 개수로 센다.
- 사유를 고르지 않은 탈퇴는 사유 행을 남기지 않는다. 전체 탈퇴 건수는 `member.withdrawn_at`이 있는 행으로 센다.
- `other_reason_text`는 `reason = ETC`인 행에만 값이 있다.

### 처리 흐름

다음은 회원 탈퇴 요청의 호출 순서다.

```mermaid
sequenceDiagram
    autonumber
    participant App as 앱
    participant Server as 서버
    participant DB as DB
    participant Apple as Apple
    participant Storage as Object Storage

    App->>Server: POST /api/v1/me/withdrawal
    Server->>DB: BEGIN
    Server->>DB: 회원 행 SELECT FOR NO KEY UPDATE
    Server->>DB: 관련 정산 행 SELECT FOR NO KEY UPDATE (정산 ID 오름차순)
    Server->>DB: 탈퇴 즉시 바꾸는 행 변경 (trip, trip_member는 정산 행 다음)
    alt 변경 성공
        Server->>DB: COMMIT
        opt Apple 로그인 회원
            Server->>Apple: POST /auth/revoke
            Apple-->>Server: 해지 결과
            Server->>DB: 해지 성공 때 Apple Refresh Token 삭제
        end
        opt 프로필 이미지를 등록한 회원
            Server->>Storage: 프로필 이미지 삭제
        end
        Server-->>App: 204 No Content
    else 변경 실패
        Server->>DB: ROLLBACK
        Server-->>App: 오류 응답
    end
```

다음 표는 테이블별로 서버가 탈퇴 회원의 데이터를 바꾸는 시점과 방식이다.

| 테이블 | 대상 행 | 시점 | 처리 |
| --- | --- | --- | --- |
| `member` | 탈퇴 회원 | 탈퇴 즉시 | `social_provider_user_id`, `nickname`, `profile_image_key`와 선택 동의 시각(`marketing_push_agreed_at`, `marketing_night_push_agreed_at`, `ocr_agreed_at`)을 NULL로 비우고 `WITHDRAWN`으로 바꿈 |
| `push_ticket`, `push_device`, `notification_setting`, `notification` | 탈퇴 회원의 푸시 티켓, 푸시 토큰, 알림 설정과 받은 알림 | 탈퇴 즉시 | 행을 삭제함. `push_ticket`은 그 회원 기기의 토큰으로 보낸 티켓이며 `push_device`보다 먼저 삭제하고, `push_device`는 `auth_session`보다 먼저 삭제함([알림 설계서](notification.md)) |
| `auth_session` | 탈퇴 회원의 로그인 세션 | 탈퇴 즉시 | 행을 삭제함 |
| `trip_member` | 탈퇴 회원의 참여 행 | 탈퇴 즉시 | `trip_nickname`을 NULL로 비우고 `WITHDRAWN`으로 바꿈 |
| `manual_exchange_rate` | 탈퇴 회원이 등록한 개인 환율 기록 | 탈퇴 즉시 | 행을 삭제함 |
| `trip` | 탈퇴 회원이 관리자인 여행 | 탈퇴 즉시 | `deleted_at`을 기록함 |
| `expense_draft` | 탈퇴 회원이 저장한 지출 임시저장본과 탈퇴 회원이 관리자인 여행의 모든 지출 임시저장본 | 탈퇴 즉시 | `trip.deleted_at`을 기록한 뒤에 행을 삭제함 |
| `settlement` | 탈퇴 회원이 관리자인 여행의 `DRAFT` | 탈퇴 즉시 | 지출 점유를 풀고 `deleted_at`을 기록함 |
| `settlement_expense`, `settlement_expense_share` | `COMPLETED`, `CANCELED` 정산에서 탈퇴 회원이 결제한 포함 지출 | 탈퇴 즉시 | 포함 지출 행과 그 부담액 행을 삭제함 |
| `settlement_expense_share` | `COMPLETED`, `CANCELED` 정산에서 다른 참여자가 결제한 포함 지출의 탈퇴 회원 부담액 | 탈퇴 즉시 | 행을 삭제함 |
| `transfer` | `COMPLETED`, `CANCELED` 정산에서 탈퇴 회원이 송금인이나 수령인인 송금 관계 | 탈퇴 즉시 | 행을 삭제함 |
| `transfer` | `IN_PROGRESS` 정산에서 탈퇴 회원과 이미 탈퇴한 상대 사이의 송금 관계, 관리자 탈퇴로 함께 탈퇴한 비로그인 참여자가 한쪽이나 양쪽인 관계 중 상대도 탈퇴한 관계 | 탈퇴 즉시 | 행을 삭제하고, 지운 행이 있는 정산의 `records_deleted_at`이 비어 있으면 기록함. 비로그인 참여자를 탈퇴로 바꾼 뒤에 지움 |
| `withdrawal_reason` | 회원이 고른 사유 | 탈퇴 즉시 | 사유마다 행을 저장함 |
| `apple_refresh_token` | Apple 로그인 회원의 토큰 | 탈퇴를 커밋한 뒤 | Apple이 해지를 성공으로 응답하면 행을 삭제함 |
| `settlement_expense`, `settlement_expense_share`, `transfer` | `IN_PROGRESS` 정산의 탈퇴 회원 기록 | 정산이 완료될 때 즉시, 또는 탈퇴일로부터 90일이 지난 뒤의 배치 | 탈퇴 즉시 삭제하는 행과 같은 범위를 삭제함 |
| `expense_item`, `expense_item_member` | 탈퇴 회원이 결제한 지출의 품목 | 그 지출을 포함한 정산이 완료되거나 탈퇴일로부터 90일이 지난 뒤의 배치 | 품목 행을 삭제함 |
| `expense`, `expense_share_amount` | 탈퇴 회원이 결제한 지출 | 탈퇴일로부터 90일이 지난 뒤의 배치 | 지출 행과 남은 하위 행을 삭제함 |
| `expense`, `expense_share_amount`, `expense_item`, `expense_item_member`, `manual_exchange_rate` | 탈퇴 회원이 관리자인 여행에서 정산 스냅샷이 참조하지 않는 행 | 관리자의 탈퇴일로부터 90일이 지난 뒤의 배치 | 행을 삭제함 |
| `member_consent` | 탈퇴 회원의 약관 동의 기록 | 탈퇴일로부터 1년이 지난 뒤의 배치 | 행을 삭제함 |
| `login_history` | 회원의 로그인 기록 | 기록일로부터 3개월이 지난 뒤의 배치 | 행을 삭제함 |

- 관련 정산 행은 탈퇴 회원이 포함 지출의 결제자나 부담자이거나 송금 관계의 송금인이나 수령인인 발행 정산과, 탈퇴 회원이 관리자인 여행의 `DRAFT`다.
- 서버는 `withdrawal_reason` 행을 삭제하지 않는다. 근거: [Issue #193 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/193)
- 서버는 탈퇴 회원의 `trip_nickname`을 다른 문구로 바꾸지 않고 NULL로 비운다. `탈퇴한 사용자 N`은 조회할 때 같은 여행 탈퇴 회원의 `member.withdrawn_at` 순서로 정하므로 저장하지 않는다.
- 공동 기록에서 탈퇴 회원은 참여자 상태 `WITHDRAWN`으로 구분한다. 표시 문구는 [공동 기록과 미완료 정산](../policy/user.md#공동-기록과-미완료-정산)을 따른다.
- `UNIQUE (trip_id, trip_nickname)`은 NULL끼리 중복으로 보지 않으므로, 같은 여행에서 여러 회원이 탈퇴해도 서버는 제약 위반 없이 닉네임을 비운다. 제약은 [여행 설계서](trip.md#저장-데이터)를 따른다.
- 서버는 탈퇴 회원이 결제한 포함 지출을 정산서 스냅샷에서 삭제할 때 결제자 연결만 끊지 않고 그 지출의 부담액 행까지 삭제한다. 근거: [Issue #190 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/190)
- 서버는 정산서 스냅샷이나 송금 관계를 삭제한 정산에 `settlement.records_deleted_at`을 기록한다. 컬럼은 [정산서 조회](settlement.md#정산서-조회)를 따른다.
- 수령 확인으로 정산이 완료되면 서버는 같은 트랜잭션에서 그 정산의 탈퇴 회원 기록을 삭제하고 `records_deleted_at`을 기록한다.
- 서버는 조회할 때 보존 기간을 계산하지 않는다. 탈퇴일로부터 90일이 지난 기록은 그 뒤 첫 배치가 삭제하므로, 배치 전까지 하루 안의 기간 동안 응답에 남을 수 있다.
- 서버 배치는 보존 기간이 끝난 기록을 매일 삭제한다.
- Apple 로그인 회원이 탈퇴하면 서버는 저장한 Apple Refresh Token으로 Apple 토큰 해지 API(`/auth/revoke`)를 호출한다. 토큰의 저장 구조는 [소셜 로그인](authentication.md#소셜-로그인)을 따른다.
- 프로필 이미지를 등록한 회원이 탈퇴하면 서버는 탈퇴 직전의 `member.profile_image_key`가 가리키던 파일을 Object Storage에서 삭제한다.
- 서버는 개인 정산서를 저장하지 않고, 정산과 송금 데이터로 조회할 때마다 만든다.
- 서버는 탈퇴 회원의 개인 정산서를 [공동 기록 표시 기준](../policy/user.md#공동-기록과-미완료-정산)에 따라 다른 참여자에게 반환하지 않는다.

### 트랜잭션과 동시성

- 서버는 탈퇴 즉시 바꾸는 행을 한 트랜잭션에서 바꾼다.
- 탈퇴 트랜잭션은 회원 행을 `FOR NO KEY UPDATE`로 먼저 잠그고, 관련 정산 행을 `trip`, `trip_member` 행보다 먼저 잠근다. 근거: [Issue #184 논의 결과](https://github.com/JECT-Study/Billit-5th-Docs/issues/184)
- 탈퇴 트랜잭션은 관련 정산 행을 정산 ID 오름차순으로 잠근다.
- 서버는 정산 행을 잠근 뒤 다시 읽은 정산 상태로 탈퇴 즉시 삭제할 행을 정한다.
- 서버는 Apple 토큰 해지 API를 탈퇴 트랜잭션을 커밋한 뒤 트랜잭션 밖에서 호출한다.
- 서버는 탈퇴 트랜잭션을 커밋한 뒤 트랜잭션 밖에서 프로필 이미지 파일을 삭제한다.
- 여행 참여는 회원 행을 `FOR SHARE`로 먼저 잠근다. 탈퇴가 먼저 커밋되면 참여는 탈퇴 회원으로 보고 거절하므로 탈퇴 회원의 참여자 행이 남지 않는다.
- 지출 임시저장본 생성도 회원 행을 `FOR SHARE`로 먼저 잠그므로 탈퇴 회원의 지출 임시저장본 행이 남지 않는다([지출 임시저장본](expense.md#지출-임시저장본)).
- 탈퇴 트랜잭션은 탈퇴 회원이 관리자인 여행의 `trip.deleted_at`을 기록한 뒤에 `expense_draft` 행을 삭제한다. 다른 참여자의 지출 임시저장본 생성이 `trip` 행을 `FOR SHARE`로 잠그기 때문이다.
- 이때 서버는 그 여행의 `expense_draft` 행과 탈퇴 회원이 저장한 `expense_draft` 행을 한 쿼리로 지출 임시저장본 ID 오름차순으로 잠가 삭제한다. 두 범위를 나눠 삭제하면 두 관리자의 동시 탈퇴가 교착하기 때문이다.
- 배치는 정산 하나의 탈퇴 회원 기록 삭제와 `records_deleted_at` 기록을 한 트랜잭션에서 한다.
- 배치가 `IN_PROGRESS` 정산의 기록을 삭제한 뒤 확인하지 않은 송금 관계가 남지 않으면, 서버는 같은 트랜잭션에서 그 정산을 `COMPLETED`로 바꾸고 남은 탈퇴 회원 기록도 삭제한다.
- 배치는 정산 행을 잠근 뒤 그 정산의 스냅샷과 송금 관계를 삭제한다.
- 배치는 탈퇴 회원이 결제한 지출의 포함 지출 행을 지출 행보다 먼저 삭제한다.
- 배치는 지출 행을 삭제하기 전에 그 지출을 참조하는 `notification` 행을 삭제한다. 저장 구조는 [알림 설계서](notification.md#알림-발송과-알림함)를 따른다.

### 실패 처리

- 탈퇴 트랜잭션이 실패하면 서버는 탈퇴 즉시 바꾸는 변경을 모두 롤백한다.
- 탈퇴 트랜잭션이 실패하면 서버는 Apple 토큰 해지 API를 호출하지 않는다.
- 탈퇴 트랜잭션이 실패하면 서버는 프로필 이미지 파일을 삭제하지 않는다.
- Apple이 해지를 거절하거나 응답하지 않아도 서버는 탈퇴를 되돌리지 않는다.
- Apple이 해지를 거절하거나 응답하지 않으면 서버는 저장한 Apple Refresh Token을 삭제하지 않는다.
- 탈퇴 회원의 Apple Refresh Token이 남아 있으면 서버 배치는 매일 해지를 다시 요청한다.
- 다시 요청한 해지를 Apple이 성공으로 응답하면 서버는 Apple Refresh Token을 삭제한다.
- 저장한 Apple Refresh Token을 복호화하지 못하면 서버는 해지를 요청하지 않고 그 토큰을 즉시 삭제한다.
- 복호화하지 못한 토큰을 삭제하면 서버는 경보를 보내는 오류 로그를 남긴다.
- 프로필 이미지 파일을 삭제하지 못해도 서버는 탈퇴를 되돌리지 않는다.
- 프로필 이미지 파일을 삭제하지 못하면 서버는 경고 로그를 남긴다.

### 검증

- 회원이 탈퇴하면 서버는 그 회원이 결제한 `COMPLETED` 정산의 포함 지출 행과 부담액 행을 삭제한다.
- 회원이 탈퇴하면 서버는 `COMPLETED` 정산에서 다른 참여자가 결제한 포함 지출의 그 회원 부담액 행을 삭제한다.
- 회원이 탈퇴하면 서버는 그 회원이 송금인이나 수령인인 `CANCELED` 정산의 송금 관계를 삭제한다.
- 탈퇴 회원의 기록을 삭제한 정산에는 서버가 `records_deleted_at`을 기록한다.
- 탈퇴일로부터 90일이 지나지 않은 동안 서버는 `IN_PROGRESS` 정산에서 탈퇴 회원이 결제한 포함 지출 행을 유지한다.
- 수령 확인으로 정산이 완료되면 서버는 그 정산의 탈퇴 회원 기록을 같은 요청에서 삭제한다.
- 배치가 마지막 미확인 송금 관계를 삭제하면 서버는 그 정산을 `COMPLETED`로 바꾼다.
- 회원이 사유를 골라 탈퇴하면 서버는 사유 행에 탈퇴 시각이 아닌 탈퇴 날짜를 저장한다.
- 회원이 탈퇴하면 서버는 그 회원이 저장한 `expense_draft` 행을 모두 삭제한다.
- 관리자가 탈퇴하면 서버는 그 관리자의 여행에 다른 참여자가 저장한 `expense_draft` 행도 삭제한다.
- 같은 날 두 회원이 탈퇴하면 사유 행 ID의 순서로 탈퇴 순서를 알 수 없다.
- 회원이 탈퇴하면 서버는 그 회원이 등록한 개인 환율 기록을 삭제한다.
- 개인 환율 기록을 삭제해도 서버는 지출의 `exchange_rate`를 바꾸지 않는다.
- 회원이 사유 3개를 고르고 탈퇴하면 서버는 같은 `withdrawal_id`를 가진 `withdrawal_reason` 행 3개를 저장한다.
- 관리자의 정산 확정과 탈퇴가 동시에 요청되면 서버는 삭제된 여행에 탈퇴 처리가 끝난 뒤 진행 중인 정산을 새로 만들지 않는다.
- Apple이 해지를 거절해도 서버는 탈퇴를 완료한다.
- Apple이 해지를 거절하면 서버는 Apple Refresh Token을 남긴다.
- 복호화할 수 없는 Apple Refresh Token이 있는 회원이 탈퇴하면 서버는 그 토큰을 삭제한다.
- 프로필 이미지를 등록한 회원이 탈퇴하면 서버는 `profile_image_key`를 NULL로 비운다.
- 프로필 이미지를 등록한 회원이 탈퇴하면 서버는 그 이미지 파일을 삭제한다.
- 프로필 이미지 파일을 삭제하지 못해도 서버는 탈퇴를 완료한다.
- 탈퇴 트랜잭션이 롤백되면 서버는 프로필 이미지 파일을 삭제하지 않는다.

## 프로필 이미지

서버는 회원이 업로드한 프로필 이미지를 Object Storage의 비공개 버킷에 저장한다.
프로필을 조회하거나 이미지를 변경할 때마다 이미지 URL을 새로 만든다.
앱은 Object Storage에 직접 업로드하지 않고 이미지를 서버로 보낸다.
허용 형식, 용량과 오류 응답은 [프로필 이미지 변경 API](../api-spec/user.md#user-05-프로필-이미지-변경)를, 업무 규칙은 [유저 정책서](../policy/user.md#프로필-이미지)를 따른다.

### 처리 흐름

다음은 프로필 이미지 변경 요청의 호출 순서다.

```mermaid
sequenceDiagram
    autonumber
    participant App as 앱
    participant Server as 서버
    participant Storage as Object Storage
    participant DB as DB

    App->>Server: PUT /api/v1/me/profile-image
    Server->>Server: 빈 파일, 용량과 실제 형식 검사
    Server->>Storage: 새 객체 키로 이미지 업로드
    Server->>DB: BEGIN
    Server->>DB: 가입 완료 회원 행 SELECT FOR NO KEY UPDATE
    Server->>DB: profile_image_key를 새 객체 키로 변경
    alt 변경 성공
        Server->>DB: COMMIT
        opt 이전 이미지 있음
            Server->>Storage: 이전 이미지 삭제
        end
        Server-->>App: 200 새 이미지 URL
    else 변경 실패
        Server->>DB: ROLLBACK
        Server->>Storage: 새 이미지 삭제
        Server-->>App: 오류 응답
    end
```

- 서버는 객체 키를 `profile-images/{회원 ID}/{UUID}.{확장자}` 형식으로 만든다.
- UUID는 요청마다 새로 만드는 무작위 값이다.
- 확장자는 서버가 판단한 형식에 따라 `jpg`, `png`, `webp` 중 하나다.
- 서버는 원본 파일명을 객체 키에 쓰지 않는다.
- 서버는 Part의 Content-Type이 아니라 판단한 형식의 미디어 타입으로 이미지를 저장한다.
- 서버는 이미지 URL을 만들 때 객체 키에 1시간 동안 유효한 읽기 서명을 붙인다.
- 서버는 이미지 URL을 만들 때 Object Storage에 요청하지 않는다.
- 프로필 이미지를 등록하지 않은 회원이 내 프로필을 조회하면 서버는 이미지 URL을 만들지 않고 `null`을 반환한다.

### 트랜잭션과 동시성

- Object Storage에 이미지를 업로드하는 동안 서버는 DB 트랜잭션을 열지 않는다.
- 서버는 이미지를 업로드한 뒤 트랜잭션에서 회원 행을 `FOR NO KEY UPDATE`로 잠근다.
- 잠근 회원 행이 가입 완료(`ACTIVE`) 상태이면 서버는 `profile_image_key`를 새 객체 키로 변경한다.
- 서버는 잠근 회원 행의 기존 `profile_image_key`를 이전 이미지의 객체 키로 읽는다.
- 서버는 트랜잭션을 커밋한 뒤 이전 이미지 파일을 삭제한다.
- 같은 회원의 변경 요청이 겹치면 서버는 회원 행 잠금으로 요청의 순서를 정한다.
- 같은 회원의 변경 요청이 겹치면 서버는 마지막에 커밋한 요청의 이미지만 남긴다.
- 이미지를 업로드하는 동안 탈퇴가 먼저 커밋되면 서버는 이미지 변경을 `401 COMMON_UNAUTHORIZED`로 거절한다.
- 탈퇴가 먼저 커밋되어 이미지 변경을 거절하면 서버는 새로 업로드한 이미지를 삭제한다.
- 이미지 변경이 먼저 커밋되면 서버는 탈퇴할 때 변경된 이미지 파일을 삭제한다.

### 실패 처리

- 검사에 실패하면 서버는 `400`, `413` 또는 `415`로 거절한다.
- 검사에 실패하면 서버는 Object Storage와 DB를 호출하지 않는다.
- 업로드에 실패하면 서버는 `profile_image_key`를 바꾸지 않는다.
- Object Storage를 쓸 수 없거나 일시 장애가 있어 업로드에 실패하면 서버는 `503 COMMON_SERVICE_UNAVAILABLE`로 응답한다.
- 가입 완료 상태의 회원 행을 찾지 못하면 서버는 트랜잭션을 롤백한다.
- 가입 완료 상태의 회원 행을 찾지 못하면 서버는 `401 COMMON_UNAUTHORIZED`로 거절한다.
- DB 오류로 `profile_image_key`를 바꾸지 못하면 서버는 트랜잭션을 롤백한다.
- 트랜잭션을 롤백하면 서버는 새로 업로드한 이미지를 삭제한다.
- 새로 업로드한 이미지를 삭제하지 못해도 서버는 원래 오류로 응답한다.
- 새로 업로드한 이미지를 삭제하지 못하면 서버는 경고 로그를 남긴다.
- 이전 이미지를 삭제하지 못해도 서버는 `200`과 새 이미지 URL을 반환한다.
- 이전 이미지를 삭제하지 못하면 서버는 경고 로그를 남긴다.
- Object Storage를 쓸 수 없는 환경에서도 프로필 이미지를 등록하지 않은 회원이 내 프로필을 조회하면 서버는 `200`과 `null`을 반환한다.
- Object Storage를 쓸 수 없는 환경에서 프로필 이미지를 등록한 회원이 내 프로필을 조회하면 서버는 `503 COMMON_SERVICE_UNAVAILABLE`로 응답한다.

### 검증

- 이미지가 정확히 5 MiB(5,242,880바이트)이면 서버는 `profile_image_key`를 새 객체 키로 바꾼다.
- 이미지가 5 MiB보다 1바이트 크면 서버는 `413 USER_PROFILE_IMAGE_TOO_LARGE`로 거절한다.
- Part의 Content-Type이 `image/jpeg`여도 파일 내용이 JPEG, PNG, WebP가 아니면 서버는 `415 USER_PROFILE_IMAGE_UNSUPPORTED`로 거절한다.
- 검사에 실패하면 서버는 이전 프로필 이미지를 유지한다.
- 검사에 실패하면 서버는 Object Storage에 이미지를 업로드하지 않는다.
- 업로드에 실패하면 서버는 이전 프로필 이미지를 유지한다.
- 업로드에 실패하면 서버는 `503 COMMON_SERVICE_UNAVAILABLE`로 응답한다.
- 새 이미지로 바꾸면 서버는 이전 이미지 파일을 삭제한다.
- `profile_image_key` 변경이 실패하면 서버는 새로 업로드한 이미지를 삭제한다.
- 이전 이미지를 삭제하지 못해도 서버는 `200`과 새 이미지 URL을 반환한다.
- 같은 회원이 이미지를 동시에 바꾸면 서버는 마지막에 커밋한 요청의 이미지만 남긴다.
- 이미지를 업로드하는 동안 탈퇴가 먼저 커밋되면 서버는 `401 COMMON_UNAUTHORIZED`로 거절한다.
- 탈퇴가 먼저 커밋되어 이미지 변경을 거절하면 서버는 새로 업로드한 이미지를 삭제한다.
- 이미지 변경이 먼저 커밋된 뒤 탈퇴하면 서버는 변경된 이미지 파일을 삭제한다.
- 프로필 이미지를 등록한 회원이 내 프로필을 조회하면 서버는 1시간 동안 유효한 이미지 URL을 반환한다.
- Object Storage를 쓸 수 없는 환경에서 프로필 이미지를 등록하지 않은 회원이 내 프로필을 조회하면 서버는 `200`과 `null`을 반환한다.
- Object Storage를 쓸 수 없는 환경에서 프로필 이미지를 등록한 회원이 내 프로필을 조회하면 서버는 `503 COMMON_SERVICE_UNAVAILABLE`로 응답한다.
