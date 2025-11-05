const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Serve static files
app.use(express.static('dist'));

// Serve the main HTML file for all routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Mobile-friendly server running at:`);
  console.log(`📱 Mobile: http://192.168.31.151:${port}`);
  console.log(`💻 Laptop: http://localhost:${port}`);
  console.log(`\n📸 AuraCam is ready for mobile testing!`);
});
