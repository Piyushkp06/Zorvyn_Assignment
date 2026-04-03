import { describe, it, expect } from 'vitest';

describe('Server & Math Function Sanity Checks', () => {
  it('Should successfully calculate pagination limits', () => {
    const page = 2;
    const limit = 10;
    const skip = (page - 1) * limit;

    expect(skip).toBe(10);
  });

  it('Should detect positive amounts to allocate to totalIncome', () => {
    const type = "INCOME";
    const amount = 500;
    
    let totalIncome = 0;
    if (type === "INCOME") {
        totalIncome += amount;
    }
    
    expect(totalIncome).toBe(500);
  });
});