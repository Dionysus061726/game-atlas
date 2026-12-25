// City or region name → [country / region, approximate center latitude, longitude, search aliases].
// Country centers guide the camera only. The UI omits their pins and coordinates.
const atlasPlaces = {
  "东京": ["日本", 35.68, 139.69, "Tokyo"],
  "旧金山": ["美国", 37.77, -122.42, "San Francisco"],
  "首尔": ["韩国", 37.57, 126.98, "Seoul"],
  "大阪": ["日本", 34.69, 135.50, "Osaka"],
  "西雅图": ["美国", 47.61, -122.33, "Seattle"],
  "波尔多": ["法国", 44.84, -0.58, "Bordeaux"],
  "洛杉矶": ["美国", 34.05, -118.24, "Los Angeles"],
  "爱丁堡": ["英国", 55.95, -3.19, "Edinburgh"],
  "杭州": ["中国", 30.27, 120.16, "Hangzhou"],
  "卡尔斯巴德": ["美国", 33.16, -117.35, "Carlsbad"],
  "昂古莱姆": ["法国", 45.65, 0.16, "Angoulême"],
  "阿德莱德": ["澳大利亚", -34.93, 138.60, "Adelaide"],
  "北京": ["中国", 39.90, 116.41, "Beijing"],
  "纽约": ["美国", 40.71, -74.01, "New York Brooklyn"],
  "华沙": ["波兰", 52.23, 21.01, "Warsaw Warszawa"],
  "蒙特利尔": ["加拿大", 45.50, -73.57, "Montréal Montreal"],
  "多伦多": ["加拿大", 43.65, -79.38, "Toronto"],
  "贝尔维尤": ["美国", 47.61, -122.20, "Bellevue"],
  "巴黎": ["法国", 48.86, 2.35, "Paris"],
  "成都": ["中国", 30.66, 104.07, "Chengdu"],
  "福冈": ["日本", 33.59, 130.40, "Fukuoka"],
  "塔林": ["爱沙尼亚", 59.44, 24.75, "Tallinn"],
  "伦敦": ["英国", 51.51, -0.13, "London"],
  "温哥华": ["加拿大", 49.28, -123.12, "Vancouver"],
  "列治文山": ["加拿大", 43.88, -79.44, "Richmond Hill"],
  "克拉科夫": ["波兰", 50.06, 19.94, "Kraków Krakow"],
  "圣保罗": ["巴西", -23.55, -46.63, "São Paulo Sao Paulo"],
  "城南": ["韩国", 37.42, 127.13, "Seongnam Pangyo 板桥"],
  "诺瓦托": ["美国", 38.11, -122.57, "Novato"],
  "维也纳": ["奥地利", 48.21, 16.37, "Vienna Wien"],
  "塞维利亚": ["西班牙", 37.39, -5.99, "Seville Sevilla"],
  "横滨": ["日本", 35.44, 139.64, "Yokohama"],
  "新北": ["中国台湾", 25.01, 121.46, "New Taipei"],
  "重庆": ["中国", 29.56, 106.55, "Chongqing"],
  "斯利马": ["马耳他", 35.91, 14.50, "Sliema"],
  "基辅": ["乌克兰", 50.45, 30.52, "Kyiv Kiev"],
  "哥本哈根": ["丹麦", 55.68, 12.57, "Copenhagen"],
  "霍恩基兴-锡格茨布伦": ["德国", 48.02, 11.72, "Höhenkirchen-Siegertsbrunn Munich 慕尼黑"],
  "盖恩斯维尔": ["美国", 29.65, -82.32, "Gainesville"],
  "纳茨福德": ["英国", 53.30, -2.37, "Knutsford"],
  "根特": ["比利时", 51.05, 3.72, "Ghent Gent"],
  "广州": ["中国", 23.13, 113.26, "Guangzhou"],
  "斯帕克斯": ["美国", 39.53, -76.65, "Sparks Maryland"],
  "利沃夫": ["乌克兰", 49.84, 24.03, "Lviv"],
  "奥斯汀": ["美国", 30.27, -97.74, "Austin"],
  "里昂": ["法国", 45.76, 4.84, "Lyon"],
  "阿姆斯特丹": ["荷兰", 52.37, 4.90, "Amsterdam"],
  "印第安纳波利斯": ["美国", 39.77, -86.16, "Indianapolis"],
  "利明顿斯帕": ["英国", 52.29, -1.54, "Royal Leamington Spa"],
  "斯德哥尔摩": ["瑞典", 59.33, 18.07, "Stockholm"],
  "巴塞罗那": ["西班牙", 41.39, 2.17, "Barcelona"],
  "弗里斯科": ["美国", 33.15, -96.82, "Frisco"],
  "马尔默": ["瑞典", 55.61, 13.00, "Malmö Malmo"],
  "布尔诺": ["捷克", 49.20, 16.61, "Brno"],
  "维尔纽斯": ["立陶宛", 54.69, 25.28, "Vilnius"],
  "圣克鲁斯": ["美国", 36.97, -122.03, "Santa Cruz"],
  "彼尔姆": ["俄罗斯", 58.01, 56.23, "Perm"],
  "卡斯泰尔诺勒莱": ["法国", 43.63, 3.90, "Castelnau-le-Lez Montpellier 蒙彼利埃"],
  "长野": ["日本", 36.65, 138.18, "Nagano"],
  "尔湾": ["美国", 33.68, -117.83, "Irvine"],
  "上海": ["中国", 31.23, 121.47, "Shanghai"],
  "波士顿": ["美国", 42.36, -71.06, "Boston"],
  "柯克兰": ["美国", 47.68, -122.21, "Kirkland"],
  "因斯布鲁克": ["奥地利", 47.27, 11.40, "Innsbruck"],
  "悉尼": ["澳大利亚", -33.87, 151.21, "Sydney"],
  "墨尔本": ["澳大利亚", -37.81, 144.96, "Melbourne"],
  "慕尼黑": ["德国", 48.14, 11.58, "Munich München"],
  "雷德伍德城": ["美国", 37.49, -122.23, "Redwood City"],
  "索非亚": ["保加利亚", 42.70, 23.32, "Sofia"],
  "坦佩雷": ["芬兰", 61.50, 23.76, "Tampere"],
  "亚特兰大": ["美国", 33.75, -84.39, "Atlanta"],
  "日本": ["日本", 36, 138, "Japan"],
  "美国": ["美国", 39, -98, "USA United States"],
  "奥特莱克": ["美国", 43.21, -83.45, "Otter Lake Michigan 密歇根州"],
};

// Steam AppIDs keep attributions stable across changes to the playtime order.
// The optional studio label supplies missing names only. Each source describes a location or a production role.
const studioOrigins = [
  // FromSoftware, Inc.
  { ids: [2622380,374320,814380,1245620,335300], locations: ["东京"], basis: "总部",
    sources: ["https://www.fromsoftware.jp/ww/company_access.html"] },
  // Supergiant Games
  { ids: [1145360,1145350,462770,107100], locations: ["旧金山"], basis: "据点",
    sources: ["https://www.supergiantgames.com/blog/9/"] },
  // PUBG Corporation
  { ids: [578080], locations: ["首尔"], basis: "据点",
    sources: ["https://world-architects.com/en/projects/view/pubg","https://blog.krafton.com/6224/"] },
  // CAPCOM Co., Ltd.
  { ids: [601150,2638890,2050650,3764200,1196590,883710,329050,582010,787480], locations: ["大阪"], basis: "研发", note: "采用卡普空在大阪的研发中心。",
    sources: ["https://www.capcom.co.jp/ir/english/company/address.html"] },
  // Mega Crit
  { ids: [646570,2868840], locations: ["西雅图"], basis: "据点",
    sources: ["https://www.megacrit.com/press-kits/slay-the-spire/"] },
  // Motion Twin
  { ids: [588650], locations: ["波尔多"], basis: "据点",
    sources: ["https://motiontwin.com/presskit/81"] },
  // PlatinumGames Inc. / Team NINJA / KOEI TECMO GAMES CO., LTD.
  { ids: [2627260], locations: ["大阪","东京"], basis: "协作", note: "以白金工作室的大阪据点为首站，东京对应参与制作的 Team NINJA。",
    sources: ["https://www.platinumgames.com/company/overview/","https://www.platinumgames.com/official-blog/article/13869","https://en.wikipedia.org/wiki/Team_Ninja"] },
  // Tempo
  { ids: [1617400], locations: ["洛杉矶"], basis: "据点", note: "采用 Tempo 公布的美国业务据点，团队也有异地成员。",
    sources: ["https://tempogames.com/news/tempo-incorporates-game-development-initiative/","https://play.google.com/store/apps/details?hl=en-US&id=com.tempogames.thebazaar"] },
  // Rockstar North
  { ids: [271590], locations: ["爱丁堡"], basis: "据点",
    sources: ["https://www.rockstarnorth.com/"] },
  // PopCap Games, Inc.
  { ids: [3590], locations: ["西雅图","旧金山"], basis: "协作", note: "PopCap 西雅图团队与位于旧金山的主设计师 George Fan 协作开发。",
    sources: ["https://en.wikipedia.org/wiki/Plants_vs._Zombies","https://en.wikipedia.org/wiki/Plants_vs._Zombies_%28video_game%29"] },
  // Game Science
  { ids: [2358720], locations: ["杭州"], basis: "研发", note: "主创团队在杭州开发本作。",
    sources: ["https://ori.hangzhou.com.cn/ornews/content/2025-03/07/content_8879862.htm"] },
  // ATLUS
  { ids: [1113000,2161700,2679460,1875830], locations: ["东京"], basis: "总部",
    sources: ["https://www.atlus.co.jp/company/"] },
  // KOJIMA PRODUCTIONS
  { ids: [3280350], locations: ["东京"], basis: "据点",
    sources: ["https://kojimaproductions.jp/index.php/en/company"] },
  // Rockstar Games
  { ids: [1174180], locations: ["爱丁堡","卡尔斯巴德"], basis: "协作", note: "Rockstar 多地工作室联合制作。爱丁堡对应 Rockstar North，卡尔斯巴德对应 Rockstar San Diego。两处仅为代表据点。",
    sources: ["https://www.gq-magazine.co.uk/article/red-dead-redemption-2-interview","https://www.rockstaruniverse.co.uk/rockstar-san-diego/"] },
  // KONAMI
  { ids: [287700,311340], locations: ["东京"], basis: "总部", note: "采用游戏制作时期 KONAMI 在东京的总部所在地。",
    sources: ["https://www.konami.com/corporate/en/history/","https://www.konami.com/corporate/en/location/"] },
  // Hibernian Workshop
  { ids: [1280930], locations: ["昂古莱姆"], basis: "据点",
    sources: ["https://hibernian-workshop.com/studio.html"] },
  // Team Cherry
  { ids: [367520], locations: ["阿德莱德"], basis: "据点",
    sources: ["https://www.teamcherry.com.au/about/"] },
  // SHIFT UP Corporation
  { ids: [3489700], locations: ["首尔"], basis: "据点",
    sources: ["https://shiftup.co.kr/eng/about/about.php"] },
  // S-GAME Studio
  { ids: [4115450], locations: ["北京"], basis: "据点",
    sources: ["https://kw.beijing.gov.cn/ztzl/rdzt/kjrmt/202608/t20260819_4828459.html"] },
  // Kenny Sun and Friends
  { ids: [2062430], locations: ["纽约"], basis: "据点", note: "主创 Kenny Sun 的公开工作地为纽约布鲁克林。",
    sources: ["https://kennysun.com/about/"] },
  // QLOC
  { ids: [570940], locations: ["华沙"], basis: "据点", note: "对应重制版团队 QLOC 的波兰据点。",
    sources: ["https://qloc.artstation.com/resume","https://www.japantimes.co.jp/country-report/2018/11/09/poland-report-2018/qloc-brings-game-japan/"] },
  // Ubisoft
  { ids: [447040], locations: ["蒙特利尔","多伦多"], basis: "协作", note: "蒙特利尔团队主导开发，多伦多工作室参与。",
    sources: ["https://news.ubisoft.com/en-us/article/28prRvPgnytwmOoVjg61do/women-of-ubisoft-lesley-phordtoy","https://toronto.ubisoft.com/ubisoft-toronto-proudly-joins-watch_dogs-2-team/"] },
  // Valve
  { ids: [730,620], locations: ["贝尔维尤"], basis: "总部",
    sources: ["https://www.valvesoftware.com/en/press/inquiries"] },
  // SEGA
  { ids: [2361770], locations: ["东京"], basis: "总部", note: "地图采用 SEGA 在东京的总部。",
    sources: ["https://sega.co.jp/en/company/outline/index.html"] },
  // 91Act
  { ids: [2273430], locations: ["成都"], basis: "据点",
    sources: ["https://91act.com/bbee/privacy-policy"] },
  // CyberConnect2 Co. Ltd.
  { ids: [349040], locations: ["福冈"], basis: "总部",
    sources: ["https://www.cc2.co.jp/company/map"] },
  // ZA/UM
  { ids: [632470], locations: ["塔林","伦敦"], basis: "协作", note: "项目起源于塔林，制作期间部分团队迁至伦敦等地。",
    sources: ["https://en.wikipedia.org/wiki/Disco_Elysium","https://sciendo.com/2/v2/download/article/10.2478/bsmr-2021-0002.pdf#page=10"] },
  // Daniel Mullins Games
  { ids: [1092790], locations: ["温哥华"], basis: "据点",
    sources: ["https://revuo.gg/companies/daniel-mullins-games"] },
  // ArtPlay
  { ids: [692850], locations: ["东京"], basis: "总部",
    sources: ["https://artplay.co.jp/about"] },
  // Thunder Lotus
  { ids: [972660], locations: ["蒙特利尔"], basis: "据点",
    sources: ["https://thunderlotusgames.com/press-kits/thunder-lotus/"] },
  // Gaggle Studios, Inc.
  { ids: [1568590], locations: ["列治文山"], basis: "据点", note: "采用开发商在应用商店公开的加拿大联系城市。",
    sources: ["https://play.google.com/store/apps/details?hl=en-US&id=com.Gaggle.fun.GooseGooseDuck"] },
  // One More Level
  { ids: [1139900,2144740], locations: ["克拉科夫"], basis: "据点",
    sources: ["https://omlgames.com/en/about-us/"] },
  // KOEI TECMO GAMES CO., LTD.
  { ids: [1448440,958260], locations: ["横滨"], basis: "总部", note: "采用游戏库所列的光荣特库摩游戏总部。",
    sources: ["https://get.koeitecmo.co.jp/company/outline/"] },
  // CI Games
  { ids: [973580], locations: ["华沙"], basis: "据点", note: "CI Games 在多国设有工作室，这里采用其波兰据点。",
    sources: ["https://cigames.com/en/about-us/"] },
  // Little Leo Games
  { ids: [1755830], locations: ["圣保罗"], basis: "据点",
    sources: ["https://b2b.latam.gamescom.global/companies/2040"] },
  // Runic Games
  { ids: [200710], locations: ["西雅图"], basis: "据点",
    sources: ["https://www.runicgames.com/about/"] },
  // NEOWIZ
  { ids: [1627720], locations: ["城南"], basis: "研发", note: "采用 NEOWIZ 旗下 Round8 团队的板桥办公地。",
    sources: ["https://www.invenglobal.com/articles/21761/round8-studio-launches-major-recruitment-drive-introduces-ai-creator-role","https://www.oneprstudio.com/neowiz-seeks-increased-awareness-among-high-end-pc-users-through-sk-hynixs-global-infrastructure-and-marketing/"] },
  // Visual Concepts
  { ids: [1089350], locations: ["诺瓦托"], basis: "据点", note: "采用 Visual Concepts 的加州主工作室。",
    sources: ["https://www.showbizjobs.com/jobs/visual-concepts-ui-artist-nba-2k-in-novato/jid-rz6y41g","https://cdn.2kgames.com/manuals/nba2k18/na/2KSMKT_NBA2K18_360_ONLINE_MANUAL.pdf#page=11"] },
  // Respawn Entertainment
  { ids: [1237970], locations: ["洛杉矶"], basis: "据点", note: "采用 Respawn 在洛杉矶查茨沃思的工作室。",
    sources: ["https://www.ea.com/zh-hant/careers/locations"] },
  // Hopoo Games
  { ids: [632360], locations: ["西雅图"], basis: "据点",
    sources: ["https://www.geekwire.com/2024/founders-at-seattle-studio-hopoo-games-which-made-risk-of-rain-are-joining-valve/"] },
  // Sense Games
  { ids: [2407270], locations: ["成都"], basis: "据点",
    sources: ["https://k.sina.com.cn/article_7494874950_1bebab74602701c6a4.html"] },
  // MINTROCKET
  { ids: [1868140], locations: ["城南"], basis: "据点",
    sources: ["https://www.mintrocketgames.com/en/about/about.php"] },
  // Moon Studios GmbH
  { ids: [1057090,387290], locations: ["维也纳"], basis: "总部", note: "Moon Studios 采用跨国远程开发模式，地图标的是总部。",
    sources: ["https://en.wikipedia.org/wiki/Moon_Studios","https://moongamestudios.com/jobs/gameplay-animator/"] },
  // The Game Kitchen
  { ids: [774361], locations: ["塞维利亚"], basis: "据点",
    sources: ["https://thegamekitchen.com/contact-us/"] },
  // Bungie
  { ids: [1085660], locations: ["贝尔维尤"], basis: "总部",
    sources: ["https://dev-careers.bungie.com/about"] },
  // Tango Gameworks
  { ids: [1817230], locations: ["东京"], basis: "据点",
    sources: ["https://tangogameworks.com/ja/team/"] },
  // PlatinumGames
  { ids: [460790], locations: ["大阪"], basis: "据点",
    sources: ["https://www.platinumgames.com/company/overview/"] },
  // Arc System Works
  { ids: [1602010], locations: ["横滨"], basis: "总部",
    sources: ["https://www.arcsystemworks.jp/portal/company/data/"] },
  // Sloclap
  { ids: [2138710], locations: ["巴黎"], basis: "据点",
    sources: ["https://www.sloclap.com/fr"] },
  // OverBorder Studio
  { ids: [1343240], locations: ["新北"], basis: "据点",
    sources: ["https://www.findcompany.com.tw/en/OverBorder%20Studio%20Ltd."] },
  // Sonic Team
  { ids: [1237320], locations: ["东京"], basis: "据点", note: "采用 Sonic Team 所属世嘉的东京据点。",
    sources: ["https://sega.co.jp/en/company/outline/index.html","https://www.sega.co.jp/recruit/interview/senior/consumer09/"] },
  // Youthcat Studio
  { ids: [1366540], locations: ["重庆"], basis: "据点",
    sources: ["https://www.36kr.com/p/4017057214255235"] },
  // 4A Games
  { ids: [412020], locations: ["斯利马","基辅"], basis: "协作", note: "4A Games 在马耳他和乌克兰的团队合作开发。",
    sources: ["https://www.4a-games.com.mt/contact","https://www.4a-games.com.mt/studios","https://www.4a-games.com.mt/4a-dna/2025/2/28/4a-games-studio-update"] },
  // IO Interactive A/S
  { ids: [863550], locations: ["哥本哈根"], basis: "据点",
    sources: ["https://ioi.dk/"] },
  // Acureus
  { ids: [1483870], locations: ["霍恩基兴-锡格茨布伦"], basis: "据点", note: "采用 Acureus 公开的德国所在地，位于慕尼黑附近。",
    sources: ["https://play.google.com/store/apps/details?hl=en-US&id=com.Acureus.DrawAndGuess","https://acureus.com/contact/"] },
  // Chromatic Games
  { ids: [65800], locations: ["盖恩斯维尔"], basis: "据点", note: "对应原开发团队 Trendy Entertainment，现名 Chromatic Games。",
    sources: ["https://en.wikipedia.org/wiki/Chromatic_Games"] },
  // TT Games
  { ids: [213330,204120], locations: ["纳茨福德"], basis: "据点", note: "采用 Traveller’s Tales 在英国柴郡的工作室。",
    sources: ["https://www.gamepressure.com/companies/travellers-tales-tt-games/za3be"] },
  // Larian Studios
  { ids: [1086940], locations: ["根特"], basis: "据点", note: "采用拉瑞安的创始工作室。游戏由多地团队共同制作。",
    sources: ["https://larian.com/","https://larian.com/"] },
  // peropero
  { ids: [774171], locations: ["广州"], basis: "据点",
    sources: ["https://job.gzus.edu.cn/detail/company?company_id=559125"] },
  // Firaxis Games
  { ids: [289070], locations: ["斯帕克斯"], basis: "总部", note: "采用 Firaxis 位于美国马里兰州的总部。",
    sources: ["https://firaxis.com/careers/"] },
  // Lion's Shade
  { ids: [809140], locations: ["利沃夫"], basis: "据点",
    sources: ["https://mg-hub.com.ua/ukraines-developers/lions-shade"] },
  // Gunfire Games
  { ids: [617290], locations: ["奥斯汀"], basis: "据点",
    sources: ["https://gunfiregames.com/careers"] },
  // Acacia
  { ids: [3101040], locations: ["东京"], basis: "总部", note: "采用原作品牌 Acacia 所属公司 Re,AER 的东京总部。",
    sources: ["https://prtimes.jp/main/html/rd/p/000000008.000066682.html"] },
  // Arkane Studios
  { ids: [403640], locations: ["里昂"], basis: "研发",
    sources: ["https://bethesda.net/ko-KR/news/dishonored-turning-a-game-into-a-novel"] },
  // Table 9 Studio
  { ids: [1865780], locations: ["奥特莱克"], basis: "据点", note: "对应 Table 9 Studio 在密歇根州的工作室，模组还有其他社区贡献者。",
    sources: ["https://gamedevmap.com/index.php?location=Detroit","https://thegg.net/press-releases/the-roguelike-tabletop-rpg-tales-and-tactics-is-coming-to-steam-ea-on-august-15th-2024/"] },
  // Team Ladybug
  { ids: [1203630], locations: ["日本"], basis: "国家",
    sources: ["https://www.gematsu.com/companies/team-ladybug"] },
  // Rusty Lake
  { ids: [744190,435120], locations: ["阿姆斯特丹"], basis: "据点",
    sources: ["https://press.rustylake.com/"] },
  // TrampolineTales
  { ids: [1404850], locations: ["印第安纳波利斯"], basis: "据点",
    sources: ["https://trampolinetales.com/presskit"] },
  // Playground Games
  { ids: [1293830], locations: ["利明顿斯帕"], basis: "据点",
    sources: ["https://www.playground-games.com/vacancy/758"] },
  // Hazelight Studios
  { ids: [2001120], locations: ["斯德哥尔摩"], basis: "据点",
    sources: ["https://hazelight.se/faq"] },
  // Nomada Studio
  { ids: [683320], locations: ["巴塞罗那"], basis: "据点",
    sources: ["https://nomada.studio/studio/"] },
  // Gearbox Software
  { ids: [397540], locations: ["弗里斯科"], basis: "据点",
    sources: ["https://www.videogameschronicle.com/companies/gearbox-software"] },
  // YUZUSOFT
  { ids: [1144400], locations: ["大阪"], basis: "研发",
    sources: ["https://ja.dbpedia.org/page/%E3%82%86%E3%81%9A%E3%82%BD%E3%83%95%E3%83%88"] },
  // Expansive Worlds
  { ids: [518790], locations: ["斯德哥尔摩"], basis: "据点", note: "采用 Expansive Worlds 所属 Avalanche Studios Group 的斯德哥尔摩据点。",
    sources: ["https://avalanchestudios.com/stories/expansive-worlds-www.expansiveworlds.com-original","https://avalanchestudios.com/about"] },
  // Aggro Crab
  { ids: [1887840], locations: ["西雅图"], basis: "据点",
    sources: ["https://aggrocrab.com/About"] },
  // TECOPARK
  { ids: [1509960], locations: ["东京"], basis: "总部",
    sources: ["https://tecopark.com/about"] },
  // Red Hook Studios
  { ids: [262060], locations: ["温哥华"], basis: "据点",
    sources: ["https://media.bhvr.com/behaviour-interactive-acquires-red-hook-studios/"] },
  // Tarsier Studios
  { ids: [424840], locations: ["马尔默"], basis: "据点",
    sources: ["https://tarsier.se/studio/"] },
  // MAGES. Inc.
  { ids: [412830], locations: ["东京"], basis: "总部",
    sources: ["https://mages.co.jp/about/company"] },
  // Alliance Arts
  { ids: [4150720], locations: ["东京"], basis: "总部", note: "采用游戏库所列 Alliance Arts 的东京总部。",
    sources: ["https://alliance-arts.co.jp/","https://store.steampowered.com/app/4150720/PUKEY_GODDESS_SHOT_TRICK?l=japanese"] },
  // Thekla, Inc.
  { ids: [210970], locations: ["旧金山"], basis: "据点",
    sources: ["https://www.builtinsf.com/company/thekla-inc"] },
  // Maddy Makes Games Inc.
  { ids: [504230], locations: ["温哥华"], basis: "据点", note: "采用核心团队的加拿大据点，制作时亦有巴西团队成员参与。",
    sources: ["https://exok.com/posts/2019-09-05-hello-and-farewell/"] },
  // Amanita Design
  { ids: [40700], locations: ["布尔诺"], basis: "据点",
    sources: ["https://visiongame.cz/studio/amanita-design/"] },
  // Ska Studios
  { ids: [283640], locations: ["西雅图"], basis: "据点", note: "工作室位于西雅图附近，以都市圈中心作参考。",
    sources: ["https://ska-studios.com/2017/03/24/these-dead-waters-stir-salt-and-sanctuary-launches-march-28th-on-psvita/"] },
  // No Brakes Games
  { ids: [477160], locations: ["维尔纽斯"], basis: "据点",
    sources: ["https://nobrakesgames.com/about/"] },
  // Askiisoft
  { ids: [460950], locations: ["美国"], basis: "国家", note: "采用开发团队公开的美国地区信息，尚未确认本作的主创城市。",
    sources: ["https://www.igdb.com/games/20150/presskit","https://askiisoft.com/"] },
  // tobyfox
  { ids: [391540], locations: ["波士顿"], basis: "起源", note: "主创在波士顿求学期间构思游戏并发起众筹，此处标注项目起源。",
    sources: ["https://en.wikipedia.org/wiki/Toby_Fox"] },
  // Edmund McMillen
  { ids: [686060], locations: ["圣克鲁斯"], basis: "据点", note: "采用联合主创 Edmund McMillen 参与本作开发时的工作城市。",
    sources: ["https://www.goodtimes.sc/edmund-mcmillen-mewgenics-santa-cruz-cover-story/"] },
  // Asobo Studio
  { ids: [752590], locations: ["波尔多"], basis: "据点",
    sources: ["https://www.asobostudio.com/news/asobo-studio-opens-its-capital-sagard-newgen-support-its-growth"] },
  // Kubold
  { ids: [1000360], locations: ["华沙"], basis: "据点",
    sources: ["https://www.gamespress.com/en-US/Hellish-Quart-a-spiritual-successor-to-games-like-Bushido-Blade-and-Ke","https://polskigamedev.weebly.com/--mazowieckie.html"] },
  // Morteshka
  { ids: [1138660], locations: ["彼尔姆"], basis: "据点",
    sources: ["https://www.blackbookgame.com/press/sheet.php?p=black_book"] },
  // Ubisoft Montpellier
  { ids: [2751000], locations: ["卡斯泰尔诺勒莱"], basis: "据点", note: "采用育碧蒙彼利埃工作室所在的市镇。",
    sources: ["https://www.ubisoft.com/fr-fr/studio/montpellier/about-us"] },
  // KOEI TECMO GAMES CO., LTD.
  { ids: [1121560], locations: ["长野"], basis: "研发", note: "对应光荣特库摩旗下 Gust 的长野开发团队。",
    sources: ["https://kwconquerors.net/game-series-other/atelier-ryza/","https://stg.koeitecmo.co.jp/news/docs/news_20140728_02.pdf#page=1"] },
  // Westwood Pacific
  { ids: [2229850], locations: ["尔湾"], basis: "研发", note: "采用《红色警戒 2》开发团队 Westwood Pacific 在加州的据点。", studio: "Westwood Pacific",
    sources: ["https://en.wikipedia.org/wiki/Mark_Skaggs","https://wiki.dune2k.com/index.php?title=Westwood_Studios"] },
  // Optillusion
  { ids: [1195290], locations: ["纽约"], basis: "起源", note: "两名主创在纽约成立工作室，继续开发毕业作品。",
    sources: ["https://www.chuapp.com/?a=index&c=Article&id=287551"] },
  // ILCA,Inc.
  { ids: [1046480], locations: ["东京"], basis: "总部",
    sources: ["https://www.ilca.co.jp/company/"] },
  // 软星科技(SoftStarlight)
  { ids: [681820], locations: ["上海"], basis: "研发", note: "采用制作《仙剑奇侠传四》时的上海软星。",
    sources: ["https://games.sina.com.cn/j/n/2007-07-30/1553207321.shtml"] },
  // melessthanthree
  { ids: [896460], locations: ["洛杉矶"], basis: "据点",
    sources: ["https://www.moddb.com/games/lucah/presskit"] },
  // Videocult
  { ids: [312520], locations: ["波士顿"], basis: "据点", note: "采用 Videocult 公布的工作室所在地。",
    sources: ["https://videocultmedia.com/"] },
  // Rocksteady Studios
  { ids: [208650], locations: ["伦敦"], basis: "据点",
    sources: ["https://rocksteadyltd.com/"] },
  // Valve
  { ids: [480], locations: ["贝尔维尤"], basis: "总部", note: "此项为 Valve 的 Steamworks 示例应用。",
    sources: ["https://www.valvesoftware.com/en/press/inquiries","https://partner.steamgames.com/doc/sdk/api/example?language=greek"] },
  // Monolith Productions
  { ids: [356190], locations: ["柯克兰"], basis: "据点",
    sources: ["https://warnerbrosgames.com/article/monolith-productions-celebrates-25-years-of-videogame-history"] },
  // ClockStone
  { ids: [1898290], locations: ["因斯布鲁克"], basis: "据点",
    sources: ["https://clockstone.com/wp/about/"] },
  // PopCap Games, Inc.
  { ids: [3390], locations: ["西雅图"], basis: "据点",
    sources: ["https://www.gamedeveloper.com/game-platforms/popcap-acquires-sprout-games"] },
  // CD PROJEKT RED
  { ids: [292030], locations: ["华沙"], basis: "总部",
    sources: ["https://www.cdprojektred.com/en/about-us"] },
  // SMG Studio
  { ids: [1128810], locations: ["悉尼"], basis: "据点", note: "采用 SMG Studio 在澳大利亚的主要据点。",
    sources: ["https://play.google.com/store/apps/dev?id=8648499208878745563"] },
  // Cosmographic Software
  { ids: [314650], locations: ["美国"], basis: "国家", note: "团队自述现以美国为基地，成员分布在多个国家，尚未确认统一的开发城市。",
    sources: ["https://spaceengine.org/news/blog220520/","https://spaceengine.org/news/blog230304/"] },
  // KEIZO
  { ids: [1718570], locations: ["日本"], basis: "国家",
    sources: ["https://www.gamesradar.com/meet-the-japanese-solo-dev-who-spent-15-years-making-the-bizarre-game-thats-secretly-one-of-the-highest-rated-jrpgs-on-steam-and-a-personal-favorite-of-mine/"] },
  // Mountains
  { ids: [1102130], locations: ["墨尔本"], basis: "据点",
    sources: ["https://akta.pro/company-profiles/002fukq/mountains"] },
  // Paradox Development Studio
  { ids: [281990], locations: ["斯德哥尔摩"], basis: "据点",
    sources: ["https://www.paradoxinteractive.com/our-company"] },
  // Mimimi Games
  { ids: [418240], locations: ["慕尼黑"], basis: "据点",
    sources: ["https://www.mimimi.games/"] },
  // Klei Entertainment
  { ids: [322330,219740], locations: ["温哥华"], basis: "据点",
    sources: ["https://www.klei.com/about"] },
  // Crystal Dynamics
  { ids: [203160], locations: ["雷德伍德城"], basis: "据点", note: "以 2013 年发售时的工作室所在地为准。",
    sources: ["https://blog.playstation.com/2013/03/05/tomb-raider-out-today-the-long-and-winding-road/"] },
  // Frogwares
  { ids: [350640], locations: ["基辅"], basis: "据点",
    sources: ["https://jobs.dou.ua/companies/frogwares/vacancies/274202/"] },
  // Haemimont Games
  { ids: [464920], locations: ["索非亚"], basis: "据点",
    sources: ["https://www.haemimontgames.com/contacts/"] },
  // AQURIA
  { ids: [607890], locations: ["横滨"], basis: "总部",
    sources: ["https://www.aquria.co.jp/info/%E6%9C%AC%E7%A4%BE%E7%A7%BB%E8%BB%A2%E3%81%AE%E3%81%8A%E7%9F%A5%E3%82%89%E3%81%9B/"] },
  // Colossal Order
  { ids: [255710], locations: ["坦佩雷"], basis: "据点", studio: "Colossal Order",
    sources: ["https://colossalorder.fi/"] },
  // Subset Games
  { ids: [212680], locations: ["上海"], basis: "起源", note: "两位创作者在上海相识，本作在这里起步。",
    sources: ["https://arstechnica.com/gaming/2022/11/ten-years-of-ftl-the-making-of-an-enduring-spaceship-simulator/","https://www.spacesector.com/blog/2012/09/ftl-faster-than-light-review/"] },
  // Blue Mammoth Games
  { ids: [291550], locations: ["亚特兰大"], basis: "据点", note: "采用育碧官方列出的亚特兰大工作室所在地，按都市圈标注。",
    sources: ["https://www.ubisoft.com/en-us/company/careers/locations/atlanta","https://www.globenewswire.com/news-release/2018/03/02/1409628/0/en/ubisoft-entertainment-ubisoft-acquires-blue-mammoth-games.html"] },
  // ustwo games
  { ids: [1927720], locations: ["伦敦"], basis: "据点",
    sources: ["https://ustwogames.co.uk/about-us/"] },
];
