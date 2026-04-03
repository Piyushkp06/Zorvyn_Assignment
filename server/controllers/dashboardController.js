import { PrismaClient } from "@prisma/client";
import { ApiError } from "../utils/ApiError.js";

const prisma = new PrismaClient();

export const getDashboardSummary = async (req, res, next) => {
  try {
    // Optionally filter by date range from req.query
    const records = await prisma.record.findMany({
      where: { isDeleted: false }
    });

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryTotals = {};

    records.forEach((r) => {
      if (r.type === "INCOME") {
        totalIncome += r.amount;
      } else if (r.type === "EXPENSE") {
        totalExpenses += r.amount;
      }

      if (!categoryTotals[r.category]) {
        categoryTotals[r.category] = { INCOME: 0, EXPENSE: 0 };
      }
      categoryTotals[r.category][r.type] += r.amount;
    });

    const netBalance = totalIncome - totalExpenses;

    const recentActivity = await prisma.record.findMany({
      where: { isDeleted: false },
      orderBy: { date: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    return res.status(200).json({
      totalIncome,
      totalExpenses,
      netBalance,
      categoryTotals,
      recentActivity,
    });
  } catch (error) {
    console.log({ error });
    if (error instanceof ApiError) return next(error);
    next(new ApiError(500, "Internal Server Error"));
  }
};
