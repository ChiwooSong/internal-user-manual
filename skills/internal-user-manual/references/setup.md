# 환경 준비와 설치

## 설치 위치

`internal-user-manual/` 폴더 전체를 대상 저장소의 `.claude/skills/` 아래에 둔다. 개인 공용으로 사용할 때는 `~/.claude/skills/` 아래에 둔다. ZIP을 받은 경우에도 폴더를 풀어서 사용한다. 이 스킬은 명령 실행과 사내망 접속이 가능한 Claude Code 환경을 전제로 하며, Claude 웹에 ZIP을 올리는 것만으로 로컬 소스·사내망 접근이 생기지 않는다.

## playwright-cli 의존성

먼저 대상 환경의 명령과 설치된 스킬을 확인한다. 프로젝트 `.claude/skills/playwright-cli/SKILL.md`, 개인 `~/.claude/skills/playwright-cli/SKILL.md`, 사용자가 지정한 경로 순으로 실제 존재하는 파일을 찾고 읽는다. 프로젝트가 `.agents/skills/`에 설치했다면 그 위치도 확인한다.

```text
node --version
playwright-cli --version
playwright-cli --help
```

공식 패키지의 설치 예시는 다음과 같다. 기존 회사 패키지 배포 정책과 설치된 버전을 우선하고, 매 실행마다 최신 버전으로 갱신하지 않는다. 기존 설치가 없고 설치가 작업 범위에 포함될 때 대상 프로젝트 디렉터리에서 실행한다.

```text
npm install -g @playwright/cli@latest
playwright-cli install --skills
```

공식 안내의 Node.js 요구 버전은 20 이상이다. 브라우저 실행 파일이 없을 때는 설치된 CLI 도움말의 설치 절차를 확인한다. 로컬 Playwright를 사용하는 프로젝트라면 해당 버전의 CLI 지원 여부와 공식 스킬을 확인해서 사용하고, 존재하지 않는 명령을 추정해 실행하지 않는다.

폐쇄망에서는 사내 레지스트리·승인된 패키지·미리 준비된 브라우저를 사용한다. 소스나 화면을 외부 서비스로 올려 접근 제한을 우회하지 않는다. CLI 또는 스킬을 준비할 수 없으면 소스 조사까지만 진행하고, 브라우저 검증은 미실행으로 기록한다.

## 실행 예시

Claude Code에서 대상 프로젝트를 열고 다음처럼 요청한다. 경로와 URL은 실제 대상에 맞게 바꾼다.

```text
/internal-user-manual
소스: C:/work/expense-portal
URL: http://localhost:3000
환경: 로컬 테스트, 외부 알림 비활성화
대상: 일반 직원과 결재자
범위: 경비 신청 작성·제출·반려 후 재신청·승인 현황 조회
권한: 제공한 테스트 계정과 샘플 신청서로 생성·수정·제출·반려 가능
출력: docs/user-manual/ 에 한국어 Markdown과 스크린샷
```

```text
/internal-user-manual
기존 docs/user-manual/manual.md를 이번 변경사항에 맞게 갱신해줘.
소스와 테스트 서버는 현재 프로젝트 설정을 사용하고,
변경된 조회 필터와 파일 업로드 절차를 실제 화면에서 재확인해줘.
```

비밀번호·토큰을 요청문에 적도록 유도하지 않는다. 사용자가 직접 로그인하거나 회사에서 정한 비밀정보 전달 방식을 사용한다.

## 공식 근거

작성 시 확인일: 2026-12-01. 실행할 때는 설치된 버전의 도움말과 스킬을 우선한다.

- [Claude Code Skills](https://code.claude.com/docs/en/skills): 스킬 위치와 호출 방식.
- [Microsoft playwright-cli](https://github.com/microsoft/playwright-cli): 패키지·스킬 설치와 환경 요구사항.
- [공식 playwright-cli SKILL.md](https://github.com/microsoft/playwright-cli/blob/main/skills/playwright-cli/SKILL.md): 브라우저 명령과 세션별 참고 문서.
