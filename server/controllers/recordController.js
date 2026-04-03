import { PrismaClient } from "@prisma/client";
import { ApiError } from "../utils/ApiError.js";

const prisma = new PrismaClient();

export const createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const userId = req.userId; // Attached by auth middleware

    if (!amount || !type || !category) {
      throw new ApiError(400, "Amount, type, and category are required");
    }

    if (!["INCOME", "EXPENSE"].includes(type)) {
      throw new ApiError(400, "Type must be either INCOME or EXPENSE");
    }

    const record = await prisma.record.create({
      data: {
        amount: parseFloat(amount),
        type,
        category,
        date: date ? new Date(date) : undefined,
        notes,
        userId,
      },
    });

    return res.status(201).json({ record, message: "Record created successfully" });
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    next(new ApiError(500, "Internal Server Error"));
  }
};

export const getRecords = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10, search } = req.query;

    const filter = { isDeleted: false };
    if (type) filter.type = type;
    if (category) filter.category = category;
    
    if (search) {
      filter.OR = [
        { notes: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!isNaN(start.getTime())) filter.date.gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!isNaN(end.getTime())) filter.date.lte = end;
      }
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [records, total] = await Promise.all([
      prisma.record.findMany({
        where: filter,
        orderBy: { date: "desc" },
        skip,
        take,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.record.count({ where: filter })
    ]);

    return res.status(200).json({
      data: records,
      meta: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    next(new ApiError(500, "Internal Server Error"));
  }
};

export const getRecordById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const record = await prisma.record.findFirst({
      where: { id, isDeleted: false },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!record) {
      throw new ApiError(404, "Record not found");
    }

    return res.status(200).json(record);
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    next(new ApiError(500, "Internal Server Error"));
  }
};

export const updateRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount, type, category, date, notes } = req.body;

    const existing = await prisma.record.findFirst({ where: { id, isDeleted: false } });
    if (!existing) throw new ApiError(404, "Record not found or Deleted");

    const updateData = {};
    if (amount) updateData.amount = parseFloat(amount);
    if (type) updateData.type = type;
    if (category) updateData.category = category;
    if (date) updateData.date = new Date(date);
    if (notes !== undefined) updateData.notes = notes;

    const record = await prisma.record.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({ record, message: "Record updated successfully" });
  } catch (error) {
    console.log({ error });
    if (error.code === "P2025") {
      return next(new ApiError(404, "Record not found"));
    }
    next(new ApiError(500, "Internal Server Error"));
  }
};

export const deleteRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Soft Delete Implementation
    await prisma.record.update({ 
        where: { id },
        data: { isDeleted: true }
    });

    return res.status(200).json({ message: "Record deleted successfully" });
  } catch (error) {
    console.log({ error });
    if (error.code === "P2025") {
      return next(new ApiError(404, "Record not found"));
    }
    next(new ApiError(500, "Internal Server Error"));
  }
};
