import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    // Check if user is admin
    const { data: { user } } = await supabaseClient.auth.getUser()
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('role')
      .eq('id', user?.id)
      .single()

    if (profile?.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Fetch business data
    const [
      { count: userCount },
      { count: enquiryCount },
      { count: loanCount },
      { data: recentLoans },
      { data: recentEnquiries }
    ] = await Promise.all([
      supabaseClient.from('profiles').select('*', { count: 'exact', head: true }),
      supabaseClient.from('enquiries').select('*', { count: 'exact', head: true }),
      supabaseClient.from('loan_applications').select('*', { count: 'exact', head: true }),
      supabaseClient.from('loan_applications').select('*').order('created_at', { ascending: false }).limit(5),
      supabaseClient.from('enquiries').select('*').order('created_at', { ascending: false }).limit(5)
    ])

    const businessData = {
      total_users: userCount,
      total_enquiries: enquiryCount,
      total_loans: loanCount,
      recent_loans: recentLoans,
      recent_enquiries: recentEnquiries,
      date: new Date().toISOString()
    }

    // Call Anthropic API
    const anthropicApiKey = Deno.env.get('ANTHROPIC_API_KEY')
    if (!anthropicApiKey) {
      return new Response(JSON.stringify({ error: 'Anthropic API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': anthropicApiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1024,
        system: "You are an expert business analyst for Grace Glory Company, a multi-service firm in Botswana. Analyze the provided data and give a concise, professional report with: 1. Key Performance Insights, 2. Growth Opportunities, 3. Potential Risks, 4. Recommended Actions. Use professional tone and markdown formatting.",
        messages: [
          { role: 'user', content: `Analyze this business data: ${JSON.stringify(businessData)}` }
        ],
      }),
    })

    const result = await response.json()
    const analysis = result.content[0].text

    return new Response(JSON.stringify({ analysis }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
