import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

import mainOverviewNew from '@/assets/guide/guide-main-new.jpg';
import createBasic from '@/assets/guide/guide-create-basic-new2.jpg';
import createGrading from '@/assets/guide/guide-create-grading-new2.jpg';
import answerReview from '@/assets/guide/guide-answer-review-new3.jpg';
import keyword from '@/assets/guide/guide-keyword-new3.jpg';
import gradingResult from '@/assets/guide/guide-grading-result-new3.jpg';
import feedback from '@/assets/guide/feedback.jpg';
import feedbackNew from '@/assets/guide/guide-feedback-new3.jpg';
import reportNew from '@/assets/guide/guide-report-new2.jpg';

const guideData = [
  {
    id: 1,
    title: '메인 화면',
    overviewImage: mainOverviewNew,
    subSections: [
      {
        title: '메뉴',
        descriptions: [
          { keyword: '자동 채점', text: '은 **과제를 생성**하고 **자동 채점**을 **진행**할 수 있습니다.' },
          { keyword: '채점 결과', text: '는 **완료된 채점 결과**를 **확인**할 수 있습니다.' },
          { keyword: '분석 보고서', text: '는 **채점 결과에 대한 분석 보고서**를 확인할 수 있습니다.' },
        ],
      },
      {
        title: '새 과제 생성',
        descriptions: [
          { keyword: '', text: "**+ 버튼**을 클릭하여 **새로운 과제를 생성**하고 자동 채점을 진행할 수 있습니다." },
        ],
      },
      {
        title: '자동 채점 진행 여부',
        descriptions: [
          { keyword: '', text: "**자동 채점 진행 여부**를 확인할 수 있으며, **진행 중 혹은 완료**라고 표시 됩니다. **진행 중**일 때는 **과제 계속하기**로 과제를 수정할 수 있습니다. **완료** 되면, **결과 보기**로 채점 결과 항목으로 이동할 수 있습니다." },
        ],
      },
      {
        title: '추천 자료',
        descriptions: [
          { keyword: '', text: "사용자가 **문제를 작성하여 게시**하거나 **다른 사용자**의 **문제를 추천**받을 수 있습니다." },
        ],
      },
      {
        title: '문항 템플릿',
        descriptions: [
          { keyword: '', text: "사용자가 **서술형 문제를 만들기 위한 자료**를 게시하거나 **자료를 추천**받을 수 있습니다." },
        ],
      },
    ],
  },
  {
    id: 2,
    title: '과제 생성 (기본 설정)',
    overviewImage: createBasic,
    subSections: [
      {
        title: '과제명',
        descriptions: [
          { keyword: '', text: '**시험**이나 **과제의 이름**을 입력합니다.' },
        ],
      },
      {
        title: '과제 설명',
        descriptions: [
          { keyword: '', text: '**과제에 대한** 간단한 **설명**이나 **메모**를 입력할 수 있습니다.' },
        ],
      },
      {
        title: '학습 대상 및 교과 정보',
        descriptions: [
          { keyword: '', text: '**학년 반**, **과목**을 입력하면 **과제에 맞는 성과 기준**을 선택할 수 있습니다.' },
        ],
      },
      {
        title: '점수 설정',
        descriptions: [
          { keyword: '', text: '**교사**의 **채점 기준**에 맞춘 **최저점**과 **최고점**을 설정하여, **점수가 가장 높은 학생**을 기준으로 **최고점**이 **적용**됩니다.' },
          { keyword: '', text: '**인터벌**은 **점수 구간**을 의미하며, 교사가 **임의**로 **지정**할 수 있습니다.' },
        ],
      },
    ],
  },
  {
    id: 3,
    title: '과제 생성 (채점 설정)',
    overviewImage: createGrading,
    subSections: [
      {
        title: '학생 답안 업로드',
        descriptions: [
          { keyword: '', text: '**Excel**, **CSV** 형식의 **파일**을 **첨부**할 수 있습니다. 현재 PDF, 이미지 파일 등의 스캔 파일은 이용할 수 없으며, 추후 적용될 예정입니다.' },
        ],
      },
      {
        title: '사전 키워드',
        descriptions: [
          { keyword: '', text: '학생 과제물의 **채점 키워드**를 **수동**으로 **입력**하여 설정할 수 있습니다.' },
        ],
      },
      {
        title: '논리 구조',
        descriptions: [
          { keyword: '', text: '1번의 학생 답안 업로드를 기준으로 **인공지능**이 **논리 구조**를 **추천**합니다.' },
          { keyword: '', text: '**논리 구조**는 **증가, 감소, 조건, 원인-결과, 비례, 반비례, 순서, 전제-결과 쌍**이 있습니다.' },
        ],
      },
    ],
    logicStructureDetails: [
      { title: '공통', text: '키워드는 **AND** 또는 **OR** 입니다.' },
      { title: '증가/감소', text: '(증가/감소)는 A가 있으면 B가 (증가/감소)한다.' },
      { title: '조건', text: 'A 조건이면 B가 성립한다.' },
      { title: '원인-결과', text: 'A 때문에 B가 발생한다.' },
      { title: '비례', text: 'A가 증가/감소하면 B가 증가/감소한다.' },
      { title: '반비례', text: 'A가 증가/감소하면 B가 감소/증가한다.' },
      { title: '순서', text: 'A->B->C로 진행된다. (화살표로 표시하기가 번거로워, 추후 다른 방식으로 변경될 예정이다.)' },
      { title: '전제-결과 쌍', text: 'A이면 B, C이면 D이다. (여러 쌍)' },
    ],
  },
  {
    id: 4,
    title: '과제 생성 (답안 검수)',
    overviewImage: answerReview,
    subSections: [
      {
        title: '문항 목록',
        descriptions: [
          { keyword: '', text: '**문항 수**와 **과제물을 제출한 학생 수**가 표시됩니다.' },
        ],
      },
      {
        title: '답안 검수',
        descriptions: [
          { keyword: '', text: '**문항**과 **개인 별 답안**을 확인할 수 있습니다.' },
        ],
      },
    ],
  },
  {
    id: 5,
    title: '키워드 분류',
    overviewImage: keyword,
    subSections: [
      {
        title: '문항',
        descriptions: [
          { keyword: '', text: '**3. 과제 생성(채점 설정)**에서의 **학생 답안**을 기준으로, **문항 내용**이 표시됩니다.' },
        ],
      },
      {
        title: '그룹과 키워드 수',
        descriptions: [
          { keyword: '', text: '**총 그룹 수**는 3번 항목의 **키워드 그룹의 수**를 의미합니다.' },
          { keyword: '', text: '**총 키워드 수**는 작성된 답을 기반으로, **프로그램**이 **자동**으로 **키워드**를 입력합니다. 그 **키워드의 수**를 의미합니다.' },
          { keyword: '', text: '**삭제된 키워드**는 사용자가 사용 중에 **삭제한 키워드의 수**를 의미합니다. 삭제된 키워드의 복구도 가능합니다.' },
        ],
      },
      {
        title: '키워드의 그룹',
        descriptions: [
          { keyword: '', text: '**새 그룹명 입력**으로 직접적으로 **키워드의 그룹을 추가**하여 **분류**할 수도 있습니다.' },
          { keyword: '', text: '기본적으로, **키워드의 그룹**들은 **유사한 키워드**를 그룹 별로 **자동 분류**되었지만, 사용자가 **수동**으로 **재분류** 할 수 있습니다.' },
        ],
      },
    ],
  },
  {
    id: 6,
    title: '채점 결과',
    overviewImage: gradingResult,
    subSections: [
      {
        title: '순서',
        descriptions: [
          { keyword: '', text: '**높은 점수순**과 **낮은 점수순**으로 순서를 바꿀 수 있습니다.' },
        ],
      },
      {
        title: '학생의 점수',
        descriptions: [
          { keyword: '', text: "**3. 과제 생성(채점 설정)**에서의 **학생 답안 업로드**를 기준으로 **이름이 표시**됩니다." },
          { keyword: '', text: "이름의 아래에는 **핵심 키워드의 수**와 **놓친 키워드**의 수가 표시되고, 오른쪽에는 **학생의 점수**가 표시됩니다." },
        ],
      },
      {
        title: '세부적인 점수 확인',
        descriptions: [
          { keyword: '', text: "프로그램이 **기준**에 따라 **세부 점수**를 나눴습니다." },
          { keyword: '', text: "학생 답안에서 찾은 **핵심 키워드의 수**가 **찾은 키워드**로 표시되며, **놓친 키워드의 수**가 **빠진 키워드 수**로 표시됩니다." },
        ],
      },
    ],
    scoreCriteriaDetails: [
      { title: '키워드 점수', text: '**중요한 키워드 여부**에 따라 **점수**에 반영합니다.' },
      { title: '표현 점수', text: '**EBS 해답**을 **기준**으로 잘 **표현**되었는지에 따라 **점수**에 반영합니다.' },
      { title: '논리 점수', text: '**논리구조**에 따라 **점수**에 반영합니다.' },
    ],
  },
  {
    id: 7,
    title: '피드백 관리',
    mainImage: feedbackNew,
    subSections: [
      {
        number: 1,
        title: '추가 학습 자료',
        descriptions: [
          { keyword: '', text: "**과제의 내용**이 **빈약**하거나, 어려워하는 학생들에게 **추가적인 학습 자료**를 **발송**합니다." },
          { keyword: '', text: "추후 활성화될 예정이며, 현재 사용할 수 없습니다." },
        ],
      },
      {
        number: 2,
        title: '과제 목록',
        descriptions: [
          { keyword: '', text: "**자동 채점**이 **완료**된 **과제**들이 **나열**됩니다." },
          { keyword: '', text: "**과제명**, **학년과 반**, **학생 수**, **평균 점수**가 표시되며, **자동 채점 진행 여부**도 **확인**할 수 있습니다." },
        ],
      },
      {
        number: 3,
        title: '학생별 결과',
        descriptions: [
          { keyword: '', text: "**피드백 요구사항**은 사용자가 **피드백을 생성**할 때, 학생들에게 **작성** 될 **피드백의 요구 사항**을 입력할 수 있습니다." },
          { keyword: '', text: "**대량 피드백 생성**으로 **학생의 답안**을 **기준**으로, **피드백을 생성**합니다." },
        ],
      },
      {
        number: 4,
        title: '개별 학생 결과',
        descriptions: [
          { keyword: '', text: "**피드백**이 **완료**되면, **채점 완료**, **피드백 완료** 알림이 학생의 이름 옆에 **표시**됩니다." },
          { keyword: '', text: "**사용자**가 **수동**으로 **입력**이 **가능**하고, **AI 피드백 재생성**을 눌러 **작성된 피드백**을 **재생성**할 수 있으며, **복원**으로 **이전 피드백**으로 돌아갈 수도 있습니다." },
          { keyword: '', text: "**개별 피드백 보고서**를 **PDF로 다운**을 할 수도 있습니다. 추후 활성화될 예정이며, 현재 사용할 수 없습니다." },
        ],
      },
    ],
  },
  {
    id: 8,
    title: '분석 보고서',
    overviewImage: reportNew,
    subSections: [
      {
        title: '과제 목록',
        descriptions: [
          { keyword: '', text: "**학년 반**, **과제명**, **과제 제출일**, **과목**이 표시됩니다." },
        ],
      },
      {
        title: '학생 목록',
        descriptions: [
          { keyword: '', text: "과제를 제출한 학생의 **이름**과 **점수**가 표시됩니다." },
        ],
      },
      {
        title: '학생 정보',
        descriptions: [
          { keyword: '', text: "**학생 이름**, **학년**, **반**, **과목**을 확인할 수 있으며, **수정**도 가능합니다." },
        ],
      },
      {
        title: '학습 분석 보고서',
        descriptions: [
          { keyword: '', text: "**개념 이해도**, **표현 능력**, **학습 태도**는 AI가 **학생의 답**을 **기준**으로 **평가**한 것입니다." },
          { keyword: '', text: "과제에 대한 **개념**과 **이해도**가 있는지를 바탕으로 **평가 이유**를 자세히 **서술**하여 **분석**하였고, AI의 내용에 덧붙여 사용자가 **직접 작성**도 **가능**합니다." },
          { keyword: '', text: "**작성**과 **동시에 저장**이 되는 방식입니다." },
          { keyword: '', text: "**인쇄**, **PDF 저장**도 가능하며 **학생**에게 **학습 분석 보고서를 전송**할 수도 있습니다. 추후 활성화될 예정이며, 현재 사용할 수 없습니다." },
        ],
      },
    ],
  },
];

const UserGuide = () => {
  const navigate = useNavigate();

  const renderDescription = (desc: string | { title: string; text: string }) => {
    if (typeof desc === 'string') {
      return <p className="text-muted-foreground leading-relaxed">{desc}</p>;
    }
    return (
      <>
        <h4 className="font-semibold text-foreground mb-2">{desc.title}</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">{desc.text}</p>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <Button
            variant="ghost"
            onClick={() => navigate('/welcome')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            돌아가기
          </Button>
          <h1 className="text-4xl font-bold text-foreground mb-2">SOLVY 사용 가이드</h1>
          <p className="text-muted-foreground text-lg">교사를 위한 주요 기능 안내</p>
        </div>

        {/* Table of Contents */}
        <div className="mb-10 rounded-xl p-4 border border-border/50" style={{ backgroundColor: '#FFFFFF' }}>
          <h3 className="font-bold text-xl mb-3">목차</h3>
          <div className="flex flex-col items-start space-y-1">
            {guideData.map((guide) => (
              <button
                key={guide.id}
                onClick={() => {
                  const element = document.getElementById(`guide-section-${guide.id}`);
                  element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="text-sm text-foreground hover:text-primary hover:underline transition-colors"
              >
                {guide.id}. {guide.title}
              </button>
            ))}
          </div>
        </div>

        {/* Guide Cards */}
        <div className="space-y-10">
          {guideData.map((guide, index) => (
            <Card key={guide.id} id={`guide-section-${guide.id}`}>
              <CardHeader className="pb-4">
                <CardTitle className="text-2xl flex items-center gap-3">
                  <span className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold">
                    {index + 1}
                  </span>
                  {guide.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Main screen with image on top + descriptions below in grid */}
                <div className="space-y-6">
                    {/* Image - Top, Full width */}
                    <div className="rounded-xl overflow-hidden border border-border shadow-md bg-white">
                      <img
                        src={'overviewImage' in guide ? guide.overviewImage : ('mainImage' in guide ? guide.mainImage : '')}
                        alt={guide.title}
                        className="w-full h-auto object-contain"
                      />
                    </div>
                    
                    {/* Descriptions - Below in horizontal grid */}
                    <div className="bg-gradient-to-br from-muted/20 to-muted/40 rounded-2xl p-5 border border-border/50">
                      <h4 className="font-bold text-foreground text-xl mb-4">세부 기능 안내</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {'subSections' in guide && guide.subSections?.map((section, sectionIndex) => (
                          <div 
                            key={sectionIndex} 
                            className={`p-4 bg-background/80 backdrop-blur-sm rounded-xl border border-border/30 shadow-sm hover:shadow-md transition-shadow ${
                              (guide.id === 7 && sectionIndex === 3) || (guide.id === 8 && sectionIndex === 3) || (guide.id === 2 && sectionIndex === 3) ? 'md:col-span-2 lg:col-span-3' : ''
                            }`}
                          >
                            {/* Title with number badge */}
                            <div className="flex items-center gap-3 mb-2">
                              <span 
                                className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                                style={{ backgroundColor: '#4472C4', color: '#FFFFFF' }}
                              >
                                {sectionIndex + 1}
                              </span>
                              <h5 className="font-bold text-foreground text-base">{section.title}</h5>
                            </div>
                            
                            {/* Descriptions */}
                            <div className="pl-10 space-y-1">
                              {section.descriptions.map((desc, descIndex) => (
                                <p key={descIndex} className="text-muted-foreground text-sm leading-relaxed">
                                  {desc.keyword && <span className="font-bold text-foreground">{desc.keyword}</span>}
                                  {desc.text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
                                    if (part.startsWith('**') && part.endsWith('**')) {
                                      return <span key={i} className="font-bold text-foreground">{part.slice(2, -2)}</span>;
                                    }
                                    return part;
                                  })}
                                </p>
                              ))}
                              
                              {/* SubItems - nested items like 4-1 */}
                              {'subItems' in section && section.subItems && (
                                <div className="mt-3 space-y-2">
                                  {(section.subItems as Array<{title: string; descriptions: Array<{keyword: string; text: string}>}>).map((subItem, subItemIndex) => (
                                    <div key={subItemIndex} className="pl-2 border-l-2 border-primary/30">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold text-primary">{sectionIndex + 1}-{subItemIndex + 1}</span>
                                        <span className="font-semibold text-foreground text-sm">{subItem.title}</span>
                                      </div>
                                      <div className="pl-6 space-y-1">
                                        {subItem.descriptions.map((subDesc, subDescIndex) => (
                                          <p key={subDescIndex} className="text-muted-foreground text-sm leading-relaxed">
                                            {subDesc.keyword && <span className="font-bold text-foreground">{subDesc.keyword}</span>}
                                            {subDesc.text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
                                              if (part.startsWith('**') && part.endsWith('**')) {
                                                return <span key={i} className="font-bold text-foreground">{part.slice(2, -2)}</span>;
                                              }
                                              return part;
                                            })}
                                          </p>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Logic Structure Details - Only for section 3 */}
                    {'logicStructureDetails' in guide && guide.logicStructureDetails && (
                      <div className="bg-gradient-to-br from-muted/20 to-muted/40 rounded-2xl p-5 border border-border/50">
                        <div className="flex items-center gap-3 mb-4">
                          <span 
                            className="min-w-7 h-7 px-2 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                            style={{ backgroundColor: '#4472C4', color: '#FFFFFF' }}
                          >
                            3-1
                          </span>
                          <h4 className="font-bold text-foreground text-xl">논리 구조</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {guide.logicStructureDetails.map((detail, detailIndex) => (
                            <div 
                              key={detailIndex} 
                              className="p-4 bg-background/80 backdrop-blur-sm rounded-xl border border-border/30 shadow-sm"
                            >
                              <h5 className="font-bold text-foreground text-base mb-2">{detail.title}</h5>
                              <p className="text-muted-foreground text-sm leading-relaxed">
                                {detail.text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
                                  if (part.startsWith('**') && part.endsWith('**')) {
                                    return <span key={i} className="font-bold text-foreground">{part.slice(2, -2)}</span>;
                                  }
                                  return part;
                                })}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Score Criteria Details - Only for section 6 */}
                    {'scoreCriteriaDetails' in guide && guide.scoreCriteriaDetails && (
                      <div className="bg-gradient-to-br from-muted/20 to-muted/40 rounded-2xl p-5 border border-border/50">
                        <div className="flex items-center gap-3 mb-4">
                          <span 
                            className="min-w-7 h-7 px-2 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                            style={{ backgroundColor: '#4472C4', color: '#FFFFFF' }}
                          >
                            3-1
                          </span>
                          <h4 className="font-bold text-foreground text-xl">점수의 기준</h4>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {guide.scoreCriteriaDetails.map((detail, detailIndex) => (
                            <div 
                              key={detailIndex} 
                              className="p-4 bg-background/80 backdrop-blur-sm rounded-xl border border-border/30 shadow-sm"
                            >
                              <h5 className="font-bold text-foreground text-base mb-2">{detail.title}</h5>
                              <p className="text-muted-foreground text-sm leading-relaxed">
                                {detail.text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
                                  if (part.startsWith('**') && part.endsWith('**')) {
                                    return <span key={i} className="font-bold text-foreground">{part.slice(2, -2)}</span>;
                                  }
                                  return part;
                                })}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
              </CardContent>
            </Card>
          ))}
        </div>

      </div>
    </div>
  );
};

export default UserGuide;
