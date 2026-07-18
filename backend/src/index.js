require('dotenv').config({
  path: require('path').resolve(__dirname, '../.env'),
});
const express = require('express');
const cors = require('cors');

const healthRoutes = require('./routes/health.route');
const plannerRoutes = require('./routes/planner.route');
const discoveryRoutes = require('./routes/discovery.route');
const extractorRoutes = require('./routes/extractor.route');
const extractionAgentRoutes = require('./routes/extraction-agent.route');
const newsAgentRoutes = require('./routes/news-agent.route');
const researchAgentRoutes = require('./routes/research-agent.route');
const searchRoutes = require('./routes/search.route');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/health', healthRoutes);
app.use('/planner', plannerRoutes);
app.use('/discovery', discoveryRoutes);
app.use('/extractor', extractorRoutes);
app.use('/extraction-agent', extractionAgentRoutes);
app.use('/news-agent', newsAgentRoutes);
app.use('/research-agent', researchAgentRoutes);
app.use('/search', searchRoutes);

// 404 Handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Resource not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
