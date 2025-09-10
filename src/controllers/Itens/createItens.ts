import { RequestHandler } from "express";
import { PrismaClient } from '@prisma/client'
import { z } from "zod";
import cloudinary from "../../utils/cloudinary";
import streamifier from 'streamifier';

const prisma = new PrismaClient()

const itemSchema = z.object({
  name: z.string().min(3, "O nome do item deve ter no mínimo 3 caracteres."),
  description: z.string().min(10, "A descrição deve ter no mínimo 10 caracteres."),
  price: z.string().transform(Number).pipe(z.number().positive("O preço deve ser um valor positivo.")),
  itemCategory: z.enum(['ROUPAS', 'CALCADOS', 'ELETRONICOS', 'LIVROS', 'DECORACAO', 'OUTROS'])
});

export const createItem: RequestHandler = async (req, res) => {
  try {
    const body = itemSchema.safeParse(req.body);

    if (!body.success) {
      return res.status(400).json({
        message: "Dados inválidos"
      });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Nenhuma imagem foi enviada." });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'bazar-images' },
        (error, result) => {
          if (result) {
            resolve(result);
          } else {
            reject(error);
          }
        }
      );
      streamifier.createReadStream(req.file.buffer).pipe(stream);
    });

    const imageUrl = (uploadResult as any).secure_url;

    const item = await prisma.item.create({
      data: {
        name: body.data.name,
        description: body.data.description,
        price: body.data.price,
        itemCategory: body.data.itemCategory,
        image_url: imageUrl,
        isAvailable: true,
      }
    });

    return res.status(201).json({
      message: "Item cadastrado com sucesso!",
      item
    });

  } catch (error) {
    console.error("Erro ao criar item:", error);
    return res.status(500).json({ message: "Ocorreu um erro ao processar sua solicitação" });
  }
};