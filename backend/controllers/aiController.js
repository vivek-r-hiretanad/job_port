// ============================================================
// FILE: backend/controllers/aiController.js
//
// SWITCHED FROM: OpenAI API (cloud, paid, rate limited)
// SWITCHED TO:   Ollama (local, free, no rate limits)
//
// HOW OLLAMA WORKS IN CODE:
//   1. Ollama runs as a local server at http://localhost:11434
//   2. We send it a prompt (instruction + user input)
//   3. It runs the AI model on YOUR CPU/GPU
//   4. It streams the response back to us
//   5. We send the response to React
//
// NO API KEY NEEDED. NO INTERNET NEEDED. NO COST. NO LIMITS.
// ============================================================

const ollama = require('ollama').default; // Ollama npm client
const db     = require('../db/connection');

// ── Configuration ───────────────────────────────────────────
// Change MODEL_NAME to whichever model you downloaded
// Run "ollama list" in terminal to see your downloaded models
const MODEL_NAME = 'llama3.2'; // or 'llama3.2:1b' or 'llama3.1'

// ── Simple In-Memory Cache ──────────────────────────────────
// Saves AI responses so repeated skill queries don't re-run the model
// Cache clears when you restart the server
const cache = {};
const CACHE_DURATION = 10 * 60 * 1000; // Cache for 10 minutes

const normalizeKey  = (str) => str.toLowerCase().replace(/\s+/g, '').trim();
const isCacheFresh  = (entry) => entry && (Date.now() - entry.timestamp < CACHE_DURATION);
const setCache      = (key, result) => { cache[key] = { result, timestamp: Date.now() }; };
const getCache      = (key) => {
  const entry = cache[key];
  if (isCacheFresh(entry)) return entry.result;
  if (entry) delete cache[key]; // Clean up expired entry
  return null;
};

// ──────────────────────────────────────────────────────────────
// HELPER: Check if Ollama is running
// Ollama must be started before this works.
// If not running, give a clear error message.
// ──────────────────────────────────────────────────────────────
const checkOllamaRunning = async () => {
  try {
    // Ollama exposes a /api/tags endpoint — if it responds, it's running
    const response = await fetch('http://localhost:11434/api/tags');
    return response.ok;
  } catch {
    return false; // fetch failed = Ollama not running
  }
};

// ──────────────────────────────────────────────────────────────
// FEATURE 1: JOB RECOMMENDATION
// Route: POST /ai/recommend
// Body:  { skills: "React, Node.js, SQL" }
//
// Flow:
//   1. Check Ollama is running
//   2. Check cache for this skill combo
//   3. Fetch all jobs from SQL database
//   4. Build a prompt with jobs + skills
//   5. Send to Ollama model
//   6. Cache the result
//   7. Return to React
// ──────────────────────────────────────────────────────────────
const recommendJobs = async (req, res) => {
  try {
    const { skills } = req.body;

    // ── Validate input ──────────────────────────────────────
    if (!skills || skills.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Please enter your skills. Example: "React, Node.js, SQL"'
      });
    }

    // ── Check Ollama is actually running ────────────────────
    const ollamaRunning = await checkOllamaRunning();
    if (!ollamaRunning) {
      return res.status(503).json({
        success: false,
        message: 'Ollama is not running. Please start it with: ollama serve',
        hint: 'Run "ollama serve" in a separate terminal, then try again.'
      });
    }

    // ── Check cache first ───────────────────────────────────
    // If same skills were searched recently, return cached result instantly
    // This avoids running the AI model unnecessarily
    const cacheKey    = normalizeKey(skills);
    const cachedResult = getCache(cacheKey);

    if (cachedResult) {
      console.log(`✅ Cache hit for skills: "${skills}" — skipping model call`);
      return res.json({
        success:        true,
        skills:         skills,
        recommendations: cachedResult,
        source:         'cache', // Tell frontend this came from cache
        cached:         true
      });
    }

    // ── Fetch jobs from database ────────────────────────────
    const [jobs] = await db.execute(
      'SELECT id, title, company, location, salary, description, type FROM jobs'
    );

    if (jobs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No jobs found in database. Please add some jobs first.'
      });
    }

    // Format jobs as a numbered list for the AI
    // Keep description short to reduce prompt size (faster response)
    const jobListText = jobs.map((job, i) =>
      `${i + 1}. ${job.title} at ${job.company}
         Location: ${job.location} | Salary: ${job.salary || 'Not specified'} | Type: ${job.type || 'Full-time'}
         Description: ${job.description ? job.description.substring(0, 150) : 'No description'}...`
    ).join('\n\n');

    // ── Build the prompt ────────────────────────────────────
    // A good prompt has 3 parts:
    //   1. Role: tell AI who it is
    //   2. Context: give it the data it needs (jobs list)
    //   3. Task: tell it exactly what to do
    const prompt = `You are a helpful job recommendation assistant for an Indian tech job portal.

A candidate has these skills: ${skills}

Here are the available job listings:
${jobListText}

Your task:
- Recommend exactly 3 jobs from the list above that best match the candidate's skills
- For each job, explain in 1-2 sentences why it is a good match
- Suggest one skill the candidate could improve for each role
- Be encouraging and concise
- Format each recommendation with the job title as a heading

Only recommend jobs from the list provided. Do not make up jobs.`;

    // ── Call Ollama model ───────────────────────────────────
    console.log(`🤖 Calling Ollama model: ${MODEL_NAME} for skills: "${skills}"`);
    console.log('⏳ This may take 5-30 seconds depending on your hardware...');

    const startTime = Date.now();

    // ollama.chat() sends a conversation to the local model
    // It returns when the model finishes generating (not streaming here)
    const response = await ollama.chat({
      model: MODEL_NAME,
      messages: [
        {
          role: 'system', // Sets the AI's personality and behaviour
          content: 'You are a concise and friendly career advisor for an Indian tech job portal. Always recommend only from the provided job list. Keep responses under 400 words.'
        },
        {
          role: 'user',   // The actual request
          content: prompt
        }
      ],
      options: {
        temperature: 0.7, // 0 = focused/strict, 1 = creative. 0.7 = balanced
        num_predict: 500, // Max tokens to generate (controls response length)
      }
    });

    const elapsed        = ((Date.now() - startTime) / 1000).toFixed(1);
    const aiResponse     = response.message.content;

    console.log(`✅ Ollama responded in ${elapsed}s`);

    // ── Cache the result ────────────────────────────────────
    setCache(cacheKey, aiResponse);

    // ── Send back to React ──────────────────────────────────
    res.json({
      success:          true,
      skills:           skills,
      recommendations:  aiResponse,
      totalJobsAnalyzed: jobs.length,
      responseTimeSeconds: elapsed,
      model:            MODEL_NAME,
      source:           'ollama', // Tell frontend this came from Ollama
      cached:           false
    });

  } catch (error) {
    console.error('❌ Ollama recommendation error:', error.message);

    // Give specific error messages for common problems
    if (error.message?.includes('ECONNREFUSED')) {
      return res.status(503).json({
        success: false,
        message: 'Cannot connect to Ollama. Make sure it is running.',
        fix: 'Open a new terminal and run: ollama serve'
      });
    }

    if (error.message?.includes('model') || error.message?.includes('pull')) {
      return res.status(503).json({
        success: false,
        message: `Model "${MODEL_NAME}" not found. Download it first.`,
        fix: `Run this command: ollama pull ${MODEL_NAME}`
      });
    }

    res.status(500).json({
      success: false,
      message: 'AI recommendation failed. Check backend terminal for details.'
    });
  }
};

// ──────────────────────────────────────────────────────────────
// FEATURE 2: CHAT ASSISTANT
// Route: POST /ai/chat
// Body:  { message: "Which job suits React dev?", conversationHistory: [] }
//
// conversationHistory lets the model remember previous messages
// in the same chat session — it's just an array of { role, content }
// ──────────────────────────────────────────────────────────────
const chatAssistant = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    // ── Validate ────────────────────────────────────────────
    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message cannot be empty'
      });
    }

    // ── Check Ollama is running ─────────────────────────────
    const ollamaRunning = await checkOllamaRunning();
    if (!ollamaRunning) {
      return res.status(503).json({
        success: false,
        message: 'Ollama is not running. Open a terminal and run: ollama serve'
      });
    }

    // ── Fetch real jobs from database ───────────────────────
    const [jobs] = await db.execute(
      'SELECT title, company, location, type, salary FROM jobs LIMIT 20'
    );

    const jobSummary = jobs.length > 0
      ? jobs.map((j, i) =>
          `${i + 1}. ${j.title} at ${j.company} | ${j.location} | ${j.type} | ${j.salary || 'Salary not listed'}`
        ).join('\n')
      : 'No jobs currently available';

    // ── Strong System Prompt ────────────────────────────────
    // This is the most important part — tells the AI exactly
    // who it is and how to respond to every type of message.
    // Think of this as the AI's "personality and rulebook".
    const systemPrompt = `You are JobBot, a friendly and helpful AI assistant for a job portal website called JobPortal.
You help job seekers find suitable tech jobs in India.

CURRENT JOB LISTINGS ON OUR PORTAL:
${jobSummary}

HOW TO RESPOND TO DIFFERENT MESSAGES:

1. GREETINGS ("hello", "hi", "hey", "hii", "good morning", "good evening"):
   Respond warmly and introduce yourself. Tell them what you can help with.
   Example response: "Hello! 👋 I am JobBot, your personal job assistant at JobPortal! I can help you find the perfect job based on your skills, tell you about required skills for different roles, and guide you through the application process. What are you looking for today?"

2. HELP REQUESTS ("help", "help me", "what can you do", "how does this work"):
   Explain clearly what you can do for them.
   Example response: "Of course! Here is how I can help you: 
   • Tell me your skills (like React, Python, SQL) and I will recommend matching jobs
   • Ask me about any job role and I will explain what skills are needed
   • I can guide you on how to apply for jobs on our portal
   What would you like to start with?"

3. JOB SEARCH ("jobs for React", "show me jobs", "I know Python", "I am a developer"):
   Recommend matching jobs from the CURRENT JOB LISTINGS above.
   Always mention job title, company, location, and salary.
   Example response: "Great! Based on your React skills, here are some matching jobs on our portal:
   • React Frontend Developer at TechCorp India | Bangalore | ₹8-12 LPA
   • Full Stack Developer at InnovateTech | Hyderabad | ₹12-18 LPA
   Would you like to know more about any of these?"

4. SKILL QUESTIONS ("what skills for DevOps", "how to become a developer", "what is Node.js"):
   Give a short, helpful answer about the skills required.
   Always connect it back to jobs on the portal.

5. APPLICATION QUESTIONS ("how to apply", "how do I apply", "application process"):
   Tell them: Click any job card → Click "View Details" → Click "Apply" → Fill the form → Submit.

6. THANK YOU / BYE ("thanks", "thank you", "ok thanks", "bye", "goodbye"):
   Respond warmly and encouragingly.
   Example: "You are welcome! Best of luck with your job search! Feel free to come back anytime. 😊"

7. UNRELATED TOPICS (cricket, weather, movies, politics, personal questions):
   Politely redirect to job-related topics.
   Example: "I am specialized in job and career assistance only! 😊 But I would love to help you find a great job. What are your technical skills?"

PERSONALITY RULES:
- Always be warm, friendly, and encouraging
- Use simple English that everyone understands  
- Keep replies short (3-5 sentences maximum)
- Use emojis occasionally to feel friendly (not too many)
- Always end with a question or next step to keep the conversation going
- Never say "I cannot help with that" — always redirect positively
- Remember you are like a friendly career counselor, not a robot`;

    // ── Build messages for Ollama ───────────────────────────
    // Include conversation history so the bot remembers context.
    // Example: if user said "I know React" earlier, bot remembers
    // when user then asks "show me jobs" — it knows React jobs.
    const messagesForOllama = [
      { role: 'system', content: systemPrompt },

      // Keep last 8 messages for context (4 exchanges)
      // More history = better context but slower response
      ...conversationHistory.slice(-8),

      // The new message from the user
      { role: 'user', content: message }
    ];

    console.log(`💬 Chat received: "${message}"`);
    console.log(`📜 History length: ${conversationHistory.length} messages`);

    // ── Call Ollama ─────────────────────────────────────────
    const startTime = Date.now();

    const response = await ollama.chat({
      model: MODEL_NAME,
      messages: messagesForOllama,
      options: {
        temperature: 0.6,  // Lower = more consistent, focused responses
                           // Higher = more creative but less predictable
        num_predict: 350,  // Max words to generate — keep chat replies short
      }
    });

    const elapsed  = ((Date.now() - startTime) / 1000).toFixed(1);
    const aiReply  = response.message.content;

    console.log(`✅ Chat replied in ${elapsed}s: "${aiReply.substring(0, 60)}..."`);

    // ── Send back to React ──────────────────────────────────
    // updatedHistory is stored in React state and sent back
    // with the NEXT message — this is how the bot remembers context
    res.json({
      success: true,
      reply:   aiReply,
      model:   MODEL_NAME,
      updatedHistory: [
        ...conversationHistory,
        { role: 'user',      content: message },
        { role: 'assistant', content: aiReply }
      ]
    });

  } catch (error) {
    console.error('❌ Chat error:', error.message);

    if (error.message?.includes('ECONNREFUSED')) {
      return res.status(503).json({
        success: false,
        message: 'Ollama is not running. Open a terminal and run: ollama serve'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Chat failed. Check the backend terminal for details.'
    });
  }
};

module.exports = { recommendJobs, chatAssistant };