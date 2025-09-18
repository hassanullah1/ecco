import { NextApiRequest, NextApiResponse } from 'next';
import {PrismaClient} from '../../../../../../generated/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
    const prisma = new PrismaClient();

  if (req.method === 'PATCH') {
    try {
      const { status } = req.body;
      
      const updatedReview = await prisma.product_reviews.update({
        where: { review_id: Number(id) },
        data: { status }
      });

      res.status(200).json(updatedReview);
    } catch (error) {
      console.error('Error updating review:', error);
      res.status(500).json({ error: 'Failed to update review' });
    }
  } else {
    res.setHeader('Allow', ['PATCH']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}