// Runs the project's XGBoost model in the browser. The features and trees are
// the same as in the Python code, and parity.json holds Python scores to check against.
(function (root) {
  // Same steps as engineer_features() and encode_categories() in src/features.py
  function features(c) {
    const f = {
      CreditScore: c.CreditScore, Age: c.Age, Tenure: c.Tenure, Balance: c.Balance,
      NumOfProducts: c.NumOfProducts, HasCrCard: c.HasCrCard,
      IsActiveMember: c.IsActiveMember, EstimatedSalary: c.EstimatedSalary,
      BalanceSalaryRatio: c.Balance / (c.EstimatedSalary + 1),
      TenureAgeRatio: c.Tenure / (c.Age + 1e-5),
      CreditScoreAgeRatio: c.CreditScore / (c.Age + 1e-5),
      HasZeroBalance: +(c.Balance === 0),
      GermanyFemale: +(c.Geography === 'Germany' && c.Gender === 'Female'),
      HighRiskAge: +(c.Age >= 40 && c.Age <= 65),
      HighRiskProducts: +(c.NumOfProducts >= 3),
      Geography_Germany: +(c.Geography === 'Germany'),
      Geography_Spain: +(c.Geography === 'Spain'),
      Gender_Male: +(c.Gender === 'Male'),
    };
    return f;
  }

  function churnProbability(model, customer) {
    const f = features(customer);
    // XGBoost compares 32-bit numbers, so round the same way
    const x = model.features.map(name => Math.fround(f[name]));
    let total = Math.log(model.base / (1 - model.base));
    for (const t of model.trees) {
      let node = 0;
      while (t.l[node] !== -1) {
        node = x[t.f[node]] < Math.fround(t.v[node]) ? t.l[node] : t.r[node];
      }
      total += t.v[node];
    }
    return 1 / (1 + Math.exp(-total));
  }

  root.churnProbability = churnProbability;
  if (typeof module !== 'undefined') module.exports = { churnProbability };
})(typeof window !== 'undefined' ? window : globalThis);
