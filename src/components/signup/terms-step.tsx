import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Jika TermsStep.tsx ada error, pastikan interface nya:
interface TermsStepProps {
  onNext: (terms: {
    allAgree: boolean;
    requiredTerms: { service: boolean };
    optionalTerms: { marketing: boolean };
  }) => void;
  termsState: {
    allAgree: boolean;
    requiredTerms: { service: boolean };
    optionalTerms: { marketing: boolean };
  };
}

export const TermsStep = ({ onNext, termsState }: TermsStepProps) => {
  const [allAgree, setAllAgree] = useState(termsState.allAgree);
  const [requiredTerms, setRequiredTerms] = useState(termsState.requiredTerms);
  const [optionalTerms, setOptionalTerms] = useState(termsState.optionalTerms);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);

  const allRequiredChecked = Object.values(requiredTerms).every(Boolean);

  const handleAllAgree = (checked: boolean) => {
    setAllAgree(checked);
    setRequiredTerms({
      service: checked,
    });
    setOptionalTerms({
      marketing: checked,
    });
  };

  const handleNext = () => {
    if (allRequiredChecked) {
      onNext({ allAgree, requiredTerms, optionalTerms });
    }
  };

  return (
    <Card className="w-full max-w-lg mx-auto shadow-card">
      <CardHeader>
        <CardTitle className="text-center text-4xl font-bold text-yellow-400" style={{WebkitTextStroke: '0.5px black'}}>
          약관 동의
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {/* 전체동의 */}
          <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
            <Checkbox
              id="all-agree"
              checked={allAgree}
              onCheckedChange={handleAllAgree}
              className="border-emailver-primary ring-offset-emailver-background focus-visible:ring-emailver-ring data-[state=checked]:bg-emailver-primary data-[state=checked]:text-emailver-primary-foreground"
            />
            <label htmlFor="all-agree" className="text-sm font-semibold cursor-pointer">
              전체동의
            </label>
          </div>

          {/* 필수 약관들 */}
          <div className="flex items-start space-x-3">
            <Checkbox
              id="service"
              checked={requiredTerms.service}
              onCheckedChange={(checked) =>
                setRequiredTerms(prev => ({ ...prev, service: checked as boolean }))
              }
              className="mt-1 border-emailver-primary ring-offset-emailver-background focus-visible:ring-emailver-ring data-[state=checked]:bg-emailver-primary data-[state=checked]:text-emailver-primary-foreground"
            />
            <div className="flex-1 flex items-center justify-between">
              <label htmlFor="service" className="text-sm font-medium cursor-pointer">
                <span className="text-destructive">[필수]</span> 서비스 이용약관 동의
              </label>
              <Dialog open={serviceDialogOpen} onOpenChange={setServiceDialogOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="text-sm font-medium ml-2"
                    style={{ color: '#F8C632' }}
                  >
                    더보기
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>Solvy 서비스 이용약관</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh] pr-4">
                    <div className="space-y-4 text-sm">
                      <p className="text-xs text-muted-foreground">공고일자: 2025년 12월 22일 | 시행일자: 2025년 12월 22일</p>
                      
                      <h2 className="text-lg font-bold">제1장 총칙</h2>
                      
                      <div>
                        <h3 className="font-semibold">제1조 (목적)</h3>
                        <p>이 약관은 GRIT Education(이하 "회사")이 제공하는 Solvy(이하 "서비스")의 이용조건 및 절차, 이용자와 회사의 권리와 의무, 책임 및 기타 필요한 사항을 규정함을 목적으로 합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제2조 (용어의 정의)</h3>
                        <p>이 약관에서 사용하는 용어의 정의는 다음과 같습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>회사: 서술형·논술형 자동채점 및 AI 분석 서비스 "Solvy"를 운영하는 GRIT Education을 말합니다.</li>
                          <li>서비스: 회원이 입력하거나 업로드한 서술형·논술형 답안, 평가 문항, 학습자료 등을 바탕으로 자동 채점 및 AI 기반 분석·보고서를 제공하는 웹 기반 플랫폼 및 이에 부수되는 제반 서비스를 말합니다.</li>
                          <li>회원: 회사가 정한 절차에 따라 서비스 이용계약을 체결하고, 계정을 부여받아 회사가 제공하는 서비스를 이용하는 자를 말합니다.</li>
                          <li>계정(ID): 회원 식별 및 서비스 이용을 위하여 회원이 등록한 이메일 주소와 비밀번호 조합 및 이에 부여된 내부 식별값을 말합니다.</li>
                          <li>콘텐츠: 회사가 제공하거나, 회원이 서비스를 통해 입력·업로드·생성한 문항, 지문, 답안, 채점 결과, 분석 보고서 및 기타 관련 정보를 포함한 모든 정보를 말합니다.</li>
                          <li>유료서비스: 서비스 내에서 유료로 제공되는 기능, 구독 상품, 크레딧(이하 "AI 크레딧") 기반 종량 상품, 콘텐츠 및 기타 부가 서비스를 말합니다.</li>
                          <li>사용자: 본 약관에 따라 회사가 제공하는 서비스를 이용하는 회원 또는 비회원을 말합니다.</li>
                          <li>AI 서비스: 이용자가 입력하거나 제출한 정보(예: 수업자료, 평가 문항, 답안, 텍스트, 선택값 등)를 바탕으로 자동 채점, 피드백, 분석 리포트 등을 자동 생성하여 제공하는 서비스를 말합니다.</li>
                          <li>데이터: 서비스 이용 과정에서 생성·수집되는 점수, 채점 기준 매칭 여부, 키워드 분석 결과, 로그 기록 등 정량·정성 정보를 포함하는 일체의 정보를 말합니다.</li>
                          <li>관리자: 회사가 서비스 운영을 위하여 부여하는 권한 범위 내에서 시스템을 관리하는 자를 말하며, 관리자는 원칙적으로 회원이 업로드한 답안 원문에 포함될 수 있는 개인식별정보(예: 학생 이름 등)를 열람할 수 없습니다(제9조 제4항 참조).</li>
                          <li>교사(교사 회원): 교사·교수·학원 강사·교육기관 담당자 등으로서 교사용 서비스를 이용하는 회원을 말합니다.</li>
                        </ol>
                      </div>

                      <div>
                        <h3 className="font-semibold">제3조 (약관의 게시 및 개정)</h3>
                        <p>회사는 이 약관의 내용을 회원이 쉽게 확인할 수 있도록 서비스 초기화면 또는 연결화면 등을 통해 게시합니다. 회사는 관련 법령을 위반하지 않는 범위 내에서 이 약관을 개정할 수 있습니다.</p>
                        <p className="mt-2">회사가 약관을 개정할 경우, 개정 내용과 적용일자, 개정사유를 명시하여 현행 약관과 함께 적용일자 7일 전부터 적용일자 전일까지 서비스 내 공지사항 화면 등에 공지합니다. 다만, 회원에게 불리한 내용으로 변경하는 경우 최소 30일 이상의 유예기간을 두고 공지합니다.</p>
                        <p className="mt-2">회사가 전항에 따라 개정 약관을 공지하면서 "적용일자까지 거부 의사를 표시하지 아니하면 동의한 것으로 본다"는 내용을 명시하였음에도 회원이 명시적으로 계약해지 의사를 표시하지 아니한 경우, 회원은 개정 약관에 동의한 것으로 봅니다.</p>
                        <p className="mt-2">이 약관에서 정하지 아니한 사항과 이 약관의 해석에 관하여는 전자상거래 등에서의 소비자보호에 관한 법률, 약관의 규제에 관한 법률, 기타 관계 법령 또는 상관례에 따릅니다.</p>
                        <p className="mt-2">회사는 서비스 이용과 관련하여 범죄를 예방하고 사회윤리를 존중하는 것을 내용으로 하는 윤리가이드를 서비스 내에 게시할 수 있으며, 해당 윤리가이드는 이 약관의 일부를 구성합니다. 회원은 이 약관에 동의함으로써 윤리가이드의 준수에 동의한 것으로 봅니다.</p>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제2장 이용 계약 및 회원 관리</h2>

                      <div>
                        <h3 className="font-semibold">제4조 (이용계약의 성립)</h3>
                        <p>이용계약은 회원이 되고자 하는 자(이하 "가입신청자")가 회사가 정한 회원가입 양식에 따라 이메일 주소, 비밀번호 및 기타 필수 정보를 기재하고 본 약관에 동의한 후, 회사가 발송하는 인증 메일 내 링크를 클릭하는 등 이메일 인증을 포함한 승인 절차를 완료함으로써 체결됩니다.</p>
                        <p className="mt-2">회사는 다음 각 호의 어느 하나에 해당하는 경우 이용신청을 승낙하지 않거나, 사후에 이용계약을 해지할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>타인의 이메일 주소를 무단 사용하거나, 허위 정보를 기재한 경우</li>
                          <li>필수 정보 기재를 누락하거나, 회사가 요구한 추가 확인 절차에 응하지 않은 경우</li>
                          <li>서비스 이용을 부정한 목적으로 시도한 전력이 있거나, 과거 이용제한·해지 이력이 있는 경우</li>
                          <li>기타 관련 법령 및 회사의 정책을 중대하게 위반한 사실이 있는 경우</li>
                        </ol>
                        <p className="mt-2">회사는 서비스 관련 설비 여유, 기술상 또는 업무상 필요에 따라 이용신청 승낙을 유보할 수 있으며, 이 경우 그 사유를 회원에게 안내할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제5조 (회원정보의 관리)</h3>
                        <p>회원은 서비스 이용 신청 시 제공한 정보가 정확하며 본인의 정보임을 보장하여야 합니다. 회원은 정보가 변경된 경우, 지체 없이 서비스 내 회원정보(프로필) 수정 기능을 통하여 해당 정보를 최신 상태로 변경하여야 합니다.</p>
                        <p className="mt-2">회사는 회원이 허위 정보를 제공하거나 타인의 정보를 도용하는 등 부정한 방법으로 이용신청을 한 사실이 확인되는 경우, 서비스 이용을 제한하거나 이용계약을 해지할 수 있습니다.</p>
                        <p className="mt-2">회원이 정보를 변경하지 않음으로써 발생하는 불이익에 대하여 회사는 책임을 지지 않습니다.</p>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제3장 계약 당사자의 의무</h2>

                      <div>
                        <h3 className="font-semibold">제6조 (회사의 의무)</h3>
                        <p>회사는 관련 법령과 이 약관이 금지하거나 공서양속에 반하는 행위를 하지 않으며, 이 약관이 정하는 바에 따라 지속적이고 안정적인 서비스 제공을 위하여 최선을 다합니다.</p>
                        <p className="mt-2">회사는 회원이 안전하게 서비스를 이용할 수 있도록 개인정보 보호를 위한 보안 시스템을 구축·운영하고, 개인정보처리방침을 공시하며 이를 준수합니다.</p>
                        <p className="mt-2">회사는 회원으로부터 제기되는 의견이나 불만이 정당하다고 판단하는 경우 이를 신속하게 처리하기 위하여 노력합니다. 다만, 즉시 처리가 어려운 경우 그 사유와 처리 일정을 회원에게 통지할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제7조 (회원의 의무)</h3>
                        <p>회원은 이 약관 및 회사의 공지사항, 서비스 내 이용안내 등 회사가 제공하는 각종 정책을 숙지하고 이를 준수하여야 합니다.</p>
                        <p className="mt-2">회원은 다음 각 호의 행위를 하여서는 아니 됩니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>게시판 도배를 목적으로 동일 또는 유사한 게시글 또는 의미 없는 게시글을 반복적으로 게시하는 행위</li>
                          <li>회사의 동의 없이 영리·영업·광고·홍보·정치활동·선거운동 등 본래의 용도 이외의 목적으로 서비스를 이용하는 행위</li>
                          <li>회사의 서비스를 이용하여 얻은 정보를 무단 복제·유통·조장하거나 상업적으로 이용하는 행위 및 알려지거나 알려지지 않은 버그를 악용하여 서비스를 이용하는 행위</li>
                          <li>타인을 기망하여 이익을 취하는 행위 또는 서비스 이용과 관련하여 타인에게 피해를 입히는 행위</li>
                          <li>회사 및 제3자의 저작권 등 지적재산권을 침해하는 행위</li>
                          <li>회사 및 제3자의 명예를 훼손하거나 업무를 방해하는 행위</li>
                          <li>기타 불법적이거나 부당한 행위</li>
                        </ol>
                        <p className="mt-2">회원은 관계 법령, 이 약관의 규정, 서비스와 관련하여 공지한 주의사항 및 회사가 통지하는 사항 등을 준수하여야 하며, 회사의 업무에 방해되는 행위를 하여서는 아니 됩니다.</p>
                        <p className="mt-2">회원은 본인의 계정, 비밀번호, 결제수단 정보 등에 대한 관리 책임을 부담하며, 관리 소홀로 인하여 발생한 문제에 대하여 회사는 책임을 지지 않습니다.</p>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제4장 서비스 이용</h2>

                      <div>
                        <h3 className="font-semibold">제8조 (서비스 이용)</h3>
                        <p>회원은 이 약관에 규정된 사항을 준수하여 서비스를 이용하여야 합니다.</p>
                        <p className="mt-2">회사가 회원의 이용신청을 승낙한 때부터 회원은 서비스를 이용할 수 있습니다. 다만, 일부 서비스의 경우 회사가 지정한 일자 또는 일정 요건 충족 시에만 이용할 수 있습니다.</p>
                        <p className="mt-2">서비스 이용은 원칙적으로 연중무휴, 1일 24시간을 원칙으로 합니다. 다만, 회사의 업무상 또는 기술상의 이유로 서비스가 일시 중지될 수 있으며, 이 경우 회사는 사전에 공지합니다. 부득이한 사유로 사전 공지가 어려운 경우에는 사후 공지할 수 있습니다.</p>
                        <p className="mt-2">회사는 회원 별 서비스 이용 가능 기기의 종류, 기기 대수 등을 설정 또는 변경할 수 있습니다. 회원은 회사의 공정사용정책(FUP: Fair Use Policy)에 따라 서비스를 이용하여야 합니다.</p>
                        <p className="mt-2">회원은 수업·평가 설계, 학생 학습 분석, 교사 업무 효율화 등 교육 목적 범위 내에서 합리적으로 서비스를 이용하여야 하며, 비정상적인 자동화 도구 사용, 계정 공유, 과도한 요청 발생 등을 금지합니다.</p>
                        <p className="mt-2">비정상적으로 과도한 사용량, 자동화 도구를 통한 반복 호출, 계정 공유가 합리적으로 의심되는 활동이 적발되는 경우 회사는 사전 통보 없이 계정을 일시 또는 영구적으로 제한·삭제할 수 있으며, 이에 대하여 환불 의무를 부담하지 않습니다.</p>
                        <p className="mt-2">회원은 서비스를 이용하는 과정에서 등록하거나 생성하는 정보 및 자료(예: 문항, 지문, 학생 답안, 수업자료, 첨부파일, 분석 리포트 등)에 타인의 지식재산권, 명예 기타 권리를 침해하는 요소가 존재하지 아니함을 보증합니다. 이와 관련하여 법적·윤리적 문제가 발생하거나 제3자와 분쟁이 발생하는 경우, 그 책임은 회원에게 있습니다.</p>
                        <p className="mt-2">회사는 회원이 등록 또는 생성한 정보 및 자료(이하 "데이터 등")의 적법성, 신뢰성, 유용성, 보안성, 계속적인 제공 가능성 등에 관하여 어떠한 보장도 하지 않으며, 이로 인해 발생하는 문제는 회원이 책임져야 합니다.</p>
                        <p className="mt-2">이 약관에 명시되지 않은 서비스 이용에 관한 세부 사항은 회사가 정하여 서비스 내 공지사항 화면 등에 게시하거나 별도로 공지하는 내용에 따릅니다.</p>
                        <p className="mt-2">Solvy는 교사용 서비스와 학생용 서비스로 구분될 수 있습니다. 교사용 서비스는 주로 교사·교수·학원 강사·교육기관 담당자 등을 대상으로 하며, 원칙적으로 성인(만 19세 이상)이 이용하는 것을 전제로 합니다. 학생용 서비스는 현재 출시 예정이며, 구체적인 출시 시기 및 제공 범위는 회사의 정책 및 개발·운영 사정에 따라 별도로 정하여 공지할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제9조 (서비스의 내용 및 제공)</h3>
                        <p>회사가 제공하는 서비스의 주요 내용은 다음과 같습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>서술형·논술형 답안에 대한 자동 채점 및 점수 산출</li>
                          <li>문항별 채점 근거, 키워드 분석, 부분정답·오답 판정 등 상세 채점 정보 제공</li>
                          <li>학생·학급·학교 단위 학습 분석 리포트, 성취도 분석, 문항 통계 제공</li>
                          <li>교사용 피드백 문구 자동 생성, 학습 상담용 보고서 생성 등 교사 업무 효율화 도구 제공</li>
                          <li>기타 회사가 정하는 교육·평가 관련 AI 기반 서비스</li>
                        </ol>
                        <p className="mt-2">회사는 서비스 개선 및 AI 성능 고도화를 위하여, 이용자가 서비스 이용 중 입력하거나 첨부한 정보(예: 수업자료, 문항, 답안, 예시 텍스트 등) 및 생성된 문장·채점 결과를 분석하거나 활용할 수 있습니다. 이 경우 회사는 학생·교사·학교 등 개인을 직접 식별할 수 있는 이름, 학교명 등은 가능한 범위 내에서 가명처리 또는 비식별화를 원칙으로 하며, 이를 통하여 특정 개인을 직접 식별하거나 식별 가능한 형태로 사용하지 않습니다.</p>
                        <p className="mt-2">답안에 이름 등 개인식별정보가 포함되어 입력되는 경우에도, 회사의 관리자는 원칙적으로 해당 개인식별정보를 열람할 수 없도록 기술적·관리적 조치를 취합니다. 다만, 교사 회원은 본인의 평가 운영 목적 범위에서 필요한 경우에 한하여, 자신이 입력·관리하는 자료 내에서 해당 정보를 확인할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제10조 (서비스 종류 및 변경)</h3>
                        <p>서비스는 원칙적으로 유료서비스로 제공될 수 있으며, 회사는 회원의 일부 또는 전부에게 서비스의 전부 또는 일부를 무료로 제공할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제11조 (서비스 제공의 중지)</h3>
                        <p>회사는 다음 각 호에 해당하는 경우 서비스의 전부 또는 일부를 중지할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>전기통신사업법에 따라 기간통신사업자 또는 인터넷망사업자가 서비스를 중지한 경우</li>
                          <li>정전 등으로 인해 서비스 제공이 불가능한 경우</li>
                          <li>설비의 이전, 보수 또는 공사 등 부득이한 사유가 있는 경우</li>
                          <li>시스템 장애 또는 이용자 폭주 등으로 정상적인 서비스 제공이 어려운 경우</li>
                          <li>전쟁, 천재지변, 국가 비상사태 등 이에 준하는 사유가 발생하거나 우려되는 경우</li>
                          <li>회사가 이용하는 외부 제휴업체의 장애로 인해 서비스 제공이 어려운 경우</li>
                        </ol>
                        <p className="mt-2">회사는 서비스 제공을 위한 정기점검 또는 긴급점검을 실시할 수 있으며, 그 시간은 서비스 내 공지사항 화면 등을 통해 게시합니다.</p>
                        <p className="mt-2">회사의 책임 있는 사유 없이 서비스가 일시 중단된 경우 그로 인해 회원이 입은 손해에 대하여 회사는 책임을 지지 않습니다. 다만, 회사의 고의 또는 중대한 과실이 있는 경우에는 관련 법령이 정하는 범위 내에서 책임을 부담합니다.</p>
                        <p className="mt-2">회사는 영업 양도, 분할, 합병, 콘텐츠 계약 종료 등 경영상 중대한 사유로 서비스 제공이 어려운 경우, 서비스 중단일 30일 전까지 중단 사유 및 일정을 서비스 초기화면 또는 홈페이지에 공지하고 개별 통지할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제12조 (회원 탈퇴 및 자격 상실)</h3>
                        <p>회원은 언제든지 서비스 내 탈퇴 기능을 통하여 이용계약의 해지(탈퇴)를 요청할 수 있으며, 회사는 관련 법령이 정하는 바에 따라 지체 없이 처리합니다.</p>
                        <p className="mt-2">회사는 다음 각 호에 해당하는 경우 회원 자격을 제한하거나 이용계약을 해지할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>가입 시 허위 정보를 등록한 경우</li>
                          <li>회사의 서비스 이용대금 또는 기타 회사에 대한 채무를 기일에 이행하지 않는 경우</li>
                          <li>타인의 서비스 이용을 방해하거나 정보 도용 등 전자상거래 질서를 해치는 경우</li>
                          <li>서비스를 이용하여 법령 또는 이 약관이 금지하거나 공서양속에 반하는 행위를 하는 경우</li>
                        </ol>
                        <p className="mt-2">회사가 제2항에 따라 이용제한 조치를 하는 경우, 회사는 가능하다면 다음 각 호의 사항을 회원에게 통지할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>이용제한 조치의 사유</li>
                          <li>이용제한 조치의 유형 및 기간</li>
                          <li>이용제한 조치에 대한 이의신청 방법</li>
                        </ol>
                        <p className="mt-2">회사는 다음 각 호의 사유에 대한 조사가 완료될 때까지 해당 계정의 서비스 이용을 정지할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>계정이 해킹 또는 도용되었거나 범죄에 이용되었다는 정당한 신고가 접수된 경우</li>
                          <li>그 밖에 이에 준하는 사유로 서비스 이용의 잠정 조치가 필요한 경우</li>
                        </ol>
                        <p className="mt-2">회사가 회원 자격을 제한·정지시킨 후 동일한 행위가 2회 이상 반복되거나 30일 이내에 그 사유가 시정되지 아니하는 경우 회사는 회원 자격을 상실시킬 수 있습니다.</p>
                        <p className="mt-2">회사가 회원 자격을 상실시키는 경우 회원 등록을 말소하며, 이때 회사는 회원에게 이를 통지하고, 회원 등록 말소 전에 소명할 기회를 부여할 수 있습니다.</p>
                        <p className="mt-2">회원이 이 약관을 위반하여 회사가 본 조에 따라 제재 조치를 가한 경우, 회사는 회원의 서비스 이용 중단으로 인한 손해를 배상하지 아니하며, 유료서비스 이용과 관련하여 일체의 환불 또는 보상을 하지 않습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제13조 (정보의 제공)</h3>
                        <p>회사는 회원이 서비스 이용 중 필요하다고 인정되는 다양한 정보를 전자우편, 서비스 내 알림, 문자메시지 등의 방법으로 제공할 수 있습니다. 단, 광고성 정보에 해당하는 경우 관련 법령에 따른 수신 동의 절차를 거칩니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제14조 (광고 게재)</h3>
                        <p>회사는 서비스의 운영과 관련하여 서비스 화면, 홈페이지, 전자우편 등에 광고를 게재할 수 있습니다.</p>
                        <p className="mt-2">회사가 제공하는 서비스 중 배너 또는 링크 등을 통해 타인이 제공하는 광고나 서비스에 연결될 수 있습니다.</p>
                        <p className="mt-2">제2항에 의해 타인이 제공하는 광고나 서비스에 연결될 경우, 해당 영역에서 제공되는 서비스는 회사의 서비스 영역이 아니므로 회사는 그 신뢰성, 안전성 등을 보장하지 않으며, 이로 인해 발생하는 회원의 손해에 대하여 책임을 지지 않습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제15조 (서비스 이용 및 콘텐츠 관리)</h3>
                        <p>회사는 불법 여부 또는 AI 윤리 규정 위반 여부를 판단하기 위하여 회원이 게시하거나 제공한 콘텐츠를 검토할 수 있으며, 회사의 정책 또는 관련 법령을 위반한다고 합리적으로 판단되는 경우 해당 콘텐츠를 삭제하거나 게시를 거부할 수 있습니다. 다만, 회사가 모든 콘텐츠를 사전에 검토하거나 감시할 의무를 부담하는 것은 아닙니다.</p>
                        <p className="mt-2">회원이 관계 법령 또는 이 약관을 위반하거나, 회사가 비정상적인 이용으로 판단하는 경우 회사는 해당 회원의 데이터 등을 서비스에서 삭제하거나, 계정에 대해 잠정적 또는 영구적인 이용제한을 할 수 있습니다.</p>
                        <p className="mt-2">회사는 관계 법령 또는 이 약관 위반 여부의 탐지 및 예방(위반에 대한 대응 포함)을 목적으로 회원의 서비스 이용 및 서비스상 데이터 등을 사전 또는 사후적으로 모니터링할 수 있습니다. 다만, 이는 회사가 항상 모니터링을 수행할 의무가 있음을 의미하지는 않습니다.</p>
                        <p className="mt-2">회사는 회원의 서비스 이용과 관련된 데이터 등을 백업 등의 목적으로 저장할 수 있으나, 해당 데이터를 반드시 저장할 의무를 부담하지는 않습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제16조 (저작권 등의 귀속 등)</h3>
                        <p>회원이 서비스 이용 과정에서 작성하거나 업로드한 문항, 지문, 답안, 수업자료 등 콘텐츠에 대한 저작권은 원칙적으로 해당 회원 또는 적법한 권리자에게 귀속됩니다.</p>
                        <p className="mt-2">회사는 서비스 특성상 회원이 작성한 결과물 또는 결과물 생성 과정에 노출된 정보가 타인의 저작권 또는 지적재산권을 침해하지 않음을 보장하지 않습니다. 회원이 서비스에서 작성하거나 생성한 결과물의 사용으로 인해 발생하는 모든 책임은 회원 본인에게 있습니다.</p>
                        <p className="mt-2">회원은 회사에 대하여, 서비스 제공 및 품질 개선, 서비스 홍보, 새로운 서비스 개발을 위하여 필요한 범위 내에서, 회원이 서비스에 업로드하거나 생성한 콘텐츠 및 결과물을 무상·비독점적으로 이용(저장, 복제, 수정, 공중송신, 전시, 배포, 2차적 저작물 작성 등)할 수 있는 권리를 부여합니다. 회사는 이 과정에서 가능한 범위 내에서 가명처리 또는 비식별화를 원칙으로 합니다.</p>
                        <p className="mt-2">회사는 서비스 이용 약관 및 개인정보처리방침에서 정한 경우를 제외하고, 회원의 파일 및 데이터를 제3자와 공유하지 않습니다.</p>
                        <p className="mt-2">회원은 서비스 이용 과정에서 입력한 모든 글, 이미지 및 기타 자료가 제3자의 지적재산권 또는 기타 권리를 침해하지 않음을 보증하며, 위반으로 인해 제3자와 분쟁이 발생하는 경우 회원은 회사를 면책하고, 회사에 발생한 손해를 배상하여야 합니다.</p>
                        <p className="mt-2">본 조의 내용은 회사가 서비스를 운영하는 동안 유효하며, 회원 탈퇴 후에도 관련 법령이 허용하는 범위 내에서 계속 적용됩니다.</p>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제5장 유료 서비스</h2>

                      <div>
                        <h3 className="font-semibold">제17조 (대금결제)</h3>
                        <p>회원이 유료서비스를 이용하기 위하여 결제할 수 있는 방법은 회사가 제공하는 결제 수단에 따릅니다. 유료서비스는 구독형(정액제) 및 AI 크레딧 기반 종량형(크레딧형)을 포함하여 운영될 수 있습니다.</p>
                        <p className="mt-2">회사는 서비스 내 화면을 통해 유료서비스의 상품 구성, 가격, 결제 조건, 이용기간, 자동결제(해당 시) 여부 등 핵심 정보를 알기 쉽게 표시합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제18조 (환불 규정)</h3>
                        <p>회사는 다음 각 호에 해당하는 경우 이용요금을 환불합니다. 단, 일부 기간 동안 정상적으로 유료서비스 이용이 가능하였던 경우 해당 기간에 상응하는 이용금액을 공제한 나머지 금액을 환불합니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>구매 후 7일 이내에 유료서비스 이용이 개시되지 않은 경우</li>
                          <li>회사의 네트워크 또는 시스템 장애로 상당 기간 서비스 이용이 불가능한 경우</li>
                          <li>회사의 귀책사유로 인하여 유료서비스의 정상적인 이용이 현저히 어려운 경우</li>
                        </ol>
                        <p className="mt-2">다음 각 호에 해당하는 경우 회사는 이용요금을 환불하지 않습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>회사가 제12조에 따라 회원에게 제재 조치를 취한 경우</li>
                          <li>서비스 이용 기간 중 회원이 자의로 이용계약 해지(탈퇴)를 요청한 경우</li>
                          <li>기타 서비스 특성상 환불이 부적절하다고 약관 또는 개별 운영정책에서 정한 경우</li>
                        </ol>
                        <p className="mt-2 font-semibold">구독형 서비스의 부분 환불 조건은 다음과 같습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>환불 접수일 기준 서비스 이용 기간이 1개월을 초과하는 경우, 환불 신청일이 속하는 이용기간(월)을 제외한 나머지 잔여 기간에 해당하는 금액을 환불합니다.</li>
                          <li>이용기간은 결제일로부터 다음 결제일 전일까지로 하며, 해당 기간 종료 시까지 서비스 이용 권한이 유지될 수 있습니다.</li>
                          <li>환불 산정은 환불 접수일을 기준으로 하며, 회사의 별도 정책이 있는 경우 그에 따릅니다.</li>
                        </ol>
                        <p className="mt-2">이용요금을 환불받고자 하는 회원은 환불 사유를 명시하여 회사에 환불을 요청하여야 합니다. 회사는 회원으로부터 환불 요청을 받은 날로부터 합리적인 기간 내에 환불 요건 충족 여부를 판단하여 회원에게 통지합니다.</p>
                        <p className="mt-2">회원의 환불 요청이 환불 요건에 부합하는 경우, 회사는 관련 법령 및 내부 규정에 따라 정해진 기한 내에 환불합니다.</p>
                        <p className="mt-2">크레딧형(종량형) 상품의 소멸, 공제, 환불 등 세부 기준은 서비스 내 공지사항 또는 별도 환불정책에서 정할 수 있습니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제19조 (청약 철회)</h3>
                        <p>회원은 디지털 콘텐츠를 공급받은 날로부터 7일 이내에 청약 철회를 할 수 있습니다. 다만, 디지털 콘텐츠의 내용이 회사가 표시·광고한 내용과 다르거나 계약 내용과 다르게 이행된 경우에는 그 디지털 콘텐츠를 공급받은 날부터 1개월 이내, 그 사실을 안 날 또는 알 수 있었던 날부터 14일 이내에 청약철회가 가능합니다.</p>
                        <p className="mt-2">회원이 본 조에 의하여 청약을 철회하는 경우, 회사는 결제시의 지급수단과 동일한 지급수단으로 대금을 환불합니다.</p>
                        <p className="mt-2">본 조에 의한 청약의 철회는 회원이 서비스 내에 마련되어 있는 방법을 통하여 회사에 철회 의사를 표시한 때에 그 효력이 발생합니다.</p>
                        <p className="mt-2">회원의 환불 요청 시, 회사는 환불 요청을 접수하고 회원님의 요청과 환불규정 확인 후, 신속하여 환불합니다. 다만 회사는 회원의 AI 크레딧 이용 내역을 확인한 후 이용 내역에 따른 추가 공제금의 부과 여부와 환불금액을 책정하고 이를 회원에게 통보하여 이의가 없을 경우 환불하여 드립니다.</p>
                        <p className="mt-2">회원은 다음 각 호의 사항에 따라 회사에 유료 콘텐츠 서비스의 환불을 요청할 수 있습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>유료 콘텐츠 서비스의 취소/환불은 결제 승인일로부터 1년 이내로 제한됩니다.</li>
                          <li>최초 결제승인일 또는 유료 서비스를 제공받은 날로부터 7일 이내 취소/환불 요청 시 전액 환불해 드립니다.</li>
                          <li>최초 결제승인일 또는 유료 서비스를 제공받은 날로부터 7일 경과 후 취소/환불 요청 시 다음 각 호의 사항에 따라 환불해 드립니다.
                            <ol className="list-[lower-alpha] list-inside ml-4 mt-1">
                              <li>환불금액 = 결제금액 - 공제금액(누적콘텐츠사용금액)</li>
                              <li>정액제 상품인 서비스 이용권 공제금액 = (서비스 이용 경과 기간/서비스 이용권 구매 기간) 값을 백분율로 산출하고 이에 비례해서 구매 금액에서 제한 금액</li>
                              <li>종량제 상품인 AI 추가 이용권 공제금액 = (구매 후, AI 크레딧 이용 총 건수)/AI 크레딧 총 구매 건수 값을 백분율로 산출하고 이에 비례해서 구매 금액에서 제한 금액</li>
                              <li>누적콘텐츠사용금액 = 나) 정액제 상품 공제 금액 + 다) 종량제 상품 공제 금액</li>
                            </ol>
                          </li>
                        </ol>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제6장 AI 윤리 규정 관련</h2>

                      <div>
                        <h3 className="font-semibold">제20조 (AI 윤리 규정)</h3>
                        <p>회사는 AI 윤리를 중요하게 여기며, 서비스 이용 과정에서 발생할 수 있는 문제를 예방·방지하고 안전하고 책임 있는 AI 활용을 보장하기 위하여 자체적인 AI 윤리 규정을 제정·운영합니다.</p>
                        <p className="mt-2">회사는 사용자에게 친근하고 유익한 AI를 지향하며, 올바른 표현 도출과 개인정보 보호를 우선합니다. 이를 위하여 잘못된 정보, 편향된 정보, 차별적 결과가 최소화되도록 모델 및 서비스 운영을 지속적으로 개선하기 위해 노력합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제21조 (서비스를 사용하는 사용자의 의무)</h3>
                        <p>회원은 서비스를 악의적인 목적으로 사용할 수 없으며, 악의적인 사용을 통하여 서비스 및 회사의 평판에 위험을 초래하여서는 아니 됩니다. 여기서 악의적 사용이란, 의도적으로 부당한 차별적 의견, 혐오 표현, 부정확하거나 오용 가능성이 높은 결과를 유도하는 입력값을 제공하는 행위 등을 포함합니다.</p>
                        <p className="mt-2">회원이 서비스 이용 과정에서 생성된 AI 결과값(이하 "AI 결과값")을 SNS, 블로그, 커뮤니티, 강의자료, 보고서 등 외부에 공개하거나 제3자에게 제공하는 경우, 그 내용에 저작권 침해, 폭력적 표현, 선정적 표현, 차별적 표현, 기타 부적절하거나 제3자에게 권리침해·불이익·손해·불쾌감을 줄 수 있는 정보가 포함되어 있지 않음을 사전에 확인하여야 합니다.</p>
                        <p className="mt-2">AI 결과값과 관련하여 법적·윤리적 문제가 발생하거나 제3자와 분쟁이 발생하는 경우, 그 책임은 회원에게 있습니다.</p>
                        <p className="mt-2">회원은 서비스 이용 중 문제가 되거나 문제가 될 수 있다고 판단되는 결과물을 발견하는 경우, 가능한 범위 내에서 회사에 이를 알릴 수 있으며, 회사의 개선 조치에 협조하여야 합니다.</p>
                        <p className="mt-2">본 규정을 준수하지 않은 회원은 제4장에 따라 별도 공지 없이 이용이 정지되거나 제한될 수 있으며, 회사는 이에 관하여 책임을 부담하지 않습니다.</p>
                        <p className="mt-2">회원이 AI 결과값을 외부에 공개하는 과정에서 회사 또는 서비스의 명예·신뢰도에 중대한 손해를 입힌 경우, 그에 대한 법률상 책임을 부담합니다.</p>
                        <p className="mt-2">회원의 입력값과 결과값은 더 나은 서비스 제공 및 모델 평가, AI 성능 개선을 위한 자료로 이용될 수 있으며, 이 경우 회사는 가능한 범위 내에서 가명처리 또는 비식별화를 원칙으로 합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제22조 (AI 윤리 규정의 적용 범위)</h3>
                        <p>회사의 AI 윤리 규정은 서비스 발전과 기술 환경 변화에 따라 지속적으로 개정될 수 있으며, 회사는 개정 내용 및 시행일자를 서비스 내에 공지합니다.</p>
                        <p className="mt-2">회원이 개정된 AI 윤리 규정 시행일 이후에도 서비스를 계속 이용하는 경우, 개정된 규정에 동의한 것으로 봅니다.</p>
                      </div>

                      <h2 className="text-lg font-bold mt-6">제7장 기타</h2>

                      <div>
                        <h3 className="font-semibold">제23조 (면책 및 손해배상)</h3>
                        <p>회사 또는 회원은 본 약관을 위반하여 상대방에게 손해를 입힌 경우, 고의 또는 과실이 있는 범위 내에서 그 손해를 배상할 책임이 있습니다.</p>
                        <p className="mt-2">회사는 아래 각 호의 사유로 인하여 회원에게 발생한 손해에 대하여 책임을 지지 않습니다. 다만, 회사의 고의 또는 중대한 과실이 있는 경우에는 그러하지 않습니다.</p>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>서비스용 설비의 보수, 교체, 정기점검, 공사 등 기타 이에 준하는 사유로 서비스 이용이 불가한 경우</li>
                          <li>회원의 고의 또는 과실로 인한 서비스 이용 장애</li>
                          <li>다른 회원이 게시한 게시글·콘텐츠의 신뢰성·정확성이 부족한 경우</li>
                          <li>회원 간 또는 회원과 제3자 간에 서비스를 매개로 발생한 거래나 분쟁</li>
                          <li>무료로 제공되는 서비스 이용 과정에서 발생한 손해</li>
                          <li>회원이 서비스를 통하여 기대하는 유익 또는 결과(점수 향상, 합격, 평가 결과 등)가 실현되지 않은 경우</li>
                          <li>회원이 계정·비밀번호, 단말기 비밀번호 등을 적절히 관리하지 않아 회원정보 유출이 발생한 경우</li>
                          <li>회원의 단말기 변경, 번호 변경, OS 버전 변경, 해외 로밍, 통신사 변경 등으로 인해 서비스 일부 또는 전부를 이용할 수 없는 경우</li>
                          <li>제3자의 불법적인 서버 접근, 악성 코드·DDoS 공격 등 회사가 합리적으로 통제하기 어려운 사유로 발생한 손해</li>
                          <li>기타 회사의 귀책사유가 인정되지 않는 사유로 위 각 호에 준하는 경우</li>
                        </ol>
                        <p className="mt-2">회사가 제공하는 Solvy 자동채점 및 AI 분석 결과는 교사·교육기관의 평가를 돕기 위한 교사용 채점 보조기구에 불과하며, 법적·행정적 효력이 있는 공식 성적 또는 평가로 간주되지 않습니다. 학생에 대한 최종 점수 부여, 등급 산정, 합격·불합격 판정 등 평가 행위의 책임은 전적으로 해당 교사·교육기관에 있으며, 회사는 자동채점 결과를 단독 또는 주된 근거로 한 평가·결정에 대하여 어떠한 책임도 지지 않습니다.</p>
                        <p className="mt-2">회사는 AI 결과값의 적법성, 독창성, 배타성, 신뢰도, 정확성, 진실성, 활용 가능성, 특정 목적에의 적합성을 보장하지 아니합니다. AI 결과값의 이용과 관련하여 발생하는 모든 문제에 대한 책임은 회원에게 있으며, 회사는 이에 대하여 일체의 책임을 지지 아니합니다.</p>
                        <p className="mt-2">회사는 회원이 게시하거나 검색·추천된 정보자료의 신뢰도·정확성·적법성 등에 관하여 책임을 지지 않습니다.</p>
                        <p className="mt-2">회사는 회원이 서비스 이용과 관련하여 입은 손해 중 회원의 고의·과실에 기인한 손해 및 다른 회원으로 인해 입은 정신적 피해에 대하여 보상할 책임을 부담하지 않습니다.</p>
                        <p className="mt-2">회원이 게시 또는 전송한 자료 등과 관련하여 발생하는 손해 및 자료의 취사선택·이용과 관련하여 발생하는 모든 책임은 회원에게 있습니다.</p>
                        <p className="mt-2">회원이 이 약관을 위반함으로써 회사에 손해를 발생시킨 경우, 해당 회원은 회사에 발생한 모든 손해를 배상하여야 하며, 회사가 제3자로부터 청구를 받는 경우 이를 면책시켜야 합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제24조 (AI 채점 서비스의 성격 및 한계)</h3>
                        <ol className="list-decimal list-inside space-y-1 ml-4">
                          <li>Solvy는 서술형·논술형 평가를 지원하기 위한 AI 기반 채점 보조기구로서 제공됩니다.</li>
                          <li>본 서비스가 제공하는 채점 결과, 점수, 피드백 및 분석 정보는 교육적 참고자료이며, 최종적인 평가, 성적 부여, 의사결정에 대한 권한과 책임은 전적으로 이용자에게 있습니다.</li>
                          <li>회사는 Solvy를 통해 제공되는 채점 결과가 공식적인 평가 결과 또는 법적·행정적 판단의 근거로 사용되는 것에 대해 책임을 지지 않습니다.</li>
                          <li>AI 채점 결과는 통계적·확률적 알고리즘에 기반하여 산출되므로, 완전한 정확성, 일관성 또는 무오류성을 보장하지 않습니다.</li>
                          <li>이용자는 AI 채점 결과를 활용함에 있어 반드시 교사의 검토 및 보완 절차를 거쳐야 함을 인지하고 이에 동의합니다.</li>
                        </ol>
                      </div>

                      <div>
                        <h3 className="font-semibold">제25조 (회원에 대한 통지)</h3>
                        <p>회사가 회원에게 통지하는 경우, 회원이 제공한 전자우편 주소, 서비스 내 알림, 문자메시지 등으로 할 수 있습니다. 회사가 불특정 다수 회원에게 통지하는 경우, 7일 이상 서비스 홈페이지 또는 공지사항 화면에 게시함으로써 개별 통지에 갈음할 수 있습니다. 다만, 회원 본인의 권리·의무에 중대한 영향을 미치는 사항에 대해서는 개별 통지를 원칙으로 합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">제26조 (재판권 및 준거법)</h3>
                        <p>이 약관은 대한민국 법률에 따라 규율되고 해석됩니다. 회사와 회원은 서비스 이용과 관련하여 분쟁이 발생한 경우 이를 원만하게 해결하기 위하여 성실히 협의합니다. 회사와 회원 간 분쟁이 소송으로 이어지는 경우, 민사소송법에 따른 관할법원을 제1심 전속 관할법원으로 합니다.</p>
                      </div>

                      <div>
                        <h3 className="font-semibold">부칙</h3>
                        <p>이 약관은 2025년 12월 22일부터 시행합니다.</p>
                        <p className="mt-2">공고일자: 2025년 12월 22일</p>
                        <p>시행일자: 2025년 12월 22일</p>
                      </div>
                    </div>
                    
                    {/* Merged Privacy Policy Content */}
                    <div className="mt-8 pt-8 border-t">
                      <h2 className="text-xl font-bold mb-6">개인정보 수집 및 이용 동의</h2>
                      <div className="space-y-4 text-sm">
                        <p className="text-muted-foreground">GRIT Education(이하 "회사")은 개인정보 보호법 등 관련 법령에 따라 이용자의 개인정보를 보호하고, 관련 고충을 신속하고 원활하게 처리하기 위하여 다음과 같이 개인정보 처리방침을 수립·공개합니다. 본 개인정보 처리방침은 회사가 제공하는 AI 기반 서술형 채점 서비스 Solvy(이하 "서비스")에 적용됩니다.</p>

                        <h2 className="text-lg font-bold mt-6">1. 개인정보의 수집 및 이용 목적</h2>
                        <p>'회사'는 다음의 목적을 위하여 개인정보를 수집·이용하며, 수집한 개인정보는 아래의 목적 이외의 용도로 이용되지 않고, 학생 개인을 식별할 수 있는 정보는 수집하지 않으며 서비스 이용 과정에서 입력되는 서술형 답안은 개인정보로서 처리되지 않습니다.</p>
                        <div className="overflow-x-auto mt-2">
                          <table className="min-w-full border border-border">
                            <thead>
                              <tr className="bg-muted">
                                <th className="border border-border px-4 py-2 text-left">구분</th>
                                <th className="border border-border px-4 py-2 text-left">수집·이용 목적</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td className="border border-border px-4 py-2">회원가입 및 관리</td>
                                <td className="border border-border px-4 py-2">본인 확인, 이용자 식별, 서비스 이용 관리</td>
                              </tr>
                              <tr>
                                <td className="border border-border px-4 py-2">고객 지원</td>
                                <td className="border border-border px-4 py-2">문의 응대, 공지사항 전달</td>
                              </tr>
                              <tr>
                                <td className="border border-border px-4 py-2">서비스 제공</td>
                                <td className="border border-border px-4 py-2">서비스 이용 내역 확인, 맞춤형 서비스 제공</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        <h2 className="text-lg font-bold mt-6">2. 개인정보의 수집 항목 및 수집 방법</h2>
                        
                        <div>
                          <h3 className="font-semibold">1) 회원가입을 위한 필수정보</h3>
                          <p>이름, 아이디, 비밀번호, 이메일, 역할(교사, 학생), 구분번호(학교코드, 학번), 학교 단위의 이용인 경우 학교 정보(학교급, 학교명, 학교 주소, 학교 전화번호), 만 14세 미만 아동인 경우 법정대리인 정보(이름, 전화번호)</p>
                        </div>

                        <div>
                          <h3 className="font-semibold">2) 이용자 맞춤형 서비스 제공을 위한 개인정보</h3>
                          <p>전화번호, 교육과정 활동 내용, 평가 내용, 상담 내용, 이용료 결제가 이루어질 경우 결제 및 환불 정보(카드사명, 카드 번호, 카드 소유자명, 소유자 생년월일, 은행명, 계좌번호, 예금주명), SNS 계정으로 가입한 경우 이름, 이메일, 이용자 고유 식별자</p>
                        </div>

                        <div>
                          <h3 className="font-semibold">3) 자동으로 수집 및 저장되는 개인정보</h3>
                          <p>접속 일시, IP, 쿠키, 기타 서비스 접속 기록, 브라우저 종류 및 버전, OS 종류 및 버전 (자동 수집·저장되는 개인정보는 원활한 서비스 제공을 위해 통계·분석 등에 이용될 수 있음)</p>
                        </div>

                        <div>
                          <h3 className="font-semibold">4) 교사 인증 신청을 위해 수집 및 저장되는 개인정보</h3>
                          <p>이용자가 교사 인증 신청 시 제출하는 재직 중인 학교의 소속을 확인할 수 있는 재직증명서(스캔 또는 사진) 또는 근무지 정보가 포함된 나이스(NEIS) 캡처 화면 (인증 처리 후 즉시 폐기함)</p>
                        </div>

                        <h2 className="text-lg font-bold mt-6">3. 개인정보의 보유 및 이용 기간</h2>
                        <p>'회사'는 '이용자'가 회원가입을 유지하는 동안 개인정보를 보유하며, '이용자'의 탈퇴 요청 시 해당 개인정보를 지체 없이 파기합니다. 단, 필요에 따라 회사의 중대 손실 예방, 범죄 및 소송 등을 위하여 최소한의 개인정보 항목을 '이용자'의 동의와 관계 법령에 따라 보존할 수 있습니다.</p>
                        
                        <div className="mt-2">
                          <h3 className="font-semibold">1) 관계 법령에 따른 개인정보 보유 기간</h3>
                          <ul className="list-disc list-inside ml-4 space-y-1">
                            <li>계약 또는 청약철회 등에 관한 기록: 5년</li>
                            <li>대금결제 및 재화 등의 공급에 관한 기록: 5년</li>
                            <li>소비자의 불만 또는 분쟁처리에 관한 기록: 3년</li>
                            <li>표시·광고에 관한 기록: 6개월</li>
                            <li>이용자의 인터넷 등 로그기록 및 접속지 추적자료: 3개월</li>
                          </ul>
                        </div>

                        <div className="mt-2">
                          <h3 className="font-semibold">2) 회사 내부 방침에 따른 개인정보 보유 사유</h3>
                          <p>동일한 아이디로 재가입하는 것을 방지하기 위하여, 아이디를 다른 개인정보와 별도로 분리하여 보관합니다.</p>
                        </div>

                        <h2 className="text-lg font-bold mt-6">4. 이용자의 권리 및 의무</h2>
                        <ol className="list-decimal list-inside ml-4 space-y-2">
                          <li>'이용자'는 개인정보의 열람 및 수정이 가능하며, 개인정보 수집 및 이용에 대한 동의 철회를 원할 경우 언제든지 탈퇴할 수 있습니다.</li>
                          <li>'이용자'는 개인정보 수집 및 이용 동의를 거부할 권리가 있습니다. 다만, 위와 같이 수집하는 개인정보는 서비스 제공을 위해 필요한 최소한의 개인정보로, 동의를 거부할 경우 회원가입 및 제반 서비스 이용이 어려울 수 있습니다.</li>
                          <li>'회사'와 '이용자'는 개인정보를 보호할 의무를 가지며, '이용자'의 부주의 등으로 인한 문제에 대하여는 '회사'가 일체의 책임을 지지 않습니다.</li>
                        </ol>

                        <h2 className="text-lg font-bold mt-6">5. 개인정보 자동수집 운영</h2>
                        <ol className="list-decimal list-inside ml-4 space-y-2">
                          <li>'회사'는 원활한 '서비스'를 제공하기 위하여 '이용자'의 정보를 수시로 저장하고 불러오는 '쿠키(Cookie)'를 사용합니다.</li>
                          <li>'이용자'는 쿠키 설치에 대한 선택권을 가지고 있습니다. 다만, 쿠키 설치를 거부한 경우 일부 '서비스' 이용이 제한될 수 있습니다.
                            <div className="mt-2 ml-4">
                              <p className="font-medium">쿠키 설정 거부 방법:</p>
                              <ul className="list-disc list-inside ml-4 mt-1">
                                <li>Internet Explorer: 웹 브라우저 상단의 도구 → 인터넷 옵션 → 개인정보 탭 → 고급</li>
                                <li>Chrome: 웹 브라우저 우측의 설정 메뉴 → 화면 하단의 고급 설정 표시 → 개인정보 및 보안 → 사이트 설정</li>
                              </ul>
                            </div>
                          </li>
                          <li>'회사'는 '이용자'가 교사 인증을 위해 신청 과정에서 제출하는 정보를 확인하고 프로그램 기반 식별 처리를 위하여 회사 내에서 만든 AI기반프로그램을 통해 수집·분석합니다. 해당 자동화 처리를 위해 전송된 데이터는 인공지능 시스템에 저장되거나 학습되지 않도록 설정·관리되며, 교사 인증을 위한 정보 자동 식별 후 즉시 폐기됩니다. 데이터 전송을 거부하려면 교사 인증 신청을 거부할 수 있으며, 이 경우 서비스 기능 이용에 제한이 발생할 수 있고, 이에 대한 책임은 전적으로 '이용자'에게 있습니다.</li>
                        </ol>

                        <h2 className="text-lg font-bold mt-6">6. 개인정보의 제공 및 위탁</h2>
                        <p>'회사'는 서비스 제공을 위하여 필요한 업무 중 일부를 외부 업체에 위탁하고 있으며, 위탁받은 업체가 개인정보보호법에 따라 개인정보를 안전하게 처리하도록 필요한 사항을 규정하고 관리·감독하고 있습니다.</p>
                        <p className="mt-2">'회사'가 수탁업체를 통해 제공하는 업무와 관련된 서비스를 이용하지 않은 경우, 이용자의 개인정보는 해당 수탁업체에 제공되지 않습니다.</p>

                        <h2 className="text-lg font-bold mt-6">7. 개인정보 보호를 위한 안전성 확보</h2>
                        <p>'회사'는 개인정보가 분실, 도난, 유출, 변조, 훼손되지 않도록 암호화, 접근통제, 백업, 보안시스템 운영 등 기술적·관리적 보호조치를 시행합니다.</p>

                        <h2 className="text-lg font-bold mt-6">8. 개인정보 처리방침의 개정</h2>
                        <p>관계 법령 및 회사의 운영정책 변화에 따라 본 개인정보 처리방침을 개정할 수 있으며, 개정 시 시행일자 7일 전부터 이용자에게 공지합니다.</p>
                        <p className="mt-4">공고일자: 2025.12.22.</p>
                        <p>시행일자: 2025.12.22.</p>
                      </div>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-1">
              <div className="text-sm text-muted-foreground pl-7">
                * 개인정보 수집 및 이용 동의 내용은 위 서비스 이용약관에 포함되어 있습니다.
              </div>
            </div>
          </div>

          {/* 선택 약관들 */}


          <div className="flex items-start space-x-3">
            <Checkbox
              id="marketing"
              checked={optionalTerms.marketing}
              onCheckedChange={(checked) =>
                setOptionalTerms(prev => ({ ...prev, marketing: checked as boolean }))
              }
              className="mt-1 border-emailver-primary ring-offset-emailver-background focus-visible:ring-emailver-ring data-[state=checked]:bg-emailver-primary data-[state=checked]:text-emailver-primary-foreground"
            />
            <label htmlFor="marketing" className="text-sm font-medium cursor-pointer">
              <span className="text-muted-foreground">[선택]</span> 마케팅 정보 수신 동의
            </label>
          </div>
        </div>

        <Button
          onClick={handleNext}
          disabled={!allRequiredChecked}
          className="w-full"
          style={{ backgroundColor: '#F8C632', color: 'black' }}
        >
          다음
        </Button>


      </CardContent>
    </Card>
  );
};
