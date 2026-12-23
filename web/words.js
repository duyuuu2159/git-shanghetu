// What the page says, in two languages.
export const words = {
  zh: {
    lead: '输入 GitHub 用户名，你的每个仓库都会在汴河边开一家店。', ph: 'GitHub 用户名', open: '开卷', again: '换人', zoom: '放大', save: '存图', home: '放进主页',
    night: '入夜', day: '天亮', tourOn: '游览', tourOff: '停下', lang: 'EN', samples: '先逛逛：', close: '关闭', loading: '正在研墨……', painting: '正在落笔……',
    'bad-name': '这不像一个 GitHub 用户名，只能有字母、数字和短横线。', 'not-found': '汴京查无此人，核对一下用户名？', empty: '这位还没有公开仓库，店都没开张。',
    limit: '这个网络一小时内问 GitHub 的次数用完了，{t}再来。先逛逛示例吧。', offline: '连不上 GitHub，检查一下网络再试。', later: '过一会儿', at: '{h} 之后',
    stars: '星', forks: '分号', since: '开张', closed: '已归档，歇业中', visit: '去仓库看看', noabout: '',
    saveTitle: '存图', saveNote: '海报适合发朋友圈和小红书，整卷适合当横幅。', poster: '竖版海报', scroll: '整卷长图', here: '眼前这一段', svg: '动图 SVG', saved: '存好了。', saveFail: '没存成，换个浏览器再试。', busy: '正在装裱……',
    homeTitle: '放进你的 GitHub 主页', homeA: '最快：下载动图，自己放', homeA1: '下载下面两个文件，传进你的主页仓库 {u}/{u}，再把这几行贴进 README.md。', dlDay: '下载白天', dlNight: '下载夜晚',
    homeB: '自动更新：让它每天重画', homeB1: '在主页仓库新建 .github/workflows/shanghetu.yml，贴入：', homeB2: '运行一次之后，把这几行贴进 README.md：', copy: '复制', copied: '已复制', copyFail: '没复制上，长按选中吧。',
    eggs: '彩蛋 {a}/{b}', preview: '预览版连不上 GitHub，这些店是按名字编的。', invented: '这是虚构的示例。',
  },
  en: {
    lead: 'Type a GitHub username. Every repo opens a shop on the river.', ph: 'GitHub username', open: 'Unroll', again: 'New', zoom: 'Zoom', save: 'Save', home: 'Add to README',
    night: 'Night', day: 'Day', tourOn: 'Tour', tourOff: 'Stop', lang: '中', samples: 'Look around first: ', close: 'Close', loading: 'Grinding the ink…', painting: 'Painting…',
    'bad-name': 'That does not look like a GitHub username: letters, digits and single hyphens only.', 'not-found': 'Nobody by that name in the capital. Check the spelling?', empty: 'No public repos yet, so no shops to paint.',
    limit: 'This network has used up its hourly questions to GitHub. Come back {t}; the samples still work.', offline: 'Could not reach GitHub. Check your connection and try again.', later: 'in a while', at: 'after {h}',
    stars: 'stars', forks: 'forks', since: 'open since', closed: 'Archived: closed for good', visit: 'Visit the repo', noabout: '',
    saveTitle: 'Save', saveNote: 'The poster suits a phone screen, the whole scroll suits a banner.', poster: 'Poster', scroll: 'Whole scroll', here: 'This view', svg: 'Animated SVG', saved: 'Saved.', saveFail: 'That did not save. Try another browser.', busy: 'Mounting the scroll…',
    homeTitle: 'Put it on your GitHub profile', homeA: 'Quickest: download and drop it in', homeA1: 'Download both files, add them to your profile repo {u}/{u}, and paste this into README.md.', dlDay: 'Download day', dlNight: 'Download night',
    homeB: 'Self-updating: repaint it every day', homeB1: 'In the profile repo, create .github/workflows/shanghetu.yml with:', homeB2: 'After the first run, paste this into README.md:', copy: 'Copy', copied: 'Copied', copyFail: 'Could not copy. Select it by hand.',
    eggs: 'Found {a}/{b}', preview: 'This preview cannot reach GitHub, so these shops are invented from the name.', invented: 'An invented sample.',
  },
};

// Things to find in the painting.
export const eggs = {
  conflict: { zh: ['合并冲突', '桥顶上，骑马的和坐轿的迎面碰上，谁也不让。原画里这一幕真的有。'], en: ['Merge conflict', 'A rider and a sedan chair meet at the top of the bridge and neither gives way. This scene really is in the old painting.'] },
  friday: { zh: ['周五下午上线', '船到桥头，桅杆还没放完。原画里全城的人都在看这条船。'], en: ['Friday deploy', 'The ship is at the bridge and the mast is still coming down. In the old painting the whole town is watching.'] },
  404: { zh: ['寻人启事', '404，此人未找到。'], en: ['Missing person', '404. Not found.'] },
  duck: { zh: ['小黄鸭调试法', '渔夫每天对着这只鸭子讲一遍代码。'], en: ['Rubber duck debugging', 'The fisherman explains his code to the bird every day.'] },
  force: { zh: ['强推', 'git push --force，推就完了。'], en: ['Force push', 'git push --force'] },
  cron: { zh: ['定时任务', '这队送炭的驴每天同一个时辰进城，从来没人敢停它。'], en: ['Cron job', 'These charcoal donkeys enter town at the same hour every day. Nobody dares to stop them.'] },
};
