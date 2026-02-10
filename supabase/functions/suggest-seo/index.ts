// supabase/functions/suggest-seo/index.ts
// Deploy: supabase functions deploy suggest-seo
//
// วิธีตั้งค่า (Supabase Dashboard > Project Settings > Edge Functions > Secrets):
// - OPENAI_API_KEY = sk-... (จาก OpenAI)

const PAGE_CONTEXT: Record<string, { th: string; en: string }> = {
  home: { th: 'หน้าแรกของเว็บไซต์ Happy MPM - บริษัทเครือข่ายคุณภาพ ผลิตภัณฑ์สุขภาพและความงาม', en: 'Happy MPM homepage - quality network company, health and beauty products' },
  history: { th: 'ความเป็นมาของบริษัท Happy MPM', en: 'Company history of Happy MPM' },
  vision: { th: 'วิสัยทัศน์ พันธกิจ และค่านิยมของ Happy MPM', en: 'Vision, mission and values of Happy MPM' },
  awards: { th: 'เกียรติรางวัลที่บริษัทและผลิตภัณฑ์ได้รับ', en: 'Awards received by the company and products' },
  executive: { th: 'ทีมผู้บริหารของ Happy MPM', en: 'Executive team of Happy MPM' },
  'social-activity': { th: 'กิจกรรมเพื่อสังคม (CSR) ของ Happy MPM', en: 'Corporate social responsibility (CSR) activities of Happy MPM' },
  'join-our-business': { th: 'ชวนร่วมธุรกิจเครือข่ายกับ Happy MPM', en: 'Join Happy MPM network business' },
  'business-tool': { th: 'เครื่องมือช่วยทำธุรกิจสำหรับสมาชิก', en: 'Business tools for members' },
  'calendar-of-events': { th: 'ปฏิทินกิจกรรมและงานอีเวนต์', en: 'Calendar of events and activities' },
  'all-promotions': { th: 'โปรโมชันทั้งหมด', en: 'All promotions' },
  'all-news': { th: 'ข่าวสารและบทความทั้งหมด', en: 'All news and articles' },
  'news-article': { th: 'บทความข่าวสาร', en: 'News article' },
  'knowledge-base': { th: 'คลังความรู้และบทความแนะนำ', en: 'Knowledge base and how-to articles' },
  branches: { th: 'สาขาและจุดให้บริการ Happy MPM', en: 'Happy MPM branches and service points' },
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization' } });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    return jsonResponse({ error: 'OPENAI_API_KEY not configured' }, 500);
  }

  let body: { page_key?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const pageKey = (body.page_key || 'home').toString();
  const lang = (body.lang || 'th').toLowerCase() === 'en' ? 'en' : 'th';

  const context = PAGE_CONTEXT[pageKey] || PAGE_CONTEXT.home;
  const pageDesc = lang === 'th' ? context.th : context.en;

  const prompt =
    lang === 'th'
      ? `คุณเป็นผู้เชี่ยวชาญ SEO สำหรับเว็บไซต์บริษัท Happy MPM (ธุรกิจเครือข่าย ผลิตภัณฑ์สุขภาพและความงาม)
สร้าง meta สำหรับหน้านี้: ${pageDesc}

ตอบเฉพาะ JSON เท่านั้น ในรูปแบบนี้ (ไม่มี markdown ไม่มีคำอธิบาย):
{"title":"หัวข้อไม่เกิน 60 ตัวอักษร","description":"คำอธิบายสั้นๆ ไม่เกิน 160 ตัวอักษร สำหรับ search และการแชร์ลิงก์"}

ข้อกำหนด: title และ description ต้องดึงดูดและเหมาะกับ SEO ภาษาไทย`
      : `You are an SEO expert for Happy MPM corporate website (network business, health and beauty products).
Generate meta for this page: ${pageDesc}

Reply with ONLY valid JSON, no markdown, no explanation:
{"title":"Page title, max 60 chars","description":"Short description, max 160 chars, for search and link sharing"}

Requirements: title and description must be engaging and SEO-friendly in English.`;

  try {
    const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error('OpenAI API error:', openaiRes.status, errText);
      return jsonResponse(
        {
          error: 'OpenAI request failed',
          details: errText.slice(0, 500),
        },
        502,
      );
    }

    const data = await openaiRes.json();
    const usage = data?.usage || null;
    const rateLimits = {
      limit_requests: openaiRes.headers.get('x-ratelimit-limit-requests') || null,
      remaining_requests: openaiRes.headers.get('x-ratelimit-remaining-requests') || null,
      limit_tokens: openaiRes.headers.get('x-ratelimit-limit-tokens') || null,
      remaining_tokens: openaiRes.headers.get('x-ratelimit-remaining-tokens') || null,
    };
    const content = data?.choices?.[0]?.message?.content?.trim() || '';
    if (!content) {
      return jsonResponse({ error: 'Empty response from OpenAI' }, 502);
    }

    // Strip possible markdown code block
    let raw = content;
    const codeMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeMatch) raw = codeMatch[1].trim();

    const parsed = JSON.parse(raw);
    const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
    const description = typeof parsed.description === 'string' ? parsed.description.trim() : '';

    return jsonResponse({
      suggested: { title, description },
      usage,
      rate_limits: rateLimits,
    });
  } catch (e) {
    console.error('suggest-seo error:', e);
    return jsonResponse(
      { error: e instanceof Error ? e.message : 'Internal error' },
      500
    );
  }
});
