const WARNING_THRESHOLD_PERCENTAGE = 80;
const CRITICAL_THRESHOLD_PERCENTAGE = 95;

export function getCategoriesByPriority(categories) {
  return [...(categories || [])].sort((first, second) => first.priority - second.priority);
}

export function findCategoryByKey(categories, categoryKey) {
  return (categories || []).find((category) => category.key === categoryKey);
}

export function createCategoryLookupMap(categories) {
  return new Map((categories || []).map((category) => [category.key, category]));
}

function determineBalanceStatus(monthlyIncome, totalExpenses, availableBalance, spentPercentage) {
  if (monthlyIncome <= 0 && totalExpenses === 0) {
    return { label: 'Set Monthly Income', tone: 'neutral' };
  }
  if (availableBalance < 0) {
    return { label: 'Over Budget', tone: 'danger' };
  }
  if (spentPercentage >= WARNING_THRESHOLD_PERCENTAGE) {
    return { label: 'Near Limit', tone: 'danger' };
  }
  return { label: 'In Savings Range', tone: 'neutral' };
}

function buildWarningAlerts(categorySummaries, spentPercentage, monthlyIncome) {
  const warningAlerts = categorySummaries
    .filter((category) => category.limit > 0 && category.usedPercentage >= WARNING_THRESHOLD_PERCENTAGE)
    .map((category) => {
      const alertText =
        category.usedPercentage >= 100
          ? `${category.label} reached ${category.usedPercentage}% of its monthly limit.`
          : `${category.label} is at ${category.usedPercentage}% of its monthly limit.`;

      return {
        message: alertText,
        isCritical: category.usedPercentage >= CRITICAL_THRESHOLD_PERCENTAGE,
      };
    });

  if (spentPercentage >= WARNING_THRESHOLD_PERCENTAGE && monthlyIncome > 0) {
    warningAlerts.unshift({
      message: `Monthly spending is at ${spentPercentage}% of your income.`,
      isCritical: spentPercentage >= CRITICAL_THRESHOLD_PERCENTAGE,
    });
  }

  return warningAlerts;
}

export function calculateFinancialSummary(applicationData) {
  const monthlyIncome = Number(applicationData.monthlyIncome || 0);
  const sortedCategories = getCategoriesByPriority(applicationData.categories);
  const transactions = applicationData.transactions || [];

  let netSpent = 0;
  const netSpentByCategory = new Map();

  for (const transaction of transactions) {
    const numericValue = Number(transaction.value || 0);
    netSpent += numericValue;
    const previousTotal = netSpentByCategory.get(transaction.category) || 0;
    netSpentByCategory.set(transaction.category, previousTotal + numericValue);
  }

  const totalExpenses = Math.max(0, netSpent);
  const availableBalance = monthlyIncome - netSpent;
  const spentPercentage = monthlyIncome > 0 ? Math.round((totalExpenses / monthlyIncome) * 100) : 0;
  const balanceStatus = determineBalanceStatus(
    monthlyIncome,
    totalExpenses,
    availableBalance,
    spentPercentage
  );

  const categorySummaries = sortedCategories.map((category) => {
    const categoryNetSpent = netSpentByCategory.get(category.key) || 0;
    const spentAmount = Math.max(0, categoryNetSpent);
    const monthlyLimit = Number(category.limit || 0);
    const remainingAmount = monthlyLimit - categoryNetSpent;
    const usedPercentage = monthlyLimit > 0 ? Math.round((spentAmount / monthlyLimit) * 100) : 0;
    const progressBarWidth =
      monthlyLimit > 0 ? Math.min(100, Math.max(0, (spentAmount / monthlyLimit) * 100)) : 0;

    return {
      ...category,
      spentAmount,
      remainingAmount,
      usedPercentage,
      progressBarWidth,
    };
  });

  const warningAlerts = buildWarningAlerts(categorySummaries, spentPercentage, monthlyIncome);

  return {
    monthlyIncome,
    totalExpenses,
    availableBalance,
    spentPercentage,
    balanceStatus,
    categorySummaries,
    warningAlerts,
  };
}
