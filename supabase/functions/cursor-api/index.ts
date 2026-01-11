
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

// Rate limiting storage
const rateLimits = new Map<string, { count: number; resetTime: number }>();

const rateLimit = (userId: string, maxRequests: number = 20, windowMs: number = 60000): boolean => {
  const now = Date.now();
  const userLimit = rateLimits.get(userId);
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimits.set(userId, { count: 1, resetTime: now + windowMs });
    return true;
  }
  
  if (userLimit.count >= maxRequests) {
    return false;
  }
  
  userLimit.count++;
  return true;
};

const sanitizeInput = (input: any): any => {
  if (typeof input === 'string') {
    // Remove potential XSS and injection patterns
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/javascript:/gi, '')
      .slice(0, 10000); // Limit string length
  }
  
  if (Array.isArray(input)) {
    return input.slice(0, 1000).map(sanitizeInput); // Limit array size
  }
  
  if (typeof input === 'object' && input !== null) {
    const sanitized: any = {};
    let keyCount = 0;
    for (const [key, value] of Object.entries(input)) {
      if (keyCount >= 100) break; // Limit object size
      sanitized[key] = sanitizeInput(value);
      keyCount++;
    }
    return sanitized;
  }
  
  return input;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const cursorApiKey = Deno.env.get('CURSOR_API_KEY');

const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.warn('Missing authorization header');
      return new Response(JSON.stringify({ error: 'Authorization header required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''));
    if (authError || !user) {
      console.warn('Authentication failed:', authError?.message);
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Rate limiting
    if (!rateLimit(user.id)) {
      console.warn('Rate limit exceeded for user:', user.id);
      return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const requestBody = await req.json();
    const sanitizedBody = sanitizeInput(requestBody);
    const { action, assignmentId, studentAnswers, keywords } = sanitizedBody;

    // Input validation
    if (!action || typeof action !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid action parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!assignmentId || typeof assignmentId !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid assignmentId parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Cursor API request:', { action, assignmentId, userId: user.id, timestamp: new Date().toISOString() });

    // Log request for security monitoring
    await supabase.from('usage_analytics').insert({
      user_id: user.id,
      action_type: 'edge_function_call',
      resource_type: 'cursor-api',
      metadata: { action, assignmentId }
    });

    switch (action) {
      case 'extract-keywords':
        if (!Array.isArray(studentAnswers)) {
          return new Response(JSON.stringify({ error: 'Invalid studentAnswers parameter' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        return await extractKeywords(assignmentId, studentAnswers, user.id);
      case 'auto-grade':
        if (!Array.isArray(studentAnswers) || !Array.isArray(keywords)) {
          return new Response(JSON.stringify({ error: 'Invalid parameters for auto-grade' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        return await autoGrade(assignmentId, studentAnswers, keywords, user.id);
      default:
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
  } catch (error) {
    console.error('Error in cursor-api function:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function extractKeywords(assignmentId: string, studentAnswers: any[], userId: string) {
  console.log('Extracting keywords for assignment:', assignmentId);
  
  // 학생 답안들을 텍스트로 결합
  const answersText = studentAnswers.map(student => 
    Object.values(student.questions).join(' ')
  ).join('\n');

  const prompt = `다음은 학생들의 서술형 답안입니다. 이 답안들에서 중요한 키워드들을 추출해주세요.

답안 내용:
${answersText}

요구사항:
1. 학습 목표와 관련된 핵심 키워드만 추출
2. 중복 제거
3. 한국어 키워드
4. 최대 20개까지
5. JSON 배열 형태로 반환: ["키워드1", "키워드2", ...]

키워드 목록:`;

  try {
    // Cursor API 호출 (실제 API 키가 있을 때)
    if (cursorApiKey) {
      const response = await fetch('https://api.cursor.sh/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${cursorApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 500,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const keywordsText = data.choices[0].message.content;
        const keywords = JSON.parse(keywordsText);
        
        // 키워드를 데이터베이스에 저장
        const keywordInserts = keywords.map((keyword: string) => ({
          assignment_id: assignmentId,
          keyword,
          category: 'extracted'
        }));

        await supabase
          .from('assignment_keywords')
          .insert(keywordInserts);

        return new Response(JSON.stringify({ keywords }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Fallback: 기본 키워드 반환
    const fallbackKeywords = ['유전자', 'DNA', '염색체', '핵', '세포막', '리보솜', '미토콘드리아'];
    
    const keywordInserts = fallbackKeywords.map((keyword: string) => ({
      assignment_id: assignmentId,
      keyword,
      category: 'fallback'
    }));

    await supabase
      .from('assignment_keywords')
      .insert(keywordInserts);

    return new Response(JSON.stringify({ keywords: fallbackKeywords }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error extracting keywords:', error);
    return new Response(JSON.stringify({ error: 'Failed to extract keywords' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}

async function autoGrade(assignmentId: string, studentAnswers: any[], keywords: string[], userId: string) {
  console.log('Auto grading for assignment:', assignmentId);
  
  const gradingResults = [];

  for (const student of studentAnswers) {
    for (const [questionId, answer] of Object.entries(student.questions) as [string, string][]) {
      const prompt = `다음 학생 답안을 주어진 키워드를 기준으로 채점해주세요.

답안: ${answer}
키워드: ${keywords.join(', ')}

채점 기준:
- 키워드 포함 정도
- 답안의 정확성
- 설명의 완성도
- 0-4점 척도

JSON 형태로 반환:
{
  "score": 점수,
  "feedback": "피드백 내용",
  "matched_keywords": ["매칭된 키워드들"]
}`;

      try {
        let score = 0;
        let feedback = "자동 채점 결과입니다.";
        let matchedKeywords: string[] = [];

        // Cursor API 호출 (실제 API 키가 있을 때)
        if (cursorApiKey) {
          const response = await fetch('https://api.cursor.sh/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${cursorApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'gpt-4',
              messages: [{ role: 'user', content: prompt }],
              max_tokens: 300,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            const result = JSON.parse(data.choices[0].message.content);
            score = result.score;
            feedback = result.feedback;
            matchedKeywords = result.matched_keywords;
          }
        } else {
          // Fallback: 기본 채점 로직
          const answerLower = answer.toLowerCase();
          const keywordMatches = keywords.filter(keyword => 
            answerLower.includes(keyword.toLowerCase())
          );
          
          score = Math.min(4, Math.max(0, keywordMatches.length));
          feedback = `키워드 ${keywordMatches.length}개 포함. 매칭된 키워드: ${keywordMatches.join(', ')}`;
          matchedKeywords = keywordMatches;
        }

        gradingResults.push({
          studentId: student.id,
          studentName: student.name,
          questionId,
          answer,
          score,
          feedback,
          matchedKeywords
        });

      } catch (error) {
        console.error(`Error grading student ${student.id} question ${questionId}:`, error);
        gradingResults.push({
          studentId: student.id,
          studentName: student.name,
          questionId,
          answer,
          score: 0,
          feedback: "채점 중 오류가 발생했습니다.",
          matchedKeywords: []
        });
      }
    }
  }

  return new Response(JSON.stringify({ results: gradingResults }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
