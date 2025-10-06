// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

// Prompt templates
const promptTemplates = {
  headlines: `Generate 3 attention-grabbing headlines for {{platform}} about {{companyName}}'s {{product}}. 
    The headlines should be:
    - Engaging and platform-appropriate
    - Highlight unique value propositions
    - Concise and impactful`,
    
  cta: `Create 3 compelling call-to-action phrases for {{platform}} to promote {{companyName}}'s {{product}}.
    The CTAs should:
    - Be action-oriented
    - Create a sense of urgency
    - Match the tone of the platform
    - Clearly communicate the product's benefit`
};

// Generate content route
app.post('/generate', async (req, res) => {
  try {
    const { companyName, product, platform, contentType } = req.body;

    // Validate input
    if (!companyName || !product || !platform || !contentType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Get prompt template
    const promptTemplate = promptTemplates[contentType] || promptTemplates.headlines;

    // Generate prompt
    const prompt = promptTemplate
      .replace('{{companyName}}', companyName)
      .replace('{{product}}', product)
      .replace('{{platform}}', platform);

    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({ content: text });
  } catch (error) {
    console.error('Content Generation Error:', error);
    res.status(500).json({ error: 'Failed to generate content' });
  }
});

// Serve index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});