# TouristSimBench · 硅基游客

[![硅基游客 · 函馆山上，两位旅客眺望灯火](assets/share/hakodate.jpg)](https://velvet8418.github.io/TouristSimBench-Atlas/)

**[开始函馆之旅](https://velvet8418.github.io/TouristSimBench-Atlas/)　·　[Walk through Hakodate in English](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en)　·　[方法与数表 / Methods](docs/methods.md)**

两个地方各来了六个人。模型把人数猜得一个不差，有没有可能，十二个人的去向它全猜错了？

在函馆选好早晚两站，把插画拨开看看实景。模拟旅伴「微光」会把傍晚的猜想写在车票背面。拆开车票后，可以回放自己的五幕旅行日记。四条路线各有自己的结尾。点「题字与保存」，把想记住的一句话写上明信片。再去[交换十二位旅客的去向](https://velvet8418.github.io/TouristSimBench-Atlas/#matches)，看看哪些数字改变，哪些始终不变。

**TouristSimBench** 是一个独立的计算社会科学研究项目。我们用旅行选择考察大语言模型能在什么条件下模拟人类行为。此处公开互动官网、合成教学基准、精选研究汇总与可核对的出处。前两章都是虚构互动，研究手记另用公开调查。未将读者的操作计入研究。

- [一组答案属于谁？](https://velvet8418.github.io/TouristSimBench-Atlas/#people)　函馆的六轮回答中，每轮的最佳、最差组合人数固定，跨轮连接却可能截然不同。
- [额外的知识有用吗？](https://velvet8418.github.io/TouristSimBench-Atlas/#facts)　事实卡相对地名的改善，在换成等长无关文字对照时变得不确定。
- [一次改善会持续吗？](https://velvet8418.github.io/TouristSimBench-Atlas/#time)　西班牙旅行调查里，两个历史时间段的预测差方向相反。

## A companion made of light

Six people at the summit, six by the harbour. Can a forecast get both counts right and every person wrong?

Walk with Glimmer, slide from drawings into photographs and open a ticket with a prediction made after your first stop. Each of the four routes has its own ending. Replay the five scenes, then choose **Write & save** to add a line to your postcard. Then try [swapping twelve fictional evening destinations](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en#matches). A fixed rule makes the guesses. The website runs without an AI service.

TouristSimBench studies how well language models simulate people, using travel as the setting. This public edition includes an interactive story, a synthetic benchmark and selected exploratory findings from public surveys. The field notes cover [linkage across rounds](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en#people), [destination facts](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en#facts) and [a reversal across years](https://velvet8418.github.io/TouristSimBench-Atlas/?lang=en#time). Survey analyses and the fictional story are separate.

## Local use · 离线运行

Download the repository as a ZIP, extract it and open `index.html` in a modern browser. Keep the assets beside it. JavaScript runs the activities. No build, API key, installation or account is required. Sound starts only on demand. Enable reduced motion in your system to step through the replay manually. Use the arrow keys on sliders, tabs and the replay. Escape closes a viewer.

下载并解压仓库，保留目录结构，用现代浏览器打开 `index.html`。互动需要 JavaScript。无需构建、密钥、安装或登录。声景默认关闭。系统启用减少动态效果时，短片默认手动翻页。滑块、手记标签和回放支持方向键，放大查看与短片支持 Esc 关闭。

```sh
python -B benchmark/demo.py
python -B -m unittest discover -s benchmark -v
python -B tests/check_site.py
```

The [Python 3.10+ exercise](benchmark/README.md) enumerates all 924 assignments, checks the seven swap counts and accepts alternative probabilities. It uses only the standard library. The survey results are reported aggregates. Full survey reruns and a model leaderboard are outside this edition.

[Python 3.10+ 示例](benchmark/README.md)可用标准库逐一枚举 924 种分配，核对七档交换数，也能自设概率。研究章节只提供精选汇总和方法。真实调查的完整复算与模型榜单均不在本版范围内。

## Privacy and use · 隐私与使用

Choices, sound and postcard generation stay in the page. Your optional line is drawn on the saved postcard. Changing routes or starting over clears it. We include no analytics, tracking pixels or accounts. The hosted version is served by GitHub Pages under [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Opening external references visits their respective sites.

选择、声景与明信片生成都留在页面内。选填的题字会印在你保存的图片里，换路线或重新出发即清空。项目未接入统计脚本、追踪像素或账号系统。托管版由 GitHub Pages 提供，静态请求适用 GitHub 的隐私政策。外部资料链接会前往相应网站。

**Only original code is MIT-licensed.** Original illustrations and prose are reserved. See [RIGHTS.md](RIGHTS.md) for photography, font, source data and other terms. **仅原创代码采用 [MIT](LICENSE)**。原创插画和文字另保留权利。摄影、字体、研究来源和完整署名见[权利说明](RIGHTS.md)。
