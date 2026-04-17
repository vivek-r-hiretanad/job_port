// const express=require('express');
// const cors=require('cors');
// require('dotenv').config();

// const app =express();

// app.use(cors({
//     origin : 'http://localhost:3000',
//     methods:['GET','POST','PUT','PATCH','DELETE'],
//     allowedHeaders:['Content-Type']
// }));

// app.use(express.json()); //convert json into req.body

// app.use(express.urlencoded({extended:true}));

// const jobRoutes  = require('./routes/jobRoutes');
// const applicationRoutes = require('./routes/applicationRoutes');
// const aiRoutes = require('./routes/aiRoutes');
// app.use('/jobs',jobRoutes);
// app.use('/',applicationRoutes);

// app.get('/',(req,res)=>{
//     res.json({message:"Job portal API is running !",status : 'OK'});
// });

// app.use((req,res) => {
//     res.status(404).json({success:false,message:`Route ${req.url} not found`});

// })

// app.use((err,req,res,next)=>{
//     console.error("Unhandled error : ",err.stack);
//     res.status(500).json({success:false,message:"Internal Server error"});
// })

// app.use('/ai', aiRoutes);
// const PORT = process.env.PORT || 5000;

// app.listen(PORT,()=>{
//     console.log(`Server running at http://localhost:${PORT}`);
// });



// ============================================================
// FILE: backend/server.js
//
// THE BUG: app.use('/ai', aiRoutes) was placed AFTER the
// 404 handler. Express processes middleware top-to-bottom
// and stops at the first match. The 404 handler matched
// every /ai request before aiRoutes ever got a chance.
//
// THE FIX: Move ALL app.use(routes) ABOVE the 404 handler.
//
// CORRECT ORDER:
//   1. require('dotenv').config()   ← must be very first
//   2. app = express()
//   3. Middleware (cors, json, urlencoded)
//   4. All route mounts             ← ALL of them together
//   5. 404 handler                  ← AFTER all routes
//   6. Error handler                ← always last
// ============================================================

// dotenv MUST be the very first line — before anything reads process.env
require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const app = express();

// ── STEP 1: Middleware ──────────────────────────────────────
// These run on every request before any route handles it.
// Order matters: cors → json parser → routes

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());                     // Parses JSON body → req.body
app.use(express.urlencoded({ extended: true })); // Parses form data → req.body

// ── STEP 2: Import all route files ─────────────────────────
const jobRoutes         = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const aiRoutes          = require('./routes/aiRoutes');

// ── STEP 3: Health check route ──────────────────────────────
// Simple GET / to confirm server is alive
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Job Portal API is running!',
    status: 'OK',
   
    routes: {
      jobs:        '/jobs',
      applied:     '/applied',
      aiRecommend: 'POST /ai/recommend',
      aiChat:      'POST /ai/chat'
    }
  });
});

// ── STEP 4: Mount ALL routes ────────────────────────────────
// THE FIX IS HERE — all three route groups are together,
// above the 404 handler.
//
// How prefix mounting works:
//   app.use('/jobs', jobRoutes)
//   → router.get('/')    becomes GET  /jobs
//   → router.get('/:id') becomes GET  /jobs/:id
//   → router.post('/')   becomes POST /jobs
//
//   app.use('/ai', aiRoutes)
//   → router.post('/recommend') becomes POST /ai/recommend ✅
//   → router.post('/chat')      becomes POST /ai/chat      ✅

app.use('/jobs', jobRoutes);        // → /jobs and /jobs/:id
app.use('/', applicationRoutes);    // → /apply and /applied
app.use('/ai', aiRoutes);           // → /ai/recommend and /ai/chat  ← FIXED POSITION

// ── STEP 5: 404 Handler ─────────────────────────────────────
// MUST come after ALL route mounts.
// Only runs if NO route above matched the request.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`,
    hint: 'Check that your route is mounted in server.js above this 404 handler'
  });
});

// ── STEP 6: Global Error Handler ────────────────────────────
// MUST be last. The 4 parameters (err,req,res,next) tell
// Express this is an error handler — don't remove any of them.
app.use((err, req, res, next) => {
  console.error('💥 Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── STEP 7: Start server ────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);


  if (!process.env.DB_HOST) {
    console.warn('⚠️  DB_HOST not found in .env — database routes will fail!');
  }
});