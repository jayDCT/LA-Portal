/**
 * Final Report Calculator
 * Calculates area and amount distributions for land parcels
 */

/**
 * Calculate Final Report with area and amount calculations
 * @param {object} input - { A, unit, A_amount, B, D, E, F, G, H, K, L, M, P, Q, R, S }
 * @returns {object} { rate, areas, amounts }
 */
function calculateFinalReport(input) {
  const num = (v) => (Number.isFinite(+v) ? +v : 0);

  let {
    A, unit, A_amount,
    B,
    D, E, F, G, H,
    K, L, M,
    P, Q, R, S
  } = input;

  // Debug logging
  console.log('Final Report Calculator Input:', { A, unit, A_amount, B, D, E, F, G, H, K, L, M, P, Q, R, S });

  // 1. Normalize A
  A = num(A);
  const normalizedUnit = unit ? unit.toLowerCase().trim() : '';
  console.log('Normalized unit:', normalizedUnit);
  
  if (normalizedUnit === "sqft") {
    A = A * 43600;
    console.log('Converted A for sqft:', A);
  } else if (normalizedUnit === "cents") {
    A = A * 100;
    console.log('Converted A for cents:', A);
  } else {
    console.error('Invalid area unit:', unit, 'Normalized:', normalizedUnit);
    throw new Error(`Invalid area unit: ${unit}`);
  }

  A_amount = num(A_amount);

  // 2. Rate per unit area
  const rate = A > 0 ? A_amount / A : 0;

  // 3. Amounts for PROVIDED areas
  const B_amt = num(B) * rate;
  const D_amt = num(D) * rate;
  const E_amt = num(E) * rate;
  const F_amt = num(F) * rate;
  const G_amt = num(G) * rate;
  const H_amt = num(H) * rate;
  const K_amt = num(K) * rate;
  const L_amt = num(L) * rate;
  const M_amt = num(M) * rate;
  const P_amt = num(P) * rate;
  const Q_amt = num(Q) * rate;
  const R_amt = num(R) * rate;
  const S_amt = num(S) * rate;

  // 4. Area calculations
  const C = A - num(B);
  const I = num(D) + num(E) + num(F) + num(G) + num(H);
  const J = C - I;
  const N = num(K) + num(L) + num(M);
  const O = J - N;
  const T = num(P) + num(Q) + num(R) + num(S);
  const U = O - T;

  // 5. Amount calculations (UPDATED I_amt)
  const C_amt = A_amount - B_amt;
  const I_amt = D_amt + E_amt + F_amt;
  const J_amt = C_amt - I_amt;
  const N_amt = K_amt + L_amt + M_amt;
  const O_amt = J_amt - N_amt;
  const T_amt = P_amt + Q_amt + R_amt + S_amt;
  const U_amt = C_amt; // Fixed: U_amount should equal C_amount

  // 6. Efficiency calculations
  const C_efficiency = A > 0 ? (C / A) * 100 : 0;
  const I_efficiency = A > 0 ? (I / A) * 100 : 0;
  const J_efficiency = A > 0 ? (J / A) * 100 : 0;
  const N_efficiency = A > 0 ? (N / A) * 100 : 0;
  const O_efficiency = A > 0 ? (O / A) * 100 : 0;
  const T_efficiency = A > 0 ? (T / A) * 100 : 0;
  const U_efficiency = A > 0 ? (U / A) * 100 : 0;

  return {
    rate: Number(rate.toFixed(6)),
    areas: { A, B: num(B), C, I, J, N, O, T, U },
    amounts: {
      A: A_amount,
      B: Number(B_amt.toFixed(2)),
      C: Number(C_amt.toFixed(2)),
      I: Number(I_amt.toFixed(2)),
      J: Number(J_amt.toFixed(2)),
      N: Number(N_amt.toFixed(2)),
      O: Number(O_amt.toFixed(2)),
      T: Number(T_amt.toFixed(2)),
      U: Number(U_amt.toFixed(2))
    },
    efficiency: {
      C: Number(C_efficiency.toFixed(2)),
      I: Number(I_efficiency.toFixed(2)),
      J: Number(J_efficiency.toFixed(2)),
      N: Number(N_efficiency.toFixed(2)),
      O: Number(O_efficiency.toFixed(2)),
      T: Number(T_efficiency.toFixed(2)),
      U: Number(U_efficiency.toFixed(2))
    }
  };
}

module.exports = {
  calculateFinalReport
};
