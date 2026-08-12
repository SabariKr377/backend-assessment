import { PrismaClient } from "@prisma/client"
import { Request, Response } from "express"

const prisma=new PrismaClient()

export const createProperty= async(req:Request,res:Response,)=>{

    try{
        const{title, description, price, city, locality,
      propertyType, listingType, bedrooms, bathrooms, areaSqft}=req.body

      const property = await prisma.property.create({
      data: {
        title,
        description,
        price,
        city,
        locality,
        propertyType,
        listingType,
        bedrooms,
        bathrooms,
        areaSqft,
        ownerId: req.user!.user_id,
      },
    });
     return res.status(201).json({ message: 'property created successfully', property });
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' });
  }

}

export const searchProperties = async (req: Request, res: Response) => {
  try {
    const {
      city,
      minBudget,
      maxBudget,
      propertyType,
      bedrooms,
      listingType,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      cursor,
      limit = '20',
    } = req.query as Record<string, string>;

    const take = Math.min(Number(limit) || 20, 50); // what is this  full code 

    const where: any = { status: 'Active' };
    if (city) where.city = { equals: city, mode: 'insensitive' };
    if (propertyType) where.propertyType = propertyType;
    if (listingType) where.listingType = listingType;
    if (bedrooms) where.bedrooms = Number(bedrooms);
    if (minBudget || maxBudget) {
      where.price = {};
      if (minBudget) where.price.gte = Number(minBudget);
      if (maxBudget) where.price.lte = Number(maxBudget);
    }

    const orderByField = sortBy === 'price' ? 'price' : 'createdAt';
    const orderDirection = sortOrder === 'asc' ? 'asc' : 'desc';

    const properties = await prisma.property.findMany({
      where,
      take: take + 1,
      ...(cursor ? { skip: 1, cursor: { property_id: cursor } } : {}),
      orderBy: [
        { [orderByField]: orderDirection },
        { property_id: 'asc' },
      ],
      select: {
        property_id: true,
        title: true,
        price: true,
        city: true,
        locality: true,
        propertyType: true,
        listingType: true,
        bedrooms: true,
        bathrooms: true,
        areaSqft: true,
        createdAt: true,
      },
    });

    const hasNextPage = properties.length > take;
    const results = hasNextPage ? properties.slice(0, take) : properties;
    const nextCursor = hasNextPage ? results[results.length - 1].property_id : null;

    return res.status(200).json({
      results,
      pagination: { nextCursor, hasNextPage, count: results.length },
    });
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' });
  }
};

export const getPropertyById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    const property = await prisma.property.findUnique({ where: { property_id: id } });

    if (!property) {
      return res.status(404).json({ message: 'property not found' });
    }

    const minPrice = property.price * 0.8;
    const maxPrice = property.price * 1.2;

    const similarProperties = await prisma.property.findMany({
      where: {
        property_id: { not: property.property_id }, 
        city: property.city,
        propertyType: property.propertyType,
        price: { gte: minPrice, lte: maxPrice },
        status: 'Active',
      },
      take: 6, // why do we need this 
      orderBy: { createdAt: 'desc' },
      select: {
        property_id: true,
        title: true,
        price: true,
        city: true,
        locality: true,
        propertyType: true,
        bedrooms: true,
        bathrooms: true,
        areaSqft: true,
      },
    });

    return res.status(200).json({
      property,
      similarProperties,
    });
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' });
  }
};


export const updateProperty = async (req: Request, res: Response) => {
  try {
    const id  = req.params.id as string;
    const { title, description, price, city, locality, propertyType, listingType, bedrooms, bathrooms, areaSqft, status } = req.body;

    const updated = await prisma.property.update({
      where: { property_id: id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(city && { city }),
        ...(locality !== undefined && { locality }),
        ...(propertyType && { propertyType }),
        ...(listingType && { listingType }),
        ...(bedrooms !== undefined && { bedrooms: Number(bedrooms) }),
        ...(bathrooms !== undefined && { bathrooms: Number(bathrooms) }),
        ...(areaSqft !== undefined && { areaSqft: Number(areaSqft) }),
        ...(status && { status }),
      },
    });

    return res.status(200).json({ message: 'property updated successfully', property: updated });
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' });
  }
};

export const deleteProperty = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;

    await prisma.property.delete({ where: { property_id: id } });

    return res.status(200).json({ message: 'property deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'internal server error' });
  }
};


export const createInquiry = async (req: Request, res: Response) => {
  try {
    const propertyId = req.params.id as string;
    const { message } = req.body;
    const senderId = req.user!.user_id;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ message: 'message is required' });
    }

    const property = await prisma.property.findUnique({ where: { property_id: propertyId } });
    if (!property) {
      return res.status(404).json({ message: 'property not found' });
    }

    // prevent inquiring about your own listing
    if (property.ownerId === senderId) {
      return res.status(400).json({ message: 'you cannot inquire about your own property' });
    }

    const inquiry = await prisma.inquiry.create({
      data: { propertyId, senderId, message },
    });

    return res.status(201).json({ message: 'inquiry sent successfully', inquiry });
  } catch (error: any) {
    if (error.code === 'P2002') {
     
      return res.status(409).json({ message: 'you have already inquired about this property' });
    }
    return res.status(500).json({ message: 'internal server error' });
  }
};   // use only the user is send the message how the owner willl replay 
