const express = require('express');
const cors = require('cors');
const path = require('path');

const { initializeDatabase } = require('./models/SchemaModel');
const eventRoutes = require('./routes/events');
const characterRoutes = require('./routes/characters');
const locationRoutes = require('./routes/locations');
const eventTypeRoutes = require('./routes/eventTypes');
const subEventRoutes = require('./routes/subEvents');
const uploadRoutes = require('./routes/uploads');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/events', eventRoutes);
app.use('/api/nhan-vat', characterRoutes);
app.use('/api/characters', characterRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/event-types', eventTypeRoutes);
app.use('/api/sub-events', subEventRoutes);
app.use('/api/upload', uploadRoutes);

app.use((req, res) => {
    res.status(404).json({ error: 'Khong tim thay API' });
});
app.use(errorHandler);

initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server tai: http://localhost:${PORT}`);
            console.log(`Ban do:     http://localhost:${PORT}/index.html`);
            console.log(`Quan tri:   http://localhost:${PORT}/admin.html`);
        });
    })
    .catch((err) => {
        console.error('Loi khoi tao database:', err.message);
        process.exit(1);
    });
