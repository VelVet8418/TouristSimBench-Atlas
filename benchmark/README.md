# TouristSimBench · Same totals, different matches / 总量相同，配对不同

Both evening destinations receive exactly half the visitors. How many individual destinations can a rule still get wrong? **All 12.** This fictional exercise uses only Python 3.10+ and its standard library. It needs no files of observations, network access or language model.

傍晚两个目的地各占一半。预测比例完全吻合时，逐人预测还能错几位？**12 位都可能错。** 本例完全虚构，仅需 Python 3.10+ 标准库，无需观测文件、联网或语言模型。

## Run in this folder / 在本目录运行

```sh
python -B demo.py
python -B demo.py 0.5 0.9
python -B -m unittest -v test_demo
```

The first command runs the fixed rule. The second supplies two probabilities in order, `P(summit | market)` and `P(summit | slope)`. The third checks counts, scores and boundaries. To use the same scorer locally, call `demo.evaluate(0.5, 0.9)` after `import demo`. It returns seven rows of `(k, ways, score)`.

第一条命令运行固定规则。第二条依次传入朝市组、坡道组傍晚去山顶的概率。第三条核对组合数、得分和边界。也可在本地 `import demo` 后调用 `demo.evaluate(0.5, 0.9)`，返回七行 `(k, ways, score)`。

Supply both probabilities or omit both for the defaults `0.8 0.2`. Inputs must be finite numbers in [0, 1]. A zero probability for an outcome that occurs gives infinite log loss (`inf`). No clipping is applied.

两个概率须同时传入，均省略时采用默认值 `0.8 0.2`。只接受 [0, 1] 内的有限数值。若发生的结果被赋予零概率，对数损失为无穷大（`inf`），程序不截断概率。

## Default output / 默认输出

```text
P(summit | market)=0.8  P(summit | slope)=0.2
Summit shares: observed=0.500000  mean_p=0.500000  vote=0.500000
       k  ways  correct     brier  log_loss
       0     1     12.0  0.040000  0.223144
       1    36     10.0  0.140000  0.454193
       2   225      8.0  0.240000  0.685242
       3   400      6.0  0.340000  0.916291
       4   225      4.0  0.440000  1.147340
       5    36      2.0  0.540000  1.378389
       6     1      0.0  0.640000  1.609438
    mean   924      6.0  0.340000  0.916291
     min     -      0.0  0.040000  0.223144
     max     -     12.0  0.640000  1.609438
    flat   all      6.0  0.250000  0.693147
```

## How to check the result / 如何复核

At `k = 0`, all six morning market visitors go to the summit and all six slope visitors go to the harbor. Swap the evenings of `k` distinct pairs, one visitor from each morning group per pair. Both time slots keep their 6–6 totals. Choosing the visitors gives `C(6,k)²` distinct evening assignments. Each of the `C(12,6) = 924` assignments has equal weight in `mean`. This weighting is a teaching assumption. The `min` and `max` rows give separate bounds for each column.

在 `k = 0` 时，上午去朝市的 6 人傍晚全去山顶，去坡道的 6 人全去港边。从两组各选 `k` 人，一一互换傍晚去向，每人最多参与一次。两个时段都保持各 6 人。不同的傍晚分配有 `C(6,k)²` 种。教学示例假定全部 `C(12,6) = 924` 种分配等可能，按此计算 `mean`。`min` 和 `max` 逐列取界。

- `mean_p` averages forecast probabilities. `vote` counts the predicted summit share after thresholding at 0.5. A tie gives each destination half a vote and earns half a correct answer. `flat` forecasts 0.5 for everyone.
- `mean_p` 为山顶预测概率均值。`vote` 为按 0.5 阈值选择目的地后山顶的占比。并列时两地各计半票，命中数加 0.5。`flat` 对所有人都报 0.5。
- For summit `y = 1` and harbor `y = 0`, average the binary Brier loss `(p − y)²` and the negative natural log of the probability assigned to the outcome over 12 visitors. Lower is better for both.
- 山顶记为 `y = 1`，港边记为 `y = 0`。逐人计算二元 Brier 损失 `(p − y)²` 和实际去向概率的负自然对数，再对 12 人分别取均值。两项越低越好。

Default rule only / 仅适用于默认规则

```text
correct  = 12 − 2k
brier    = 0.04 + 0.10k
log_loss = −ln(0.8) + (k/6) ln(4)
```
