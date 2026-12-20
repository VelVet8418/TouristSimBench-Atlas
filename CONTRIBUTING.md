# 跟我们走一段 · Join the walk

刚上车？先从[同游函馆](https://velvet8418.github.io/TouristSimBench-Atlas/)开始。想动手？从仓库根目录运行下面的命令。一次只改一个条件，留一份能检验自己判断的结果。

New here? [Walk through Hakodate](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en). If you prefer to start with an experiment, run the commands below from the root of the repository. Change one condition and keep a result that could prove you wrong.

## 哪里适合开口 · Where to start

| 你想做什么 / You want to… | 去哪里 / Start here |
| --- | --- |
| 留一句能找到细节的暗号 · Leave a clue | [旅人留言簿 / Guestbook](https://github.com/VelVet8418/TouristSimBench-Atlas/discussions/1) |
| 质疑一项指标 · Challenge a metric | [同样猜中八人 / Eight hits](https://github.com/VelVet8418/TouristSimBench-Atlas/discussions/2) |
| 问复算方法 · Ask how to reproduce a result | [Q&A](https://github.com/VelVet8418/TouristSimBench-Atlas/discussions/categories/q-a) |
| 分享自己的合成小例子 · Share a synthetic example | [Show and tell](https://github.com/VelVet8418/TouristSimBench-Atlas/discussions/categories/show-and-tell) |
| 报告错误、操作障碍或署名问题 · Report a bug, an access barrier or a credit issue | [Issues](https://github.com/VelVet8418/TouristSimBench-Atlas/issues/new/choose) |

讨论区和工单对所有人公开。可以用中文或英文。评论观点，尊重发言的人。请不要贴真实行程、其他人的个人信息、原始答卷、私密资料、账号配置或未获授权的作品。发现暴露的个人信息时，使用 GitHub 的举报功能，不要在公开回复里复述。讨论留言不作研究样本。

Discussions and issues are public. Chinese and English are both welcome. Challenge ideas and treat people with respect. Leave out real itineraries, other people’s personal information, respondent records, private files, account settings and work you lack permission to share. If you see personal information exposed, use GitHub’s reporting tools and avoid repeating it. We do not use community replies as research data.

## 可以从这两行开始 · A two-line experiment

```sh
python -B benchmark/demo.py 0.8 0.2
python -B benchmark/demo.py 0.95 0.05
```

在两个输出里找到 `k = 2`。两次都猜中同样的 8 人，两项概率损失却都变了。对照两次的 `flat` 行，能解释为什么吗？详见[虚构练习与计分](benchmark/README.md)。

Find `k = 2` in each output. Both rules make the same eight correct calls, yet both probability scores change. Compare them with the `flat` rows. What explains the reversal? See the [synthetic exercise and scoring notes](benchmark/README.md).

如果想把这个问题带到另一个目的地，请先给出可公开核实的来源、适用许可、预测时点、要猜的选择和一个足够强的简单对照。写一句什么结果会让你改主意。负结果和不确定的结果都欢迎。只用合成数字说明步骤，即使是公开数据，也请只贴出处链接。

To propose another destination, link to a verifiable source and its terms. Specify when the prediction is made, what is being predicted and a strong simple baseline. Say what result would change your mind. Null results and inconclusive findings are welcome. Illustrate the procedure with synthetic numbers. For public datasets, link to the source instead of attaching records.

## 修改和核对 · Checking a change

Python 3.10+ · standard library / 只用标准库

```sh
python -B tests/check_site.py
python -B -m unittest discover -s benchmark -v
```

- 保留正反两个例子。写下预期、实际结果和最短复现步骤。修改统计数字时，列出分母、单位和出处。区分虚构互动、公开调查汇总和新假设。
- Include a case that works and one that could fail. Give the expected result, what happened and a short way to reproduce it. For numerical changes, give denominators, units and sources. Keep fiction, reported survey aggregates and new hypotheses separate.
- 修改网页后，请在宽屏和窄屏打开 `index.html`。切换语言，用键盘走一遍，在系统减少动态效果时再试一次。新功能应能在本地完成，不应发送访客输入。
- For site changes, open `index.html` on a large and a narrow screen. Switch languages, try a keyboard and check reduced motion. New interactions should work locally and keep visitor input on the page.

仅提交有权提供的内容。原创程序代码采用 [MIT](LICENSE)。文字、插画、照片、字体及其他素材适用各自的[权利说明](RIGHTS.md)。提议新素材时，请先给出处、权利状态和允许的改动。不要假设文字或图片随代码一起授权。

Contribute only material you have the right to share. Original program code is covered by [MIT](LICENSE). Prose, artwork, photographs, fonts and other materials follow their respective [terms](RIGHTS.md). When proposing a new asset, identify the source, rights and permitted changes. A code licence does not automatically cover writing or images.
