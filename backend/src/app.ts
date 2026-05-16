import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 8567;
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

app.use(cors());
app.use(express.json());

// TYPES
interface AuthRequest extends express.Request {
  user?: { id: number; role: string; groupId?: number };
}

// MIDDLEWARE
const authenticateToken = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// ROUTES

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });
  
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, groupId: user.groupId }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, role: user.role, username: user.username, groupId: user.groupId });
});

// Get Groups (for voting)
app.get('/api/groups', authenticateToken, async (req, res) => {
  const groups = await prisma.group.findMany({
    include: {
      _count: {
        select: { receivedVotes: true } 
      } // Optional: hide actual scores from students until end? Requirement says "view stats after completion".
        // But maybe show list first.
    }
  });
  res.json(groups);
});

// Get Vote Status for current user
app.get('/api/my-votes', authenticateToken, async (req: AuthRequest, res) => {
  if (!req.user) return res.sendStatus(401);
  const votes = await prisma.vote.findMany({
    where: { voterId: req.user.id }
  });
  res.json(votes);
});

// Cast Vote
app.post('/api/vote', authenticateToken, async (req: AuthRequest, res) => {
  if (!req.user || req.user.role !== 'STUDENT') {
    return res.status(403).json({ error: '只有学生可以投票' });
  }

  const schema = z.object({
    targetGroupId: z.number(),
    score: z.number().min(0).max(100),
    comment: z.string().optional()
  });

  const validation = schema.safeParse(req.body);
  if (!validation.success) return res.status(400).json({ error: '无效的数据' });

  const { targetGroupId, score, comment } = validation.data;

  // Prevent self-voting (Group cannot vote for itself)
  if (req.user.groupId === targetGroupId) {
    return res.status(400).json({ error: '不能给自己小组投票' });
  }

  try {
    const vote = await prisma.vote.upsert({
      where: {
        voterId_targetGroupId: {
          voterId: req.user.id,
          targetGroupId
        }
      },
      update: { score, comment },
      create: {
        score,
        comment,
        voterId: req.user.id,
        targetGroupId
      }
    });
    res.json(vote);
  } catch (e) {
    res.status(500).json({ error: '投票失败' });
  }
});

// Stats (Teacher and Students after voting)
app.get('/api/stats', authenticateToken, async (req, res) => {
  // Logic: Calculate average score effectively
  // Prisma aggregation
  const groups = await prisma.group.findMany({
    include: {
      receivedVotes: true
    }
  });

  const stats = groups.map((g: any) => {
    const totalScore = g.receivedVotes.reduce((acc: number, v: any) => acc + v.score, 0);
    const avg = g.receivedVotes.length > 0 ? totalScore / g.receivedVotes.length : 0;
    return {
        id: g.id,
        name: g.name,
        className: g.className,
        avg: avg.toFixed(2),
        voteCount: g.receivedVotes.length
    };
  }).sort((a: any, b: any) => Number(b.avg) - Number(a.avg));

  res.json(stats);
});

// ADMIN: Create Group
app.post('/api/groups', authenticateToken, async (req: AuthRequest, res) => {
  if (req.user?.role !== 'TEACHER') return res.sendStatus(403);
  
  const { name, description, className } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });

  try {
    const group = await prisma.group.create({
      data: { name, description, className }
    });
    res.json(group);
  } catch (e) {
    res.status(500).json({ error: 'Creation failed' });
  }
});

// ADMIN: Update Group
app.put('/api/groups/:id', authenticateToken, async (req: AuthRequest, res) => {
  if (req.user?.role !== 'TEACHER') return res.sendStatus(403);
  
  const { id } = req.params;
  const { name, description, className } = req.body;

  try {
    const group = await prisma.group.update({
      where: { id: parseInt(id) },
      data: { name, description, className }
    });
    res.json(group);
  } catch (e) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ADMIN: Delete Group
app.delete('/api/groups/:id', authenticateToken, async (req: AuthRequest, res) => {
  if (req.user?.role !== 'TEACHER') return res.sendStatus(403);
  
  const { id } = req.params;

  try {
    // Transaction to safely delete related votes/users if needed or cascade?
    // For simplicity, we might need to handle foreign keys.
    // Prisma requires deleting relations or setting onDelete: Cascade in schema.
    // Let's try direct delete and catch error if relations exist.
    // Or clear votes first.
    
    // First delete votes for this group
    await prisma.vote.deleteMany({ where: { targetGroupId: parseInt(id) } });
    
    // Update users who belong to this group to have null groupId
    await prisma.user.updateMany({
        where: { groupId: parseInt(id) },
        data: { groupId: null }
    });

    const group = await prisma.group.delete({
      where: { id: parseInt(id) }
    });
    res.json(group);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Delete failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
