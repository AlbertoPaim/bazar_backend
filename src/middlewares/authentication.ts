import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const jwtKey = process.env.jwt_key;

type JwtPayload = {
  userId: number;
  isAdmin: boolean;
};

export const authentication: RequestHandler = async (req, res, next) => {
  const { authorization } = req.headers;

  try {
    if (!authorization) {
      return res.status(401).json({ message: "Acesso não autorizado." });
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Acesso não autorizado." });
    }

    const payload = jwt.verify(token, jwtKey) as JwtPayload;

    if (!payload.isAdmin) {
      return res.status(403).json({ message: "Acesso negado. Apenas administradores podem acessar este recurso." });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      return res.status(401).json({ message: "Acesso não autorizado." });
    }

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "Token inválido ou expirado." });
    }
    console.error("Erro no middleware de autenticação:", error);
    return res.status(500).json({ message: "Houve um erro no servidor." });
  }
};