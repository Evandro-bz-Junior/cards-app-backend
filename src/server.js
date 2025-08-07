import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js'; // ← aqui
import cardRoutes from './routes/cardRoutes.js';

const PORT = process.env.PORT || 3000;
const app = express();
app.use(cors());

app.use(express.json()); // Habilita o uso de JSON no body

app.use('/api/auth', authRoutes); // ← define que todas as rotas começam com /api/auth
app.use('/api/cards', cardRoutes); //  ← define que todas as rotas começam com /api/cards


app.get('/', (req, res) => {
    res.send('API está no ar!');
});



app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
