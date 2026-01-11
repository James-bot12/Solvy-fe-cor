import { useState, useEffect, useCallback } from 'react';
import { Download, Plus, RotateCw, Trash2 } from 'lucide-react';
import * as localStorageManager from '@/utils/localStorageManager';
import { Link } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';


export default function LocalStorageManagement() {
  const [storageData, setStorageData] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const getLocalStorageData = useCallback(() => {
    try {
      const data = [];
      const keys = localStorageManager.keys();
      for (const key of keys) {
        const rawValue = localStorageManager.load(key);
        let parsedValue = rawValue;
        let type = 'string';

        try {
          // try to parse the value as JSON
          // this acts as a way to get a clearer picture of the data type that we're dealing with
          parsedValue = JSON.parse(rawValue);
          type = typeof parsedValue;
        } catch (error) {
          // it failed, therefore it's a string
        }
        data.push({ key, value: parsedValue, type });
      }
      setStorageData(data);
    } catch (error) {
      console.error("Failed to retrieve or parse localStorage data:", error);
      setStorageData([]);
    }
  }, []);

  useEffect(() => {
    getLocalStorageData();
  }, [getLocalStorageData]);
  
  const addSampleData = () => {
    const sampleKey = `form_data_${Math.random().toString(36).substring(2, 7)}`;
    const sampleValue = {
        fieldA: `Sample Value ${Math.floor(Math.random() * 100)}`,
        timestamp: new Date().toISOString(),
        isCompleted: Math.random() > 0.5,
        nested: {
            id: crypto.randomUUID()
        }
    };
    localStorageManager.saveJSON(sampleKey, sampleValue);
    getLocalStorageData();
  }

  const generateData = () => {
    try {
      const demoData = {
        anonymous_id: 'b0b40307-bce2-4854-b3e2-20ebf113f603',
        'logged-in-user': {
          id: 'admin-123',
          name: '관리자',
          email: 'admin@djs.com',
          type: 'admin',
          createdAssignments: 0,
          totalStudents: 0,
          completedGradings: 0,
        },
        'student-roster_save-student': [
          {
            id: 'student-1',
            student_code: '20240001',
            name: 'John Smith',
            email: 'john@school.com',
            class_id: 'class-1',
          },
          {
            id: 'student-2',
            student_code: '20240002',
            name: 'Emily Johnson',
            email: 'emily@school.com',
            class_id: 'class-1',
          },
          {
            id: 'student-3',
            student_code: '20240003',
            name: 'Michael Brown',
            email: 'michael@school.com',
            class_id: 'class-1',
          },
        ],
        'auto-grading_assignment-create-form': {
          title: 'Math exam',
          description: 'Elementary 1st Grade Class 3 Math',
          grade_level: 1,
          subject: 'Math',
          original_file_path: 'assignments/dummy.xlsx',
          original_file_name: 'dummy.xlsx',
          file_uploaded_at: '2025-10-25T12:19:22.599Z',
          created_by: 1,
        },
        'analysis-report_sent-report': {
          studentId: '014',
          assignmentId: '3',
          reportText:
            '이번 과학 실험보고서에서 학생001은 전반적으로 우수한 성과를 보여주었습니다. 특히 유전자와 DNA의 관계에 대한 이해가 뛰어나며, 과학적 용어를 정확하게 사용하여 개념을 설명하는 능력이 돋보입니다. 학생은 실험 과정에서 체계적인 접근 방식을 보였으며, 관찰한 내용을 논리적으로 기술하였습니다. 염색체와 핵의 관계를 명확히 이해하고 있으며, 이를 바탕으로 유전 현상을 설명하는 데 성공했습니다. 또한 미토콘드리아와 리보솜 등 세포 소기관의 기능에 대해서도 기본적인 이해를 갖추고 있는 것으로 평가됩니다.',
          learningRecommendations:
            '추천 학습 내용:\n• 세포막의 구조와 선택적 투과성에 대한 심화 학습\n• 멘델의 유전 법칙과 현대 유전학의 연결점 탐구\n• DNA 복제 및 전사, 번역 과정에 대한 분자생물학적 이해\n• 유전자 발현 조절 메커니즘 학습\n\n추천 학습 활동:\n• 세포 모형 제작을 통한 세포 소기관 구조 이해\n• 유전자 시뮬레이션 프로그램을 활용한 가상 실험\n• 과학 저널 읽기를 통한 최신 연구 동향 파악',
          modelAnswer:
            '[모범 답안]\n유전자는 DNA로 구성되어 있으며, 염색체 내에 위치하여 생명체의 유전 정보를 담고 있습니다. 세포의 핵에서 유전 정보가 보관되며, 리보솜에서 단백질 합성이 일어납니다. 미토콘드리아는 세포의 에너지 공급원 역할을 하며, 세포막은 세포의 경계를 형성하여 물질의 출입을 조절합니다. 각 소기관은 고유한 기능을 가지고 있으면서도 서로 유기적으로 연결되어 세포의 생명 활동을 유지합니다.',
        },
        'create-assignment-new_student_assignments': [
          {
            assignment_id: 1,
            student_id: 1,
            due_date: '2025-11-01T18:18',
            status: 'assigned',
          },
          {
            assignment_id: 1,
            student_id: 2,
            due_date: '2025-11-01T18:18',
            status: 'assigned',
          },
          {
            assignment_id: 1,
            student_id: 3,
            due_date: '2025-11-01T18:18',
            status: 'assigned',
          },
        ],
        'student-roster_save-student-via-excel': [
          {
            student_code: '6444eb6f-0df5-4dfe-8a24-9a8bfd0beb90',
            name: 'Sandy',
            email: 'sandy@bikinibottom.com',
            class_id: 'class-1',
          },
          {
            student_code: '10713558-bb9d-45fb-91bf-ce8734e87367',
            name: 'Spongebob',
            email: 'spongebob@bikinibottom.com',
            class_id: 'class-1',
          },
          {
            student_code: '01136d6c-eec4-46b5-9aa4-dbf33361b60e',
            name: 'Patrick',
            email: 'patrick@bikinibottom.com',
            class_id: 'class-1',
          },
        ],
        'grading-results_saved-feedback': {
          studentId: '3',
          feedback: 'Great grades',
        },
        'auto-grading_grading-criteria': {
          section: 'good',
          text: 'This section indicates good comprehension of the subject',
        },
        'supabase-session': null,
        'admin-content_added-content': {
          title: 'New Content',
          description: 'Good subject',
          content_type: 'quiz',
          subject: 'Math',
          grade_level: 1,
          difficulty_level: 'medium',
          tags: ['Algebra', 'Statistics', 'Geomtery'],
          is_public: true,
          content_data: {},
          created_by: '1',
        },
        'mock-session': {
          access_token: 'mock-token',
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: 1761420441355,
          refresh_token: 'mock-refresh',
          user: {
            id: 'admin-123',
            email: 'admin@djs.com',
            user_metadata: {
              name: '관리자',
              role: 'admin',
            },
          },
        },
        'assignment-solve_feedback': {
          assignment_id: '2',
          student_code: 'student-123',
          student_name: '홍학생',
          positive_remark: 'Good experience',
          negative_remark: 'all good',
          suggestion: 'nothing',
          rating: 5,
        },
        'analysis-report_student-info': {
          name: '학생001',
          grade: '중1',
          class: '1반',
          subject: '수학',
        },
        'admin-content_deleted-content': {
          id: '1',
        },
        'grading-results_bulk-feedback-generation': [
          {
            studentId: '1',
            feedback:
              "Analysis results of 학생001's answers in this science assignment.\n        \n        Overall, the student demonstrates excellent understanding. Their understanding of basic concepts about genes and DNA is clear, and their ability to use scientific terminology is appropriate.\n        For future learning, they can develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
          },
          {
            studentId: '2',
            feedback:
              "Analysis results of 학생002's answers in this science assignment.\n        \n        Overall, the student demonstrates average understanding. Their understanding of basic concepts about genes and DNA is at an average level, and their ability to use scientific terminology is appropriate.\n        For future learning, they can develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
          },
          {
            studentId: '3',
            feedback:
              "Analysis results of 학생003's answers in this science assignment.\n        \n        Overall, the student demonstrates excellent understanding. Their understanding of basic concepts about genes and DNA is clear, and their ability to use scientific terminology is appropriate.\n        For future learning, they can develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
          },
          {
            studentId: '4',
            feedback:
              "Analysis results of 학생004's answers in this science assignment.\n        \n        Overall, the student demonstrates average understanding. Their understanding of basic concepts about genes and DNA is at an average level, and their ability to use scientific terminology is needs improvement.\n        For future learning, they can develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
          },
          {
            studentId: '5',
            feedback:
              "Analysis results of 학생005's answers in this science assignment.\n        \n        Overall, the student demonstrates average understanding. Their understanding of basic concepts about genes and DNA is at an average level, and their ability to use scientific terminology is appropriate.\n        For future learning, they can develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
          },
        ],
        'auto-grading_student-answers-review_on-update-answer': {
          answer_text: 'XYX',
        },
        'grading-results_ai-generated-feedback': {
          studentId: '4',
          feedback:
            "Based on the analysis of the student's answers in this science assignment, they demonstrate excellent overall understanding. The student shows clear understanding of basic concepts about genes and DNA, and their ability to use scientific terminology appropriately is notable.\n        The student described genetic phenomena with logical flow and demonstrates good understanding of the relationship between chromosomes and the nucleus. They also possess basic knowledge about the functions of cellular organelles, showing developing biological thinking skills.\n        For future learning, additional study on the structure and function of cell membranes, and the connection between Mendel's laws of inheritance and modern genetics would be beneficial. Based on their current learning level, they can further develop scientific thinking skills through more in-depth exploratory activities.\n        [Model Answer]\nGenes are composed of DNA and are located within chromosomes, containing genetic information of living organisms. Genetic information is stored in the cell nucleus, and protein synthesis occurs at ribosomes. Mitochondria serve as the energy source for cells, and the cell membrane forms the cell boundary, regulating the passage of substances.",
        },
        'assignment-solve_submitted-answers\n\n': {
          assignment_id: '2',
          question_id: 'q5',
          question_number: 5,
          student_code: 'student-123',
          student_name: '홍학생',
          answer_text: '',
          question_text: '기울기가 2이고 y절편이 -3인 일차함수의 식은?',
        },
        'assignment-start': {
          id: '1',
          status: 'in_progress',
        },
        'create-assignment-new_assignment': {
          title: 'Chemistry Exam',
          description: 'This is the midterm for chem',
          subject: 'Science',
          created_by: 'teacher-123',
        },
        'admin-subscriptions_added-plan': {
          name: 'Normal',
          description: 'Great plan',
          price_monthly: 10,
          price_yearly: 100,
          max_students: 20,
          max_assignments: 5,
          max_storage_gb: 60,
          features: {},
          is_active: true,
        },
        'admin-content_toggle-public': {
          id: '1',
          is_public: false,
        },
        'admin-support_updated-ticket': {
          status: 'resolved',
          assigned_to: 42,
          updated_at: '2025-10-25T15:42:12.345Z',
          resolved_at: '2025-10-25T15:42:12.345Z',
          resolution_notes:
            'Issue fixed after updating the configuration file.',
        },
        'signed-up-user': {
          id: 'student-123',
          name: '홍학생',
          email: 'student@djs.com',
          type: 'student',
        },
        'assignment-solve_saved-progress': {
          assignment_id: '2',
          question_id: 'q1',
          question_number: 1,
          student_code: 'student-123',
          student_name: '홍학생',
          answer_text: '',
          question_text: '함수 f(x) = 2x + 3에서 f(5)의 값을 구하시오.',
        },
        'create-assignment-new_questions': [
          {
            assignment_id: 1,
            question_number: 1,
            question_text: "What's the formula of cyclohexane",
            context_text: 'Organic chemistry',
            question_image_url:
              'https://ubyunboiroiwrbajkoji.supabase.co/storage/v1/object/public/assignment-files/question-images/question-1761391163317.jpg',
            max_score: 10,
          },
          {
            assignment_id: 1,
            question_number: 1,
            question_text: 'Chem sub 1.1',
            context_text: 'Organic chemistry',
            max_score: 5,
          },
          {
            assignment_id: 1,
            question_number: 1,
            question_text: 'Chem sub 1.2',
            context_text: 'Organic chemistry',
            max_score: 7,
          },
          {
            assignment_id: 1,
            question_number: 2,
            question_text: 'How many protons does an oxygen atom have?',
            context_text: 'General chemistry',
            question_image_url:
              'https://ubyunboiroiwrbajkoji.supabase.co/storage/v1/object/public/assignment-files/question-images/question-1761391215948.jpeg',
            max_score: 20,
          },
          {
            assignment_id: 1,
            question_number: 2,
            question_text: 'Chem sub 2.1',
            context_text: 'General chemistry',
            max_score: 7,
          },
        ],
      };

      Object.entries(demoData).forEach(([key, value]) => {
        localStorageManager.saveJSON(key, value);
      });

      getLocalStorageData();
      toast({
      title: "Success",
      description: `Demo data has been generated and saved to local storage.`,
    });
    } catch (error) {
      console.error('Error generating demo data:', error);
      toast({
        title: "Error",
        description: `Failed to generate demo data. Please try again.`,
      })
    }
  };

  const handleClearStorage = () => {
    localStorageManager.clear();
    getLocalStorageData();
    setShowModal(false);
  };

  const handleDeleteItem = (key: string) => {
    localStorageManager.remove(key);
    getLocalStorageData();
  };

  const handleDownloadJson = () => {
    if (storageData.length === 0) {
      alert("Local storage is empty. Nothing to download.");
      return;
    }

    const dataToDownload = storageData.reduce((acc, { key, value }) => {
      acc[key] = value;
      return acc;
    }, {});

    const jsonString = JSON.stringify(dataToDownload, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `localStorage_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const ValueRenderer = ({ value, type }) => {
    if (type === 'object' && value !== null) {
      return (
        <pre className="p-4 bg-gray-900 rounded-md text-green-300 text-sm whitespace-pre-wrap break-all">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }
    return <span className="text-sky-300 break-all">{String(value)}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">

        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2">
            Local Storage Manager
          </h1>
          <p className="text-lg text-gray-400">
            A preview of frontend data for backend development.
          </p>
        </header>
        
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          <button
            onClick={handleDownloadJson}
            className="flex items-center gap-2 px-5 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-md hover:bg-purple-700 transition-colors duration-200"
          >
            <Download />
            Download JSON
          </button>
          <button
            onClick={getLocalStorageData}
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-200"
          >
            <RotateCw />
            Refresh Data
          </button>
          <button
            onClick={generateData}
            className="flex items-center gap-2 px-5 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors duration-200"
          >
            <Plus />
            Generate Demo Data
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition-colors duration-200"
          >
            <Trash2 />
            Clear All Storage
          </button>
          
          <Link to="/" className='px-5 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 transition-colors duration-200'>
            Back to Home
          </Link>
        </div>

        <main>
          {storageData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {storageData.map(({ key, value, type }) => (
                <div key={key} className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg overflow-hidden flex flex-col">
                  <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-bold text-white truncate">{key}</h2>
                      <span className="text-xs font-mono bg-gray-700 text-yellow-300 px-2 py-1 rounded-full">{type}</span>
                    </div>
                    <button
                      onClick={() => handleDeleteItem(key)}
                      className="ml-4 p-2 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-700 transition-colors duration-200"
                      aria-label={`Delete ${key}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="p-4 flex-grow">
                    <ValueRenderer value={value} type={type} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-6 bg-gray-800 rounded-lg border border-dashed border-gray-700">
              <h2 className="text-2xl font-semibold text-white">No Data Found</h2>
              <p className="text-gray-400 mt-2">
                Your local storage is empty. Try doing some actions or generating some data.
              </p>
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg shadow-xl p-8 max-w-sm w-full">
            <h3 className="text-2xl font-bold text-white mb-4">Are you sure?</h3>
            <p className="text-gray-300 mb-6">
              This action will permanently delete all data from local storage. This cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleClearStorage}
                className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

