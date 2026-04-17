// ============================================================
// AI ROUTES
// FILE: backend/routes/aiRoutes.js
//
// Defines the URL endpoints for AI features.
// These are just 2 simple POST routes.
//
// POST /ai/recommend → Job recommendation by skills
// POST /ai/chat      → Chat assistant conversation
// ============================================================

const express    = require('express');
const router     = express.Router();
const { recommendJobs, chatAssistant } = require('../controllers/aiController');

// POST /ai/recommend
// Body: { skills: "React, Node.js, SQL" }
// Returns: AI-generated job recommendations
router.post('/recommend', recommendJobs);

// POST /ai/chat
// Body: { message: "Which job is best for React?", conversationHistory: [] }
// Returns: AI reply + updated conversation history
router.post('/chat', chatAssistant);

module.exports = router;