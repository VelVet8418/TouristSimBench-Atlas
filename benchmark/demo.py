"""Exhaustive two-stop example. Run with Python 3.10+."""

import argparse
from itertools import combinations
from math import fsum, inf, log, log1p
from typing import NamedTuple


class Score(NamedTuple):
    correct: float  # Count out of 12, with half credit for a tie.
    brier: float
    log_loss: float


class Row(NamedTuple):
    k: int
    ways: int
    score: Score


def vote(p: float) -> float:
    """Summit share of one hard decision."""
    return 0.5 if p == 0.5 else float(p > 0.5)


def loss(p: float, summit: bool) -> float:
    """Negative natural log of the probability assigned to the outcome."""
    if summit:
        return -log(p) if p > 0 else inf
    return -log1p(-p) if p < 1 else inf


def evaluate(market: float, slope: float) -> list[Row]:
    """Enumerate all balanced evenings for two conditional summit probabilities."""
    for p in (market, slope):
        if type(p) not in (float, int) or not 0 <= p <= 1:
            raise ValueError("Both probabilities must be finite numbers in [0, 1].")

    # The first six positions represent market, the remaining six slope.
    forecast = [market] * 6 + [slope] * 6
    buckets = [[] for _ in range(7)]
    for summit in combinations(range(12), 6):
        k = sum(i >= 6 for i in summit)
        pairs = [(p, i in summit) for i, p in enumerate(forecast)]
        buckets[k].append(Score(
            fsum(vote(p) if y else 1 - vote(p) for p, y in pairs),
            fsum((p - y) ** 2 for p, y in pairs) / 12,
            fsum(loss(p, y) for p, y in pairs) / 12,
        ))

    # Grouping is lossless because forecasts are constant within each morning.
    rows = []
    for k, scores in enumerate(buckets):
        if len(set(scores)) != 1:
            raise ArithmeticError("Scores differ within one swap count.")
        rows.append(Row(k, len(scores), scores[0]))
    return rows


def summarize(rows: list[Row]) -> tuple[Score, Score, Score]:
    """Uniform assignment mean and coordinate-wise minimum and maximum."""
    total = sum(row.ways for row in rows)
    mean = Score(*(fsum(row.ways * row.score[j] for row in rows) / total
                   for j in range(3)))
    columns = list(zip(*(row.score for row in rows)))
    return mean, Score(*map(min, columns)), Score(*map(max, columns))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("probabilities", nargs="*", type=float, metavar="P",
                        help="P(summit | market) P(summit | slope), default 0.8 0.2")
    args = parser.parse_args()
    if len(args.probabilities) not in (0, 2):
        parser.error("Supply both probabilities or neither.")
    market, slope = args.probabilities or (0.8, 0.2)
    try:
        rows = evaluate(market, slope)
    except ValueError as error:
        parser.error(str(error))

    print(f"P(summit | market)={market}  P(summit | slope)={slope}")
    print(f"Summit shares: observed=0.500000  mean_p={(market + slope)/2:.6f}"
          f"  vote={(vote(market) + vote(slope))/2:.6f}")
    print("       k  ways  correct     brier  log_loss")

    def show(label, ways, score):
        print(f"{label:>8} {ways:>5} {score.correct:8.1f}"
              f" {score.brier:9.6f} {score.log_loss:9.6f}")

    for row in rows:
        show(*row)
    mean, low, high = summarize(rows)
    show("mean", sum(row.ways for row in rows), mean)
    show("min", "-", low)
    show("max", "-", high)
    show("flat", "all", evaluate(0.5, 0.5)[0].score)


if __name__ == "__main__":
    main()
