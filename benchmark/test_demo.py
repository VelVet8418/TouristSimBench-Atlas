"""Independent count, score and boundary checks."""

import unittest
from math import comb, inf, log, nan

from demo import evaluate, summarize, vote


class TestDemo(unittest.TestCase):
    def check_score(self, actual, correct, brier, log_loss):
        self.assertEqual(actual.correct, correct)
        self.assertAlmostEqual(actual.brier, brier, places=13)
        self.assertAlmostEqual(actual.log_loss, log_loss, places=13)

    def test_seven_pairings(self):
        rows = evaluate(0.8, 0.2)
        self.assertEqual([r.k for r in rows], list(range(7)))
        self.assertEqual(sum(r.ways for r in rows), comb(12, 6))
        for k, ways, score in rows:
            self.assertEqual(ways, comb(6, k) ** 2)
            self.check_score(score, 12 - 2*k, 0.04 + 0.1*k,
                             log(1.25) + k/6 * log(4))
        mean, low, high = summarize(rows)
        self.check_score(mean, 6, 0.34, log(2.5))
        self.check_score(low, 0, 0.04, log(1.25))
        self.check_score(high, 12, 0.64, log(5))
        # Asymmetry exposes an accidental unweighted average over k.
        partial = summarize(rows[:2])[0]
        self.assertAlmostEqual(partial.correct, (12 + 36*10)/37)

    def test_ties_and_custom_probabilities(self):
        for row in evaluate(0.5, 0.5):
            self.check_score(row.score, 6, 0.25, log(2))
        self.assertEqual((vote(0.4), vote(0.5), vote(0.6)), (0, 0.5, 1))
        rows = evaluate(0.5, 0.9)
        for k, _, score in rows:
            self.check_score(score, 3 + k, (6*0.25 + k*0.01 + (6-k)*0.81)/12,
                             (6*log(2) - k*log(0.9) - (6-k)*log(0.1))/12)
        self.check_score(summarize(rows)[0], 6, 0.33, -log(0.25*0.09)/4)

    def test_certain_predictions(self):
        rows = evaluate(0, 1)
        self.check_score(rows[6].score, 12, 0, 0)
        for k, _, score in rows[:6]:
            self.check_score(score, 2*k, 1-k/6, inf)
        self.check_score(summarize(rows)[0], 6, 0.5, inf)
        for row in evaluate(1, 1):
            self.check_score(row.score, 6, 0.5, inf)

    def test_invalid_probabilities(self):
        for bad in (-0.001, 1.001, nan, -inf, inf, True, "0.1", None):
            with self.assertRaises(ValueError):
                evaluate(bad, 0.5)
            with self.assertRaises(ValueError):
                evaluate(0.5, bad)


if __name__ == "__main__":
    unittest.main()
