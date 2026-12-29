// 話題和照片的對照：對話的句子配不到照片時，從這裡挑一張氣氛相近的。
// 左邊是話題會出現的字，右邊是照片編號（見 scenes.tsx、scenesMore.tsx、sceneList.ts）。
const table = `
露營 爬山 山上|mountain campfire cloudsea meteor maple lake bamboo teafield cablecar treehouse cave canoe frog owl squirrel bag
海 沙灘|sea lighthouse harbor reef canoe whale octopus sunset shoes juice popsicle watermelon swim
夜市|market friedchicken hotdog stinkytofu omelet takoyaki corn sweetpotato juice bubbletea
咖啡|coffee pancake donut cookie pudding tea cocoa notebook pasta
半夜的小店 深夜 宵夜|cvs moon friedchicken teaegg noodles soup alley riceball owl
遊樂園|carousel ferris coaster balloons popsicle hotair corn pumpkin
婚禮 結婚|wedding ring bouquet cheers cake carousel
過年 除夕 春節|lantern fireworks tangyuan mahjong skylantern dumplings hotpot oldstreet
禮物 聖誕|gift xmas knit snow candle chocolate cookie
生日 慶生|cake balloons candle bouquet pudding strawberry fireworks
慶祝 派對|fireworks cheers balloons steak burger friedchicken chocolate
第一次見面 感情 喜歡|bouquet ferris park chocolate umbrella bridge crosswalk candle sunset cocoa
分開 要離開 好久不見|platform busstop sofa park bridge train letter cocoa camera
困住 找東西|key door elevator cave map bag wallet treasure
小組 讀書 考試 學校|exam notebook classroom desk printer todo glasses calendar diploma books pizza
加班 工作 主管 換跑道|desk printer elevator todo alarm calendar cvs coffee bento sofa bag
大掃除 搬家 租屋|vacuum boxes trash dishes laundry sofa shoes puzzle
擺攤 買東西|shop shoes bag strawberry fruit wallet piggy knit
錢|wallet piggy lottery shop calendar teaegg
打扮|makeup mirror haircut shoes glasses bag selfie
減肥 運動 比賽|dumbbell yoga swim badminton baseball bike ball fruit porridge friedchicken
表演 聽歌 追星|stage headphones guitar mask bouquet
網路 手機 電腦 機器人|videocall headphones phone robot desk camera
信|letter bottle notebook busstop
時間|clocks timemachine alarm calendar footprints
案子 八卦|map footprints shadow notebook glasses key alley
怪談 怪事|haunted ghost footprints shadow reflection underbed doll door mask gnome bat pumpkin
末日 外星|ufo alien meteor volcano robot egg cave
另一個世界|castle potion crystal egg door mermaid treasure treehouse gnome aurora timemachine
夢|hotair crystal door cloudsea whale mermaid butterfly aurora
種花 種菜|plant flowers butterfly fruit strawberry corn gnome umbrella
阿公 阿嬤 家裡|tea ricefield chicken mahjong oldstreet porridge zongzi sweetpotato omelet temple
兄弟姊妹 小孩|playground baby kidart dishes puzzle elephant giraffe penguin panda duck
天氣|umbrella rain rainbow cocoa popsicle snow sunrise watermelon
身體 生病|medicine porridge soup yoga toothbrush bed tea
下廚|friedrice curry pasta omelet pancake soup dishes burnt steak
在路上|traffic busstop crosswalk bridge train bike platform
興趣|paint knit puzzle guitar camera yoga baseball notebook
賭約|mahjong burger friedchicken lottery baseball
出去玩 旅行 旅遊|plane hotair ferris windmill oldstreet lake desert aurora picnic camera harbor capybara cablecar bamboo koala
吃什麼|curry pasta steak burger fries friedrice sushi pizza riceball hotpot takoyaki noodles dumplings
追劇 看片|cinema sofa fries juice popsicle pumpkin
遊戲|game mahjong puzzle treasure sofa fries
毛孩|cat dog rabbit hamster bird hedgehog capybara squirrel duck pig fox
心裡的話 吵架|sofa park candle cocoa shower moon bridge pudding
最近|park todo sofa alley cvs sunrise shoes juice calendar fruit`;

const rows = table.trim().split('\n').map(row => {
  const [words, ids] = row.split('|');
  return { match: new RegExp(words.split(' ').join('|')), ids: ids.split(' ') };
});
export const nearby = (topic: string) => [...new Set(rows.filter(r => r.match.test(topic)).flatMap(r => r.ids))];
