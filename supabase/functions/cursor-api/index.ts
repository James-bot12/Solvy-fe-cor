
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

type KeywordGroup = { canonical: string; variants: string[]; groupId: string };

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

const normalizeKeyword = (kw: string): string =>
  kw.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();

const dedupeKeywords = (keywords: string[]): string[] => {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const kw of keywords) {
    const norm = normalizeKeyword(kw);
    if (!norm) continue;
    if (!seen.has(norm)) {
      seen.add(norm);
      result.push(kw.trim());
    }
  }
  return result;
};

const basicGroupKeywords = (keywords: string[]): KeywordGroup[] => {
  const groups = new Map<string, KeywordGroup>();
  let groupCounter = 1;
  for (const kw of keywords) {
    const norm = normalizeKeyword(kw);
    if (!norm) continue;
    if (!groups.has(norm)) {
      groups.set(norm, {
        canonical: kw.trim(),
        variants: [kw.trim()],
        groupId: `g${groupCounter++}`,
      });
    } else {
      const g = groups.get(norm)!;
      if (!g.variants.includes(kw.trim())) g.variants.push(kw.trim());
    }
  }
  return Array.from(groups.values());
};

async function groupKeywordsWithLLM(keywords: string[]): Promise<KeywordGroup[]> {
  const prompt = `
다음 키워드들을 의미적으로 중복/유사/어형 변형(어간/어미 차이 포함) 단위로 묶어주세요.
- 한국어 기준으로 동의어나 활용형을 하나의 그룹으로 통합
- 각 그룹마다 대표어(canonical)를 1개 고르고, 해당 대표어와 모든 변형/동의어를 variants에 포함
- 결과는 JSON 배열만 출력
- 형식: [{"canonical":"대표어","variants":["대표어","변형1","변형2"],"groupId":"g1"}]
- 최대 그룹 수: 20, 각 variants는 중복 없이 정리
키워드: ${keywords.join(", ")}
`.trim();

  try {
    const response = await fetch('https://api.cursor.sh/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cursorApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 600,
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      console.warn('LLM grouping failed with status', response.status);
      return basicGroupKeywords(keywords);
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '[]';
    const cleaned = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) return basicGroupKeywords(keywords);

    // Normalize groups and ensure groupId exists
    return parsed
      .map((g: any, idx: number) => {
        const variants = Array.isArray(g.variants) ? g.variants.map((v: string) => v.trim()).filter(Boolean) : [];
        const canonical = (g.canonical || variants[0] || '').toString().trim();
        const groupId = g.groupId || `g${idx + 1}`;
        if (!canonical) return null;
        const deduped = dedupeKeywords([canonical, ...variants]);
        return {
          canonical: canonical,
          variants: deduped,
          groupId,
        } as KeywordGroup;
      })
      .filter(Boolean);
  } catch (error) {
    console.warn('LLM grouping error, falling back to basic grouping', error);
    return basicGroupKeywords(keywords);
  }
}

async function saveKeywordGroups(
  assignmentId: string,
  groups: KeywordGroup[],
  category: string,
) {
  const payload = groups.map((g) => ({
    assignment_id: assignmentId,
    keyword: g.canonical,
    canonical: g.canonical,
    variants: g.variants,
    group_id: g.groupId,
    category,
  }));

  if (payload.length > 0) {
    await supabase.from('assignment_keywords').insert(payload);
  }
}

function buildKeywordGroups(keywords: string[], category: string): Promise<{
  groups: KeywordGroup[];
  canonicalList: string[];
}> {
  const deduped = dedupeKeywords(keywords);
  if (!cursorApiKey) {
    const grouped = basicGroupKeywords(deduped);
    return Promise.resolve({ groups: grouped, canonicalList: grouped.map((g) => g.canonical) });
  }

  return groupKeywordsWithLLM(deduped).then((groups) => ({
    groups,
    canonicalList: groups.map((g) => g.canonical),
  }));
}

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
    const { action, assignmentId, studentAnswers, keywords, keywordGroups } = sanitizedBody;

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
        if (!Array.isArray(studentAnswers) || (!Array.isArray(keywords) && !Array.isArray(keywordGroups))) {
          return new Response(JSON.stringify({ error: 'Invalid parameters for auto-grade' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        return await autoGrade(assignmentId, studentAnswers, keywords, user.id, keywordGroups);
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
        const extractedKeywords = JSON.parse(keywordsText);
        const { groups, canonicalList } = await buildKeywordGroups(extractedKeywords, 'extracted');
        
        await saveKeywordGroups(assignmentId, groups, 'extracted');

        return new Response(JSON.stringify({ keywords: canonicalList, groups }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Fallback: 기본 키워드 반환
    const fallbackKeywords = ['유전자', 'DNA', '염색체', '핵', '세포막', '리보솜', '미토콘드리아'];
    const { groups, canonicalList } = await buildKeywordGroups(fallbackKeywords, 'fallback');
    await saveKeywordGroups(assignmentId, groups, 'fallback');

    return new Response(JSON.stringify({ keywords: canonicalList, groups }), {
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

async function autoGrade(
  assignmentId: string,
  studentAnswers: any[],
  keywords: string[] = [],
  userId: string,
  keywordGroups?: KeywordGroup[],
) {
  console.log('Auto grading for assignment:', assignmentId);
  
  const gradingResults = [];
  const baseGroups = Array.isArray(keywordGroups) && keywordGroups.length > 0
    ? keywordGroups
    : basicGroupKeywords(keywords);

  for (const student of studentAnswers) {
    for (const [questionId, answer] of Object.entries(student.questions) as [string, string][]) {
      const groupLines = baseGroups.map((g) => `${g.canonical}: ${g.variants.join(", ")}`).join("\n");
      const prompt = `다음 학생 답안을 주어진 키워드 그룹을 기준으로 채점해주세요.

답안: ${answer}
키워드 그룹:
${groupLines}

채점 기준:
- 키워드 포함 정도
- 답안의 정확성
- 설명의 완성도
- 0-4점 척도

JSON 형태로 반환:
{
  "score": 점수,
  "feedback": "피드백 내용",
  "matched_keywords": ["매칭된 키워드들 (canonical)"]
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
          const matchedGroups: KeywordGroup[] = [];

          for (const group of baseGroups) {
            const variantHit = group.variants.some((v) =>
              answerLower.includes(v.toLowerCase())
            );
            if (variantHit) {
              matchedGroups.push(group);
            }
          }
          
          score = Math.min(4, Math.max(0, matchedGroups.length));
          matchedKeywords = matchedGroups.map((g) => g.canonical);
          feedback = `키워드 그룹 ${matchedGroups.length}개 포함. 매칭된 대표어: ${matchedKeywords.join(', ')}`;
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
