import { RequestHandler } from "express";
import { PrismaClient } from '@prisma/client'
import { z } from "zod";
import bcrypt from "bcrypt";

const prisma = new PrismaClient()

const userSchema = z.object({
  name: z.string().min(3, "O nome deve ter no mínimo 3 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(4, "A senha precisa ter no mínimo 4 caracteres")
})

export const createUser: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body
  try {

    const body = userSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({ message: "Email ou senha inválidos" });
    }

    const userExist = await prisma.user.findUnique({ where: { email } })


    if (userExist) {
      return res.json({ message: "Usuário já existe" })
    }

    const cryptedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: cryptedPassword,
        isAdmin: false
      }
    })

    return res.status(201).json({ message: "usuario cadastrado com sucesso!", usuario: user })

  } catch (error) {
    console.log(error);

    return res.status(500).json({ message: "Ocorreu um erro ao processar sua solicitação" });
  }
};

