import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();
import { authenticateToken } from '../middleware/authMiddleware.js';



const prisma = new PrismaClient();
const router = Router();
console.log("🔄 authRoutes carregado");

/* router.get('/teste', (req, res) => {
    res.json({ message: 'Rota teste funcionando!' });
}); */

// POST /api/auth/register

router.post('/register', async (req, res) => {
    try {
        console.log('Recebeu requisição de registro');
        const { email, username, password } = req.body;
        console.log({ email, username, password });

        const usernameExists = await prisma.user.findUnique({
            where: { username },
        });
        console.log('Verificou username:', usernameExists);

        if (usernameExists) {
            return res.status(400).json({ message: 'Username já está em uso.' });
        }

        const emailExists = await prisma.user.findUnique({
            where: { email },
        });
        console.log('Verificou email:', emailExists);

        if (emailExists) {
            return res.status(400).json({ message: 'Email já está em uso.' });
        }

        // Criar hash da senha
        const hashedPassword = await bcrypt.hash(password, 10); // 10 é o salt rounds, bom equilíbrio entre segurança e performance

        // Cria o usuário no banco com a senha hasheada
        const user = await prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
            },
        });

        console.log('Usuário criado:', user);

        res.status(201).json({
            message: 'Usuário registrado com sucesso.',
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
        });

    } catch (error) {
        console.error('Erro ao registrar usuário:', error);
        res.status(500).json({ message: 'Erro interno do servidor.' });
    }
});

router.post('/login', async (req, res) => {
    try {
        console.log("Recebeu requisição de login");

        const { username, password } = req.body;
        console.log({ username, password });

        const user = await prisma.user.findUnique({
            where: { username },
        });

        if (!user) {
            return res.status(400).json({ message: 'Usuário não encontrado.' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        console.log("Senha válida?", isPasswordValid);

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Senha incorreta.' });
        }

        // Gerar o token
        const token = jwt.sign(
            { userId: user.id, username: user.username }, // payload
            process.env.JWT_SECRET,                       // chave secreta
            { expiresIn: '3h' }                           // tempo de expiração
        );

        res.status(200).json({
            message: 'Login realizado com sucesso.',
            token, // aqui vai o JWT
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
        });

    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ message: 'Erro interno do servidor.' });
    }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                email: true,
            },
        });

        if (!user) return res.status(404).json({ message: "Usuário não encontrado." });

        res.json({ user });
    } catch (error) {
        console.error("Erro na rota protegida:", error);
        res.status(500).json({ message: "Erro interno do servidor." });
    }
});

export default router;
