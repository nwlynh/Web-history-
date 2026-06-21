const express = require('express');
const cors = require('cors');
const path = require('path');

const { initializeDatabase } = require('./models/SchemaModel');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', apiRoutes);

app.get('/', (req, res) => res.redirect('/index.html'));
app.get('/admin', (req, res) => res.redirect('/admin.html'));

app.use((req, res) => {
    res.status(404).json({ error: 'Khong tim thay API' });
});
app.use(errorHandler);

initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server tai: http://localhost:${PORT}`);
            console.log(`Ban do:     http://localhost:${PORT}/`);
            console.log(`Quan tri:   http://localhost:${PORT}/admin`);
        });
    })
    .catch((err) => {
        console.error('Loi khoi tao database:', err.message);
        process.exit(1);
    });
