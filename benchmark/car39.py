"""All morning-stop assignments in The Last Tram, a fictional teaching example."""

from collections import Counter
from itertools import combinations
from typing import NamedTuple

RIDERS = frozenset(range(4, 10))
SUMMIT = frozenset({4, 5, 7})
MARKET = frozenset({4, 5, 6})
FIXED = 6  # Three market/summit and three slope/harbour riders outside the puzzle.


class Result(NamedTuple):
    evening_hits: int
    right_mornings: int


def score(assigned: frozenset[int]) -> Result:
    """Give market tickets to these three seats, slope tickets to the rest.

    The fixed rule predicts summit for market and harbour for slope.
    Tickets bearing the same stop are interchangeable.
    """
    if not isinstance(assigned, (frozenset, set)) or len(assigned) != 3 or not assigned <= RIDERS:
        raise ValueError("Choose three distinct rider numbers from 04 to 09.")
    if any(type(i) is not int for i in assigned):
        raise ValueError("Rider numbers must be integers.")
    total = FIXED + len(RIDERS)
    return Result(total - len(assigned ^ SUMMIT), total - len(assigned ^ MARKET))


def enumerate_seats() -> dict[frozenset[int], Result]:
    """Hold evening destinations constant and vary only morning tickets."""
    choices = (frozenset(group) for group in combinations(sorted(RIDERS), 3))
    return {group: score(group) for group in choices}


def main() -> None:
    counts = Counter(enumerate_seats().values())
    levels = range(6, 13, 2)
    print("Evening hits | Correct morning stops")
    print("             |    6    8   10   12")
    for hits in levels:
        row = "".join(f"{counts[hits, right]:5d}" for right in levels)
        print(f"{hits:12d} |{row}")
    print("Assignments:", sum(counts.values()))


if __name__ == "__main__":
    main()
