# What can a simulated traveller tell us? · 如何检验硅基游客

[English](#english)　·　[中文](#中文)　·　[Interactive site](https://velvet8418.github.io/TouristSimBench-Atlas/)

## English

Three questions can yield different answers. Does a forecast reproduce each question’s distribution? Do those answers belong together for a given person? Would the forecast improve a decision over a statistical baseline? The site illustrates the separation and reports selected exploratory analyses. These are project analyses, without peer review or an external preregistration. No leaderboard or evidence of equivalence to human respondents is claimed.

### A two-stop illustration

The morning and evening choices in the story are invented. Glimmer commits to a simple rule after the morning choice. It assigns a summit probability of 0.8 after the market, 0.2 after the slope. In the twelve-person illustration, six visitors take each morning option and six take each evening option. Use [the exhaustive Python exercise](../benchmark/README.md) to reproduce every count, loss and extremum. The distribution over 924 possible assignments is a teaching device. It has no empirical probability interpretation. No reader's choices feed the studies below.

### Hakodate · What is lost when answer links disappear?

A Greater Tokyo panel of Japanese domestic tourists with a Hakodate overnight stay answered eleven best–worst scaling questions. We recoded the last six. In each round five items yield 20 ordered best–worst pairs. The analysis comprises 384 respondents and 2,304 pairs. The fixed-preference question uses the same people as the forecasting study below. It was developed after that original exercise.

For one visitor, direct an edge from the chosen best item to the other four items, and from each other item to the chosen worst. Combine the six rounds. A strict order of the 11 attributes can explain that visitor’s observed answers exactly when the graph has no directed cycle. Each visitor can have their own order. Preferences that vary with context are perfectly possible.

The actual records gave **149/384** compatible respondents. Holding all 20 pair counts in each round fixed while relinking answers across rounds admits every integer count from **0 to 384**. The calculation checks constructive arrangements against these marginal counts and the graph condition. Under independent random reordering within each round, the expected count is **4.623**, calculated from the product of the six within-round pair frequencies and the compatibility indicator, multiplied by 384. These bounds apply to this design and these fixed counts. They describe feasibility, not sampling uncertainty. The website slider renders counts only. The real linkages and constructed record-level examples are not distributed.

### Hakodate · Does adding facts improve the forecast?

The same sample description, destination and six question stems were used throughout. One condition named Hakodate (K0), one supplied a fixed destination fact sheet (K1), and one added unrelated text with the same character count (KC). This is static context, with no retrieval system. Equal character count need not mean equal token count or informational load.

A fresh-context forecast was requested once per condition from GPT-6.3 Astra at high reasoning effort. Respondent answers were withheld from the forecasters. The researchers already knew related results. Platform isolation, exact serving snapshot, training exposure and contemporaneity of the facts cannot be verified independently. Each condition produced a single distribution per question, shared by all visitors. Normalise the 20 positive weights for each question, then average the negative natural log probability of each observed pair over rounds and people. The tables report rounded results. Differences are calculated before rounding.

| Condition | Mean log loss ↓ | Best hit | Pair hit | Top-three overlap |
|---|---:|---:|---:|---:|
| K0 · 地名 | 2.851319 | 30.43% | 15.36% | 2/3 |
| K1 · 事实卡 | 2.825790 | 30.43% | 14.50% | 2/3 |
| KC · 无关文字 | 2.833415 | 30.43% | 15.36% | 2/3 |

| Difference · 损失差 | Estimate | Paired 95% interval | Rounds favouring K1 |
|---|---:|---:|---:|
| K1 − K0 | −0.025528 | [−0.034196, −0.017074] | 4/6 |
| K1 − KC | −0.007625 | [−0.017282, +0.002065] | 2/6 |

Bootstrap 5,000 equal-size samples of whole respondents with replacement, keeping all six answers and both condition losses for each draw. Use the 2.5th and 97.5th percentiles. The intervals condition on fixed generated forecasts and questions. They do not capture new generations, other questions, sampling design bias or a change of destination. One question accounted for 69.9% of the net gain over K0. Evidence for a content-specific gain remains limited. A hit is agreement with the highest-probability outcome of the group forecast. Top-three overlap compares the sets ranked by best share minus worst share, averaged over appearances of each attribute.

### Spain · The result changes across periods

For a trip with information on purpose, nights, accommodation, cultural visits and city tours, estimate the response to the shopping item on the same retrospective survey. A proxy may complete the survey. This is a held-out answer, with no claim about subsequent purchases, spending or individual temporal prediction.

In the June resident travel files we retained 754 trips in 2017, 1,027 in 2019 and 906 in 2022. The selection included domestic overnight travel for sun and beach, cultural or nature tourism, eligible detailed responses and age codes 20 through 85 (the last code includes everyone aged 85 or older). We selected one trip per person within a month under a fixed rule and excluded incomplete activity triples after selection. Eligible records have equal weight. There is no cross-year record linkage or population extrapolation. June 2019 is both a test period and the next historical period.

An earlier model table used 12 trip groups, eight variants in Chinese and eight in Spanish per group, with 192 submissions in total. The prompts concerned June **2024**, using the same requested model and effort as above. We combined joint probabilities of the three activities before conditioning on the other two. No survey records were supplied to the model. We transported this fixed table backwards in time. This is a retrospective analysis.

Within each historical month we used leave-one-out Brier loss to select a statistical scheme (10 individual candidates and 45 two-way mixtures) or an expanded scheme (the same options, the model table alone, and ten model-plus-statistical blends). Each blend fits one convex weight on historical predictions. Refit the selected members on that month and evaluate the subsequent target month. A binary Brier loss is the mean squared difference between probability and a zero-or-one response.

| Expanded minus statistical · 扩展方案减统计方案 | 2017 → 2019 | 2019 → 2022 | Equal-weight mean |
|---|---:|---:|---:|
| Combined · 合并 | −0.006796 | +0.001134 | −0.002831 |
| Chinese · 中文表 | −0.006723 | +0.000265 | −0.003229 |
| Spanish · 西班牙语表 | −0.006769 | +0.000354 | −0.003207 |

The requirement for improvement in both periods was not met. Fixed historical pairs, candidate libraries, the held-out item and shared middle month limit interpretation. Other models, destinations and future cohorts require new tests.

## 中文

### 先分清三个问题

每道题的群体分布准不准？跨题答案组合在一个人身上是否合理？有了先前的调查，再加入模型能否改善判断？它们需要不同证据。以上表格均为项目自己的探索性分析，未经过同行评审或外部预注册。网站前两章仅演示预先设好的虚构规则，详见[可枚举示例](../benchmark/README.md)。两次选择与 924 种等权分配都不进入实证研究。

### 函馆的排序检验

调查对象来自东京大都市圈面板，曾在函馆过夜。384 人每人答 11 轮，取后六轮共 2,304 次最好、最差组合。每轮五项，有 20 种有序对。为每位受访者分别绘图，从最好项向其余四项连边，从另外四项向最差项连边。合并六题的边后，若无有向环，就存在一张属于该受访者的、严格且不并列的 11 属性排序，能解释六轮回答。

这一问题在最初的知识测试后提出。原始回答有 149 人符合。保留每题各有序对的人数，只重连各题归属，逐个检验构造里的题内计数及无环条件，可以得到 0 到 384 的任一整数。把六题各有序对的题内频率相乘，按无环指示量求和，再乘 384，得到逐题独立随机打乱的期望 4.623 人。可行范围只针对这一组边际和题本，不能当作置信区间，也不能把符合严格排序当作真人标准。网页的点阵仅绘制计数。

### 函馆的知识条件

共同题面与抽样范围保持一致。三组分别只给地名、增加固定事实卡、增加与事实卡字符数相等的无关材料。后两者词元数与有效信息量未必相等。每组仅一次群体预测，请求 GPT-6.3 Astra high，以新上下文向预测者隐去作答结果。研究者已知此前的相关结果。平台隔离、模型实际快照、训练接触和材料时效等均无法独立确认。

每题归一化 20 个正权重，全体共用。对实测有序对取预测概率的负自然对数，等人、等题平均，越小越好。先在原精度上计算差值，再显示六位小数。逐人以六题为整体配对重抽 5,000 次，取 2.5% 和 97.5% 分位。区间只刻画给定这些题和预测时，受访者重抽的变动。首选、整对命中分别取群体概率最高的预测与实测比较。按属性出现次数平均最佳份额减最差份额，对照前三项重叠数。

上方两表显示，事实卡相对地名整体损失改善，单题占净差 69.9%。换用无关文字作对照，损失差的区间跨零。三个条件的首选命中相同，事实卡的整对命中反而下降。这里没有测试在线检索，无法得出 RAG 有效或某个个体被准确模拟的判断。

### 西班牙的跨期验证

研究目标是补出回顾式旅行问卷里的一项购物勾选，可能存在代答。选取 2017、2019、2022 年 6 月符合年龄编码 20–85（85 包含 85 岁及以上）、境内过夜、阳光海滩或文化或自然旅游目的及详访条件的记录。月内按规则每人先选一次行程，再剔除相关三项有缺答者。分别保留 754、1,027、906 条，月内每条等权，不跨期联人或推算总体。

模型表来自面向 2024 年 6 月的题面。12 种行程由目的、夜数和住宿组成。每种行程有中文、西班牙语各 8 版，共 192 次提交，请求模型及思考强度同上。先合并三项活动组合的概率，再给定文化参观及城市游览回答，计算购物概率。未提供真实答卷。固定表移用到更早时期，属于回溯分析。

各段只用历史月的留一预测选择统计方案或扩展方案。统计方案有 10 个单项和 45 个两两配对，扩展方案另可选模型表单用，或模型表分别与 10 个单项搭配。配对使用一个由历史月拟合的全局凸组合权重。把入选成员按整月重拟合，在目标月打分。二元 Brier 损失是预测概率与实际零一值的均方差，负差有利。2019 年兼作前段目标和后段历史。第二段反向，未满足两段均改善的要求。不能据此预测购物金额、未来行动或真实经营收益。

## Sources & attribution · 来源与署名

- Masaki Toyama (2026). [Attribute satisfaction among Japanese domestic tourists using best-worst scaling (BWS)](https://doi.org/10.17632/8j26d73svf.2). Mendeley Data, v2. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Attribute translation, recoding of the final six rounds, aggregation, forecasting and analysis by TouristSimBench. No endorsement by the original author is implied. 本项目简译属性，重编后六轮，作二次汇总、预测及分析。
- Fuente INE, [www.ine.es](https://www.ine.es/). Encuesta de Turismo de Residentes, ficheros de viajes de junio de [2017](https://www.ine.es/ftp/microdatos/etr/datos_6_17.zip), [2019](https://www.ine.es/ftp/microdatos/etr/datos_6_19.zip) y [2022](https://www.ine.es/ftp/microdatos/etr/datos_6_22.zip). Últimas modificaciones HTTP 20-12-2017, 04-10-2019 y 28-09-2022. Selección, agrupación, predicción y análisis propios, bajo responsabilidad de los autores. El INE no participa en esta investigación. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) según el [aviso legal](https://www.ine.es/dyngs/AYU/index.htm?cid=125).

The linked archives are hosted by their original publishers. This public edition reproduces the fictional exercise in code. The study summaries can be inspected against the method and cited data, but the full forecasting and respondent-level analysis pipeline is not part of this release. The website does not transmit reader choices.

公开版包含教学示例的完整复算代码。研究手记可对照方法和来源查阅，未发布原答卷、逐人连接、构造记录、模型原答或正式实验的完整流水线。
