// src/routes/cardRoutes.js
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/authMiddleware.js';

const prisma = new PrismaClient();
const router = Router();

/* // Teste básico para garantir que o arquivo está sendo carregado corretamente
router.get('/teste', authenticateToken, (req, res) => {
    res.json({ message: 'Rota de cards funcionando!' });
}); */


// POST /api/cards
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { title, content, color } = req.body;
        const userId = req.user.userId;

        if (!title?.trim() || !content?.trim()) {
            return res.status(400).json({ message: 'Título e conteúdo são obrigatórios.' });
        }

        // Cores permitidas em hex
        const colorMap = {
            blue: '#0000FF',
            green: '#008000',
            red: '#FF0000',
            yellow: '#FFFF00',
        };; // azul, verde, vermelho, amarelo
        const selectedColor = colorMap[color] || colorMap['blue']; // azul como padrão

        const newCard = await prisma.card.create({
            data: {
                title,
                content,
                color: req.body.color,
                userId,
            },
        });

        res.status(201).json({
            message: 'Card criado com sucesso.',
            card: newCard,
        });

    } catch (error) {
        console.error('Erro ao criar card:', error);
        res.status(500).json({ message: 'Erro ao criar card.' });
    }
});


// GET /api/cards
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const cards = await prisma.card.findMany({
            where: { userId },
            orderBy: { id: 'desc' } // mostra os mais recentes primeiro
        });

        res.json({ cards });

    } catch (error) {
        console.error('Erro ao buscar cards:', error);
        res.status(500).json({ message: 'Erro ao buscar cards.' });
    }
});

// PUT /api/cards/:id
router.put('/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, content, color } = req.body;
        const userId = req.user.userId;

        // Verifica se o card pertence ao usuário logado
        const card = await prisma.card.findUnique({
            where: { id }
        });

        if (!card || card.userId !== userId) {
            return res.status(404).json({ message: 'Card não encontrado ou acesso negado.' });
        }

        const updatedCard = await prisma.card.update({
            where: { id },
            data: { title, content, color }
        });

        res.json({ message: 'Card atualizado com sucesso.', card: updatedCard });

    } catch (error) {
        console.error('Erro ao atualizar card:', error);
        res.status(500).json({ message: 'Erro ao atualizar card.' });
    }
});

// DELETE /api/cards/:id – deletar um card específico
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const cardId = req.params.id;

        // Verifica se o card pertence ao usuário
        const card = await prisma.card.findUnique({
            where: { id: cardId },
        });

        if (!card || card.userId !== userId) {
            return res.status(403).json({ message: 'Acesso negado. Card não pertence ao usuário.' });
        }

        await prisma.card.delete({
            where: { id: cardId },
        });

        res.json({ message: 'Card deletado com sucesso.' });
    } catch (error) {
        console.error('Erro ao deletar card:', error);
        res.status(500).json({ message: 'Erro ao deletar card.' });
    }
});


export default router;
