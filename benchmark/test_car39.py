"""Cross-check the fictional puzzle with direct counts and all permutations."""

from collections import Counter
from itertools import permutations
from math import comb
import unittest

from car39 import RIDERS, MARKET, SUMMIT, enumerate_seats, score


class Tickets(unittest.TestCase):
    def test_witnesses(self):
        self.assertEqual(score({6, 8, 9}), (6, 8))
        self.assertEqual(score({4, 5, 7}), (12, 10))
        self.assertEqual(score({4, 5, 6}), (10, 12))
        self.assertEqual(SUMMIT ^ MARKET, {6, 7})

    def test_all_assignments_by_person(self):
        rows = enumerate_seats()
        self.assertEqual(len(rows), comb(6, 3))
        for group, result in rows.items():
            forecast = [seat in group for seat in range(4, 10)]
            self.assertEqual(sum(forecast), 3)
            self.assertEqual(result.evening_hits, 6 + sum(
                x == y for x, y in zip(forecast, (1, 1, 0, 1, 0, 0))))
            self.assertEqual(result.right_mornings, 6 + sum(
                x == y for x, y in zip(forecast, (1, 1, 1, 0, 0, 0))))
        counts = Counter(rows.values())
        self.assertEqual(counts, {
            (6, 8): 1, (8, 6): 1, (8, 8): 4, (8, 10): 4,
            (10, 8): 4, (10, 10): 4, (10, 12): 1, (12, 10): 1,
        })

    def test_permutations_and_margins(self):
        counts = Counter(frozenset(p[:3]) for p in permutations(RIDERS))
        self.assertEqual(set(counts.values()), {36})
        rows = enumerate_seats()
        self.assertEqual(set(rows), set(counts))
        for i in (0, 1):
            self.assertEqual(Counter(r[i] for r in rows.values()),
                             {6 + 2 * k: comb(3, k) ** 2 for k in range(4)})

    def test_invalid(self):
        for bad in (set(), {4, 5}, {3, 4, 5}, {6, 7, 10}, {4.0, 5, 6}, [4, 5, 6]):
            with self.subTest(value=bad), self.assertRaises(ValueError):
                score(bad)


if __name__ == "__main__":
    unittest.main()
